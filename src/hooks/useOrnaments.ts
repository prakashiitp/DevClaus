
/* oxlint-disable react(set-state-in-effect) -- network synchronization intentionally updates hook state. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { categoryForOrnamentType } from '../lib/data'
import type { NewWish, Ornament } from '../types'
import type { OrnamentRow } from '../types/database'

const positionFromId = (id: string, salt: number) => {
  const hash = [...id].reduce(
    (total, character) => total + character.charCodeAt(0),
    salt,
  )
  return hash
}

const formatRelativeTime = (date: string) => {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 60000),
  )

  const formatter = new Intl.RelativeTimeFormat('en', {
    numeric: 'auto',
  })

  if (minutes < 60) return formatter.format(-minutes, 'minute')

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return formatter.format(-hours, 'hour')

  const days = Math.floor(hours / 24)
  if (days < 30) return formatter.format(-days, 'day')

  const months = Math.floor(days / 30)
  if (months < 12) return formatter.format(-months, 'month')

  const years = Math.floor(days / 365)
  return formatter.format(-years, 'year')
}

const toOrnament = (row: OrnamentRow): Ornament => ({
  id: row.id,
  x: 25 + (positionFromId(row.id, 11) % 52),
  y: 26 + (positionFromId(row.id, 29) % 51),
  type: row.ornament_type,
  categories:
    row.categories?.length > 0
      ? row.categories
      : [categoryForOrnamentType[row.ornament_type]],
  wish: row.message,
  author: 'Anonymous',
  createdAt: formatRelativeTime(row.created_at),
  createdAtIso: row.created_at,
})

export interface OrnamentStats {
  total: number
  wishes: number
  contributors: number
}

export interface UseOrnamentsResult {
  ornaments: Ornament[]
  stats: OrnamentStats
  loading: boolean
  submitting: boolean
  error: string | null
  isConfigured: boolean
  submitWish: (wish: NewWish) => Promise<Ornament>
}

export function useOrnaments(): UseOrnamentsResult {
  const [rows, setRows] = useState<OrnamentRow[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadOrnaments = useCallback(async () => {
    if (!supabase) return

    setLoading(true)

    const { data, error: fetchError } = await supabase
      .from('ornaments')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) setError(fetchError.message)
    else setRows(data ?? [])

    setLoading(false)
  }, [])

  useEffect(() => {
    // Initial network synchronization belongs in an effect.
    // oxlint-disable-next-line react(set-state-in-effect)
    void loadOrnaments()
  }, [loadOrnaments])

  useEffect(() => {
    const client = supabase
    if (!client) return

    const channel = client
      .channel('public-ornaments')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ornaments',
        },
        (payload) => {
          const incoming = payload.new as OrnamentRow

          setRows((current) =>
            current.some((row) => row.id === incoming.id)
              ? current
              : [incoming, ...current],
          )
        },
      )
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [])

  const submitWish = useCallback(async (wish: NewWish) => {
    const client = supabase

    if (!client || !isSupabaseConfigured) {
      throw new Error(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.',
      )
    }

    setSubmitting(true)
    setError(null)

    try {
      const response = await client.functions.invoke('submit-wish', {
        body: {
          wish: wish.wish,
          categories: wish.categories,
        },
      })

      const body = response.data as {
        ornament?: OrnamentRow
        error?: string
      } | null

      if (response.error) {
        throw new Error(
          response.error.message ||
            'Your wish could not be submitted. Please try again.',
        )
      }

      if (!body?.ornament) {
        throw new Error(
          body?.error || 'Your wish could not be submitted. Please try again.',
        )
      }

      setRows((current) =>
        current.some((row) => row.id === body.ornament!.id)
          ? current
          : [body.ornament!, ...current],
      )

      return toOrnament(body.ornament)
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : 'Your wish could not be submitted.'

      setError(message)
      throw new Error(message)
    } finally {
      setSubmitting(false)
    }
  }, [])

  const ornaments = useMemo(() => rows.map(toOrnament), [rows])

  const stats = useMemo(
    () => ({
      total: rows.length,
      wishes: rows.length,
      contributors: rows.length,
    }),
    [rows],
  )

  return {
    ornaments,
    stats,
    loading,
    submitting,
    error,
    isConfigured: isSupabaseConfigured,
    submitWish,
  }
}
