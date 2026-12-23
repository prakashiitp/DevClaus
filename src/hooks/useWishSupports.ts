
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

interface WishSupportState {
  counts: Record<string, number>
  supportedIds: Set<string>
  loading: boolean
  supportingIds: Set<string>
  error: string | null
}

interface ToggleResponse {
  success: boolean
  liked: boolean
  error?: string
}

export function useWishSupports() {
  const [state, setState] = useState<WishSupportState>({
    counts: {},
    supportedIds: new Set(),
    loading: true,
    supportingIds: new Set(),
    error: null,
  })

  // Prevent overlapping requests for the same wish.
  const activeRequests = useRef(new Set<string>())

  const refresh = useCallback(async () => {
    if (!supabase) return

    const { data: countData, error: countError } =
      await supabase.rpc('get_wish_support_counts')

    if (countError) {
      setState((current) => ({
        ...current,
        loading: false,
        error: 'Could not load support counts.',
      }))
      return
    }

    const counts: Record<string, number> = {}

    for (const item of countData ?? []) {
      counts[item.wish_id] = Number(item.support_count)
    }

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession()

    if (sessionError) {
      setState((current) => ({
        ...current,
        loading: false,
        error: 'Could not verify your anonymous session.',
      }))
      return
    }

    let supportedIds = new Set<string>()
    const user = sessionData.session?.user

    if (user) {
      const { data: votes, error: votesError } = await supabase
        .from('wish_supports')
        .select('wish_id')
        .eq('user_id', user.id)

      if (votesError) {
        setState((current) => ({
          ...current,
          loading: false,
          error: 'Could not load your previous likes.',
        }))
        return
      }

      supportedIds = new Set(
        (votes ?? []).map((vote) => vote.wish_id),
      )
    }

    setState((current) => ({
      ...current,
      counts,
      supportedIds,
      loading: false,
      error: null,
    }))
  }, [])

  const ensureAnonymousSession = useCallback(async () => {
    if (!supabase) {
      throw new Error('Supabase is not configured.')
    }

    const { data, error } = await supabase.auth.getSession()

    if (error) {
      throw new Error('Could not check your session.')
    }

    if (data.session) return data.session

    const { data: anonymousData, error: anonymousError } =
      await supabase.auth.signInAnonymously()

    if (anonymousError || !anonymousData.session) {
      throw new Error(
        anonymousError?.message ||
          'Could not start anonymous support. Please try again.',
      )
    }

    return anonymousData.session
  }, [])

  const supportWish = useCallback(async (wishId: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.')
    }

    if (activeRequests.current.has(wishId)) return

    activeRequests.current.add(wishId)

    const wasLiked = state.supportedIds.has(wishId)
    const nextLiked = !wasLiked
    const difference = nextLiked ? 1 : -1

    // Optimistically update the UI immediately.
    setState((current) => {
      const supportedIds = new Set(current.supportedIds)

      if (nextLiked) {
        supportedIds.add(wishId)
      } else {
        supportedIds.delete(wishId)
      }

      return {
        ...current,
        supportedIds,
        counts: {
          ...current.counts,
          [wishId]: Math.max(
            0,
            (current.counts[wishId] || 0) + difference,
          ),
        },
        supportingIds: new Set(current.supportingIds).add(wishId),
        error: null,
      }
    })

    try {
      await ensureAnonymousSession()

      const { data, error } = await supabase.functions.invoke(
        'support-wish',
        { body: { wishId } },
      )

      if (error) {
        throw new Error(
          data?.error || error.message || 'Could not update your like.',
        )
      }

      const result = data as ToggleResponse | null

      if (!result?.success || typeof result.liked !== 'boolean') {
        throw new Error(
          result?.error || 'Could not update your like.',
        )
      }

      // Reconcile if the server returned a different state.
      if (result.liked !== nextLiked) {
        setState((current) => {
          const supportedIds = new Set(current.supportedIds)

          if (result.liked) {
            supportedIds.add(wishId)
          } else {
            supportedIds.delete(wishId)
          }

          return {
            ...current,
            supportedIds,
            counts: {
              ...current.counts,
              [wishId]: Math.max(
                0,
                (current.counts[wishId] || 0) +
                  (result.liked ? 1 : -1) * -1,
              ),
            },
          }
        })
      }
    } catch (caught) {
      // Roll back if the server request fails.
      setState((current) => {
        const supportedIds = new Set(current.supportedIds)

        if (wasLiked) {
          supportedIds.add(wishId)
        } else {
          supportedIds.delete(wishId)
        }

        return {
          ...current,
          supportedIds,
          counts: {
            ...current.counts,
            [wishId]: Math.max(
              0,
              (current.counts[wishId] || 0) - difference,
            ),
          },
          error:
            caught instanceof Error
              ? caught.message
              : 'Could not update your like.',
        }
      })

      throw caught instanceof Error
        ? caught
        : new Error('Could not update your like.')
    } finally {
      activeRequests.current.delete(wishId)

      setState((current) => {
        const supportingIds = new Set(current.supportingIds)
        supportingIds.delete(wishId)

        return { ...current, supportingIds }
      })
    }
  }, [ensureAnonymousSession, state.supportedIds])

  useEffect(() => {
    // oxlint-disable-next-line react(set-state-in-effect)
    void refresh()

    const interval = window.setInterval(() => {
      void refresh()
    }, 30_000)

    return () => window.clearInterval(interval)
  }, [refresh])

  return {
    counts: state.counts,
    supportedIds: state.supportedIds,
    supportingIds: state.supportingIds,
    loading: state.loading,
    error: state.error,
    supportWish,
    refresh,
  }
}
