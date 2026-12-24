
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface CommunityActivity {
  visitors: number
  wishes: number
  lastHour: number
}

const emptyActivity: CommunityActivity = {
  visitors: 0,
  wishes: 0,
  lastHour: 0,
}

export function useCommunityActivity() {
  const [activity, setActivity] = useState(emptyActivity)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const client = supabase

    if (!client) {
      setLoading(false)
      return
    }

    let active = true

    const loadActivity = async () => {
      try {
        let visitorId = localStorage.getItem('devclaus-visitor-id')

        if (!visitorId) {
          visitorId = crypto.randomUUID()
          localStorage.setItem('devclaus-visitor-id', visitorId)
        }

        const { error: visitError } = await client.rpc(
          'record_community_visit',
          { p_visitor_id: visitorId },
        )

        if (visitError) throw visitError

        const { data, error } = await client.rpc(
          'get_community_activity_stats',
        )

        if (error) throw error

        const stats = data?.[0]

        if (active && stats) {
          setActivity({
            visitors: Number(stats.visitors),
            wishes: Number(stats.wishes),
            lastHour: Number(stats.last_hour),
          })
        }
      } catch (error) {
        console.error('Could not load community activity:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadActivity()

    const interval = window.setInterval(() => {
      void loadActivity()
    }, 60_000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  return { activity, loading }
}
