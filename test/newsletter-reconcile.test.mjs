import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MemorySubscriberStore } from '../lib/subscribers.mjs'
import { createNewsletterService } from '../lib/newsletter-service.mjs'
import { parseFeed, reconcile } from '../lib/newsletter-reconcile.mjs'
import { buildRssFeed } from '../lib/rss.mjs'

function feed(locale, posts) {
  return buildRssFeed({ siteUrl: 'https://brenon.cloud', locale, title: 't', description: 'd', posts })
}

async function setup(readers = { pt: ['pt@example.com'], en: ['en@example.com'] }) {
  const sent = []
  const store = new MemorySubscriberStore()
  const service = createNewsletterService({
    store,
    sendEmail: async (msg) => {
      sent.push(msg)
    },
    secret: 'test-secret',
    siteUrl: 'https://brenon.cloud',
    from: 'Brenon.Cloud <news@brenon.cloud>',
    now: () => 1_800_000_000_000
  })
  for (const [locale, emails] of Object.entries(readers)) {
    for (const email of emails) await store.addConfirmed({ email, locale })
  }
  return { sent, store, service }
}

const OLD = { slug: 'old', title: 'Old', description: 'o', date: '2026-12-23' }
const NEW = { slug: 'new', title: 'Tom & "Jerry" <1>', description: 'n', date: '2026-12-30' }

test('parseFeed reads back what the site feed writes', () => {
  const posts = parseFeed(feed('pt', [OLD, NEW]), 'pt')
  assert.deepEqual(
    posts.map((p) => [p.slug, p.title, p.date, p.urlPath, p.locale]),
    [
      ['new', 'Tom & "Jerry" <1>', '2026-12-30', '/blog/new', 'pt'],
      ['old', 'Old', '2026-12-23', '/blog/old', 'pt']
    ]
  )
})

test('reconcile emails a live post once, in each language, and never the old ones', async () => {
  const { sent, store, service } = await setup()
  const fetchFeed = async (locale) => feed(locale, [OLD, NEW])

  const first = await reconcile({ service, store, fetchFeed })
  assert.deepEqual(first.pending, ['pt:new', 'en:new'])
  assert.deepEqual(sent.map((m) => m.to), ['pt@example.com', 'en@example.com'])
  assert.match(sent[0].subject, /^Novo post: Tom & "Jerry" <1>$/)

  const second = await reconcile({ service, store, fetchFeed })
  assert.deepEqual(second.pending, [])
  assert.equal(sent.length, 2)
})

test('reconcile dry run lists the pending posts and sends nothing', async () => {
  const { sent, store, service } = await setup()
  const result = await reconcile({ service, store, fetchFeed: async (l) => feed(l, [NEW]), dryRun: true })
  assert.deepEqual(result, { ok: true, dryRun: true, pending: ['pt:new', 'en:new'] })
  assert.equal(sent.length, 0)
})

test('reconcile refuses to send when too many posts look unsent', async () => {
  const { sent, store, service } = await setup()
  const many = [1, 2, 3].map((n) => ({ slug: `p${n}`, title: `P${n}`, description: '', date: '2026-12-31' }))
  const result = await reconcile({ service, store, fetchFeed: async (l) => feed(l, many) })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'too_many_pending')
  assert.equal(sent.length, 0)
})

test('reconcile sends nothing when a feed cannot be read', async () => {
  const { sent, store, service } = await setup()
  const fetchFeed = async (locale) => {
    if (locale === 'en') throw new Error('feed en 503')
    return feed(locale, [NEW])
  }
  await assert.rejects(() => reconcile({ service, store, fetchFeed }))
  assert.equal(sent.length, 0)
})

test('reconcile never emails a post that has no date', async () => {
  const { sent, store, service } = await setup()
  const undated = { slug: 'undated', title: 'Undated', description: '' }
  const result = await reconcile({ service, store, fetchFeed: async (l) => feed(l, [undated, OLD]) })
  assert.deepEqual(result.pending, [])
  assert.equal(sent.length, 0)
})
