import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MemorySubscriberStore } from '../lib/subscribers.mjs'
import { createNewsletterService } from '../lib/newsletter-service.mjs'

function setup() {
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
    now: () => 1_700_000_000_000
  })
  return { sent, store, service }
}

test('subscribe ignores honeypot and does not send mail', async () => {
  const { sent, service } = setup()
  const result = await service.subscribe({
    email: 'bot@example.com',
    locale: 'pt',
    website: 'http://spam.test'
  })
  assert.deepEqual(result, { ok: true, ignored: true })
  assert.equal(sent.length, 0)
})

test('subscribe rejects invalid email', async () => {
  const { sent, service } = setup()
  const result = await service.subscribe({ email: 'not-an-email', locale: 'pt' })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'invalid_email')
  assert.equal(sent.length, 0)
})

test('subscribe sends confirmation and confirm adds the reader', async () => {
  const { sent, store, service } = setup()
  const pending = await service.subscribe({ email: 'Reader@Example.com', locale: 'pt' })
  assert.equal(pending.ok, true)
  assert.equal(pending.pending, true)
  assert.equal(store.list('pt').length, 0)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].to, 'reader@example.com')
  assert.match(sent[0].subject, /confirm/i)
  assert.match(sent[0].html, /\/newsletter\/confirm\?token=/)

  const token = sent[0].html.match(/token=([^"&\s]+)/)[1]
  const confirmed = await service.confirm(token)
  assert.equal(confirmed.ok, true)
  assert.deepEqual(store.list('pt').map((s) => s.email), ['reader@example.com'])
})

test('broadcast sends only to confirmed readers of that locale', async () => {
  const { sent, service } = setup()
  await service.subscribe({ email: 'pt@example.com', locale: 'pt' })
  await service.subscribe({ email: 'en@example.com', locale: 'en' })
  const ptToken = sent[0].html.match(/token=([^"&\s]+)/)[1]
  await service.confirm(ptToken)
  sent.length = 0

  const result = await service.broadcast({
    slug: 'hello-cloud',
    locale: 'pt',
    title: 'Olá nuvem',
    description: 'Primeiro aviso',
    urlPath: '/blog/hello-cloud'
  })

  assert.equal(result.sent, 1)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].to, 'pt@example.com')
  assert.match(sent[0].subject, /Olá nuvem/)
  assert.match(sent[0].html, /https:\/\/brenon.cloud\/blog\/hello-cloud/)
  assert.match(sent[0].html, /\/newsletter\/unsubscribe\?token=/)
})

test('unsubscribe stops further broadcasts', async () => {
  const { sent, store, service } = setup()
  await service.subscribe({ email: 'pt@example.com', locale: 'pt' })
  const confirmToken = sent[0].html.match(/token=([^"&\s]+)/)[1]
  await service.confirm(confirmToken)
  sent.length = 0
  await service.broadcast({
    slug: 'one',
    locale: 'pt',
    title: 'One',
    description: 'd',
    urlPath: '/blog/one'
  })
  const unsubToken = sent[0].html.match(/unsubscribe\?token=([^"&\s]+)/)[1]
  const unsub = await service.unsubscribe(unsubToken)
  assert.equal(unsub.ok, true)
  assert.equal(store.list('pt').length, 0)
  sent.length = 0
  const again = await service.broadcast({
    slug: 'two',
    locale: 'pt',
    title: 'Two',
    description: 'd',
    urlPath: '/blog/two'
  })
  assert.equal(again.sent, 0)
  assert.equal(sent.length, 0)
})

async function confirmed(store, emails, locale = 'pt') {
  for (const email of emails) await store.addConfirmed({ email, locale })
}

const POST = { slug: 'post', locale: 'pt', title: 'Post', description: 'd', urlPath: '/blog/post' }

test('broadcast twice sends each reader the post only once', async () => {
  const { sent, store, service } = setup()
  await confirmed(store, ['a@example.com', 'b@example.com'])

  const first = await service.broadcast(POST)
  assert.equal(first.sent, 2)
  assert.equal(first.complete, true)

  const second = await service.broadcast(POST)
  assert.equal(second.already, true)
  assert.equal(second.sent, 0)
  assert.equal(sent.length, 2)
})

test('broadcast after a failed send only retries the reader that failed', async () => {
  const sent = []
  const store = new MemorySubscriberStore()
  let failFor = 'b@example.com'
  let clock = 1_700_000_000_000
  const service = createNewsletterService({
    store,
    sendEmail: async (msg) => {
      if (msg.to === failFor) throw new Error('resend 429')
      sent.push(msg)
    },
    secret: 'test-secret',
    siteUrl: 'https://brenon.cloud',
    from: 'Brenon.Cloud <news@brenon.cloud>',
    now: () => clock
  })
  await confirmed(store, ['a@example.com', 'b@example.com', 'c@example.com'])

  const first = await service.broadcast(POST)
  assert.deepEqual([first.sent, first.failed, first.complete], [2, 1, false])

  failFor = null
  clock += 60_000
  const second = await service.broadcast(POST)
  assert.deepEqual([second.sent, second.failed, second.complete], [1, 0, true])
  assert.deepEqual(sent.map((m) => m.to), ['a@example.com', 'c@example.com', 'b@example.com'])
})

test('broadcast stops at the deadline and the next call finishes the list', async () => {
  const { sent, store, service } = setup()
  await confirmed(store, ['a@example.com', 'b@example.com'])

  const first = await service.broadcast(POST, { deadline: 0 })
  assert.deepEqual([first.sent, first.pending, first.complete], [0, 2, false])

  const second = await service.broadcast(POST)
  assert.deepEqual([second.sent, second.complete], [2, true])
  assert.equal(sent.length, 2)
})

test('broadcast in progress elsewhere is not started a second time', async () => {
  const { sent, store, service } = setup()
  await confirmed(store, ['a@example.com'])
  await store.saveBroadcast({
    slug: 'post',
    locale: 'pt',
    attempts: 1,
    delivered: [],
    lockedUntil: 1_700_000_000_000 + 60_000
  })
  const result = await service.broadcast(POST)
  assert.equal(result.busy, true)
  assert.equal(sent.length, 0)
})

test('broadcast gives up on a reader that keeps failing, without resending to the others', async () => {
  const sent = []
  const store = new MemorySubscriberStore()
  let clock = 1_700_000_000_000
  const service = createNewsletterService({
    store,
    sendEmail: async (msg) => {
      if (msg.to === 'bad@example.com') throw new Error('resend 422')
      sent.push(msg)
    },
    secret: 'test-secret',
    siteUrl: 'https://brenon.cloud',
    from: 'Brenon.Cloud <news@brenon.cloud>',
    now: () => clock
  })
  await confirmed(store, ['ok@example.com', 'bad@example.com'])
  for (let i = 0; i < 5; i += 1) {
    await service.broadcast(POST, { maxAttempts: 5 })
    clock += 60_000
  }
  const last = await service.broadcast(POST)
  assert.equal(last.already, true)
  assert.equal(sent.length, 1)
})

test('broadcast sends nothing when the send record cannot be saved', async () => {
  const { sent, store, service } = setup()
  await confirmed(store, ['a@example.com'])
  store.saveBroadcast = async () => {
    throw new Error('blobs unavailable')
  }
  await assert.rejects(() => service.broadcast(POST))
  assert.equal(sent.length, 0)
})
