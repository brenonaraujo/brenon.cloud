import { isConfigured, runReconcile } from './_runtime.mjs'

// Hourly safety net: emails any live post that the deploy trigger missed or
// left half done. Netlify runs it only on the published production deploy.
export default async () => {
  if (!isConfigured()) return new Response('not configured')
  try {
    await runReconcile(null)
  } catch (err) {
    console.error('newsletter-cron', err)
  }
  return new Response('ok')
}

export const config = { schedule: '@hourly' }
