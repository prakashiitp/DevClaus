
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const allowedOrigins = Deno.env.get('ALLOWED_ORIGIN') || '*'

const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigins,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}

const categoriesSchema = z
  .array(
    z.enum(['Build', 'Learn', 'Career', 'Open Source', 'Personal']),
  )
  .min(1)
  .max(5)
  .refine((categories) => new Set(categories).size === categories.length, {
    message: 'Duplicate categories are not allowed.',
  })

const schema = z.object({
  wish: z.string().trim().min(1).max(180),
  categories: categoriesSchema,
})

const categoryToOrnamentType: Record<string, string> = {
  Build: 'red',
  Learn: 'blue',
  Career: 'gold',
  'Open Source': 'gift',
  Personal: 'star',
}

const requestLog = new Map<string, number[]>()

const isDevelopment =
  allowedOrigins.includes('localhost') ||
  Deno.env.get('ENVIRONMENT') === 'development'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  })
}

function allowed(ip: string) {
  const now = Date.now()
  const recent = (requestLog.get(ip) || []).filter(
    (time) => now - time < 60_000,
  )

  if (recent.length >= 5) return false

  recent.push(now)
  requestLog.set(ip, recent)

  return true
}

function safeText(value: string | null | undefined) {
  return (
    value
      ?.replace(/bearer\s+[^\s]+/gi, 'Bearer [redacted]')
      .replace(/https?:\/\/[^\s]+/gi, '[url redacted]')
      .replace(/['"`][^'"`]*['"`]/g, '[redacted]')
      .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[email redacted]')
      .slice(0, 300) || null
  )
}

function diagnostic(error: {
  code?: string
  message?: string
  details?: string | null
  hint?: string | null
}) {
  return {
    code: error.code || null,
    message: safeText(error.message),
    details: safeText(error.details),
    hint: safeText(error.hint),
  }
}

function logEvent(event: string, fields: Record<string, unknown> = {}) {
  console.error(JSON.stringify({ event, ...fields }))
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'

  if (!allowed(ip)) {
    return json(
      { error: 'Too many wishes from this connection. Please wait a minute.' },
      429,
    )
  }

  const parsed = schema.safeParse(
    await request.json().catch(() => null),
  )

  if (!parsed.success) {
    return json(
      {
        error: 'Please check your wish and selected categories.',
        issues: parsed.error.flatten(),
      },
      400,
    )
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    logEvent('missing_required_environment', {
      SUPABASE_URL: Boolean(supabaseUrl),
      SUPABASE_SERVICE_ROLE_KEY: Boolean(serviceRoleKey),
    })

    return json(
      {
        error: isDevelopment
          ? 'The wish could not be saved: Edge Function configuration is incomplete.'
          : 'The wish could not be saved.',
      },
      500,
    )
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const { data, error } = await supabase
      .from('ornaments')
      .insert({
        author_name: 'Anonymous',
        x_handle: null,
        message: parsed.data.wish,
        categories: parsed.data.categories,
        ornament_type:
          categoryToOrnamentType[parsed.data.categories[0]],
      })
      .select('*')
      .single()

    if (error) {
      const dbDiagnostic = diagnostic(error)

      logEvent('ornament_insert_failed', dbDiagnostic)

      return json(
        {
          error: isDevelopment
            ? 'The wish could not be saved. Check the Edge Function logs for the redacted database diagnostic.'
            : 'The wish could not be saved.',
          ...(isDevelopment ? { diagnostic: dbDiagnostic } : {}),
        },
        500,
      )
    }

    return json({ ornament: data }, 201)
  } catch (error) {
    const unexpected = diagnostic({
      message:
        error instanceof Error ? error.message : 'Unknown function error',
    })

    logEvent('ornament_insert_exception', unexpected)

    return json(
      {
        error: isDevelopment
          ? 'The wish could not be saved. Check the Edge Function logs for the redacted diagnostic.'
          : 'The wish could not be saved.',
        ...(isDevelopment ? { diagnostic: unexpected } : {}),
      },
      500,
    )
  }
})
