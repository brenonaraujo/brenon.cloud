import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { GamesService } from '../src/services/gamesService.js'

const dir = new URL('../src/content/games/', import.meta.url)
const entries = readdirSync(dir).filter(f => f.endsWith('.json')).map(f => {
  const m = f.replace(/\.json$/, '').match(/^(.+)\.(pt|en)$/)
  return { slug: m ? m[1] : f.replace(/\.json$/, ''), locale: m ? m[2] : null, data: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }
})
const service = new GamesService({
  getRawEntries: async () => entries,
  getRawEntriesBySlug: async slug => entries.filter(e => e.slug === slug)
})

test('embedded games keep their iframe and are not external', async () => {
  const tetris = await service.getGameBySlug('tetris', 'pt')
  assert.equal(tetris.iframe, '/games/tetris.html')
  assert.equal(tetris.external, null)
  assert.equal(tetris.requiresLogin, false)
})

test('Tiballz is featured first and launches online without mandatory sign-in', async () => {
  const all = await service.getAllGames('pt')
  const [tiballz] = all
  assert.equal(tiballz.slug, 'tiballz')
  assert.equal(tiballz.featured, true)
  assert.ok(tiballz.modes)
  assert.equal(tiballz.external, 'https://tiballz.com')
  assert.equal(tiballz.iframe, null)
  assert.equal(tiballz.requiresLogin, false)
  assert.equal(tiballz.players, 'online')
  assert.match(tiballz.description, /Esferas Estelares/)
  assert.match((await service.getGameBySlug('tiballz', 'en')).description, /Star Spheres/)
})

test('the gallery keeps its order and local screenshots across languages', async () => {
  const en = await service.getAllGames('en')
  const pt = await service.getAllGames('pt')
  assert.deepEqual(en.map(game => game.slug), pt.map(game => game.slug))
  assert.equal(new Set(en.map(game => game.preview)).size, en.length)
  assert.deepEqual(en.slice(1).map(game => game.slug), en.slice(1).map(game => game.slug).sort())
  for (const [i, game] of en.entries()) {
    assert.equal(game.preview, pt[i].preview)
    assert.match(game.preview, /^\/images\/games\/[\w-]+\.(png|jpe?g|webp|avif)$/)
    assert.ok(readFileSync(new URL('../public' + game.preview, import.meta.url)).length)
    for (const field of ['previewAlt', 'description', 'detail']) {
      assert.ok(game[field] && pt[i][field], game.slug + ' ' + field)
      assert.notEqual(game[field], pt[i][field])
    }
  }
})

test('translation files cannot change a game launch URL, screenshot or priority', async () => {
  const neutral = { iframe: '/games/demo.html', preview: '/images/games/demo.png', detail: 'One stage' }
  const translation = { title: 'Exemplo', featured: true, external: 'https://example.org', preview: '/wrong.png' }
  const demo = new GamesService({ getRawEntries: async () => [
    { slug: 'demo', locale: null, data: neutral },
    { slug: 'demo', locale: 'pt', data: translation }
  ] })
  const [game] = await demo.getAllGames('pt')
  assert.equal(game.title, translation.title)
  assert.equal(game.detail, neutral.detail)
  assert.equal(game.preview, neutral.preview)
  assert.equal(game.featured, false)
  assert.equal(game.external, null)
})

test('a manifest with neither iframe nor external is dropped', async () => {
  const broken = new GamesService({ getRawEntries: async () => [{ slug: 'x', locale: null, data: { title: 'X' } }], getRawEntriesBySlug: async () => [] })
  assert.deepEqual(await broken.getAllGames('en'), [])
})
