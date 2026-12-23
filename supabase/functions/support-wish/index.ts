
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const allowedOrigins = Deno.env.get('ALLOWED_ORIGIN') || '*'

const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigins,
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}

const schema = z.object({
  wishId: z.string().uuid(),
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const authorization = request.headers.get('Authorization')
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]

  if (!token) {
    return json({ error: 'Authentication required.' }, 401)
  }

  const parsed = schema.safeParse(
    await request.json().catch(() => null),
  )

  if (!parsed.success) {
    return json({ error: 'Invalid wish ID.' }, 400)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: 'Server configuration error.' }, 500)
  }

  try {
    const admin = createClient(supabaseUrl, serviceRoleKey)

    const { data: authData, error: authError } =
      await admin.auth.getUser(token)

    if (authError || !authData.user) {
      return json({ error: 'Invalid session.' }, 401)
    }

    const userId = authData.user.id
    const wishId = parsed.data.wishId

    // Check whether this user already liked this wish.
    const { data: existing, error: lookupError } = await admin
      .from('wish_supports')
      .select('id')
      .eq('wish_id', wishId)
      .eq('user_id', userId)
      .maybeSingle()

    if (lookupError) {
      console.error('Support lookup failed:', lookupError.code)
      return json({ error: 'Could not update your like.' }, 500)
    }

    // Already liked: remove the like.
    if (existing) {
      const { error: deleteError } = await admin
        .from('wish_supports')
        .delete()
        .eq('id', existing.id)
        .eq('user_id', userId)

      if (deleteError) {
        console.error('Support removal failed:', deleteError.code)
        return json({ error: 'Could not remove your like.' }, 500)
      }

      return json({ success: true, liked: false })
    }

    // Not liked yet: add the like.
    const { data, error: insertError } = await admin
      .from('wish_supports')
      .insert({
        wish_id: wishId,
        user_id: userId,
      })
      .select('id')
      .single()

    if (insertError) {
      // Handle simultaneous requests safely.
      if (insertError.code === '23505') {
        return json({ success: true, liked: true })
      }

      console.error('Support insertion failed:', insertError.code)
      return json({ error: 'Could not like this wish.' }, 500)
    }

    return json({
      success: true,
      liked: true,
      supportId: data.id,
    })
  } catch {
    return json({ error: 'Something went wrong.' }, 500)
  }
})
