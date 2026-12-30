import { isConfigured, runReconcile } from './_runtime.mjs'

function reply(status, body) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

// Manual trigger and check: POST with the broadcast secret. `?dry=1` only
// lists what would be sent.
export default async (req) => {
  if (req.method !== 'POST') return reply(405, { ok: false, error: 'method_not_allowed' })
  const secret = process.env.NEWSLETTER_BROADCAST_SECRET
  const header = req.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!secret || token !== secret) return reply(401, { ok: false, error: 'unauthorized' })
  if (!isConfigured()) return reply(503, { ok: false, error: 'not_configured' })

  try {
    const dryRun = new URL(req.url).searchParams.get('dry') === '1'
    const result = await runReconcile(null, { dryRun })
    return reply(result.ok ? 200 : 409, result)
  } catch (err) {
    console.error('newsletter-reconcile', err)
    return reply(500, { ok: false, error: 'reconcile_failed' })
  }
}
