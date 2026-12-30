// Finds posts that are live on the site and have not been emailed yet, and
// sends them. "Live" is read from the published RSS feeds, so a post is only
// announced after the deploy that carries it is serving.

// Posts older than this were announced by the old GitHub workflow, before the
// send record existed. They are never sent from here.
export const RECONCILE_SINCE = '2026-12-30'

// More unsent posts than this in one run means the record is wrong (lost or
// reset), not that many posts were published. Nothing is sent in that case.
export const MAX_POSTS_PER_RUN = 4

function unescapeXml(value) {
  return String(value ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return match ? unescapeXml(match[1].trim()) : ''
}

export function parseFeed(xml, locale) {
  const posts = []
  for (const [, block] of String(xml || '').matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const link = tag(block, 'link')
    const slug = link.split('/blog/')[1]?.split(/[?#]/)[0]
    const published = new Date(tag(block, 'pubDate'))
    if (!slug || Number.isNaN(published.getTime())) continue
    posts.push({
      slug,
      locale,
      title: tag(block, 'title') || slug,
      description: tag(block, 'description'),
      date: published.toISOString().slice(0, 10),
      urlPath: `/blog/${slug}`
    })
  }
  return posts
}

export async function reconcile({
  service,
  store,
  fetchFeed,
  locales = ['pt', 'en'],
  since = RECONCILE_SINCE,
  maxPosts = MAX_POSTS_PER_RUN,
  dryRun = false,
  deadline = Infinity
}) {
  const pending = []
  for (const locale of locales) {
    const posts = parseFeed(await fetchFeed(locale), locale)
    for (const post of posts) {
      if (post.date < since) continue
      const record = await store.getBroadcast(locale, post.slug)
      if (record?.completedAt) continue
      pending.push(post)
    }
  }

  const names = pending.map((post) => `${post.locale}:${post.slug}`)
  if (pending.length > maxPosts) {
    return { ok: false, error: 'too_many_pending', pending: names }
  }
  if (dryRun) return { ok: true, dryRun: true, pending: names }

  const results = []
  for (const post of pending) {
    const result = await service.broadcast(post, { deadline })
    results.push({ post: `${post.locale}:${post.slug}`, ...result })
  }
  return { ok: true, pending: names, results }
}
