/* oxlint-disable react(set-state-in-effect) -- network synchronization intentionally updates hook state. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { NewWish, Ornament } from '../types'
import type { OrnamentRow } from '../types/database'

const positionFromId = (id: string, salt: number) => {
  const hash = [...id].reduce((total, character) => total + character.charCodeAt(0), salt)
  return hash
}

const toOrnament = (row: OrnamentRow): Ornament => ({
  id: row.id,
  x: 25 + (positionFromId(row.id, 11) % 52),
  y: 26 + (positionFromId(row.id, 29) % 51),
  type: row.ornament_type,
  wish: row.message,
  author: row.author_name || 'Anonymous',
  handle: row.x_handle ? `@${row.x_handle.replace(/^@/, '')}` : undefined,
  createdAtIso: row.created_at,
  createdAt: new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    -Math.max(0, Math.round((Date.now() - new Date(row.created_at).getTime()) / 60000)),
    'minute',
  ),
})

export interface OrnamentStats { total: number; wishes: number; contributors: number }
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
    if (!supabase) {
      return
    }
    setLoading(true)
    const { data, error: fetchError } = await supabase.from('ornaments').select('*').order('created_at', { ascending: false })
    if (fetchError) setError(fetchError.message)
    else setRows(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    // Initial network synchronization belongs in an effect; the callback updates loading/data state.
    // oxlint-disable-next-line react(set-state-in-effect)
    void loadOrnaments()
  }, [loadOrnaments])

  useEffect(() => {
    const client = supabase
    if (!client) return
    const channel = client.channel('public-ornaments').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ornaments' }, (payload) => {
      const incoming = payload.new as OrnamentRow
      setRows((current) => current.some((row) => row.id === incoming.id) ? current : [incoming, ...current])
    }).subscribe()
    return () => { void client.removeChannel(channel) }
  }, [])

  const submitWish = useCallback(async (wish: NewWish) => {
    const client = supabase
    if (!client || !isSupabaseConfigured) throw new Error('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.')
    setSubmitting(true)
    setError(null)
    try {
      const response = await client.functions.invoke('submit-wish', { body: { displayName: wish.displayName, handle: wish.handle, wish: wish.wish, ornamentType: wish.ornamentType } })
      const body = response.data as { ornament?: OrnamentRow; error?: string } | null
      if (response.error) throw new Error(response.error.message || 'Your wish could not be submitted. Please try again.')
      if (!body?.ornament) throw new Error(body?.error || 'Your wish could not be submitted. Please try again.')
      setRows((current) => current.some((row) => row.id === body.ornament!.id) ? current : [body.ornament!, ...current])
      return toOrnament(body.ornament)
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Your wish could not be submitted.'
      setError(message)
      throw new Error(message)
    } finally { setSubmitting(false) }
  }, [])

  const ornaments = useMemo(() => rows.map(toOrnament), [rows])
  const stats = useMemo(() => ({ total: rows.length, wishes: rows.length, contributors: new Set(rows.filter((row) => row.author_name.trim() && row.author_name.toLowerCase() !== 'anonymous').map((row) => row.author_name.trim().toLowerCase())).size }), [rows])
  return { ornaments, stats, loading, submitting, error, isConfigured: isSupabaseConfigured, submitWish }
}
