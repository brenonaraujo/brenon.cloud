import { isConfigured, runReconcile } from './_runtime.mjs'

// Netlify calls this after every deploy that succeeds. A production deploy
// means new posts are live, so this is the moment to email them. Any other
// deploy (preview, branch) is ignored; so is one whose context cannot be read,
// and the hourly run in newsletter-cron.mjs covers that case.
export default async (req) => {
  let context = ''
  try {
    const { payload } = await req.json()
    context = payload?.context || ''
  } catch {
    context = ''
  }
  if (context !== 'production') {
    console.log(`newsletter: skip deploy (context=${context || 'unknown'})`)
    return new Response('skipped')
  }
  if (!isConfigured()) return new Response('not configured')
  try {
    await runReconcile(null)
  } catch (err) {
    console.error('newsletter deploy-succeeded', err)
  }
  return new Response('ok')
}
