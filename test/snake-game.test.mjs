import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

// Runs the inline script of public/games/snake.html against a stub DOM.
// Covers issue #91: opening the game called updateUI() with score undefined.
const html = readFileSync(new URL('../public/games/snake.html', import.meta.url), 'utf8')
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]

function stub() {
  const fn = function () {}
  return new Proxy(fn, {
    get: (target, key) => {
      if (key === Symbol.toPrimitive) return () => ''
      if (key in target) return target[key]
      return stub()
    },
    set: (target, key, value) => { target[key] = value; return true },
    apply: () => stub()
  })
}

function loadGame() {
  const elements = new Map()
  const document = {
    getElementById: id => {
      if (!elements.has(id)) elements.set(id, { ...stub(), textContent: '', innerHTML: '', getContext: () => stub(), addEventListener() {}, classList: stub(), style: {} })
      return elements.get(id)
    },
    querySelectorAll: () => [],
    addEventListener() {},
    documentElement: {},
    body: { classList: { add() {} } }
  }
  const store = new Map()
  const localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
  const window = {}
  window.self = window
  window.top = window
  const context = vm.createContext({ document, localStorage, window, getComputedStyle: () => ({ getPropertyValue: () => '' }), setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance: { now: () => 0 }, console })
  vm.runInContext(script, context)
  return { elements, context }
}

test('snake opens and paints the scoreboard without throwing', () => {
  const { elements } = loadGame()
  assert.equal(elements.get('score').textContent, '0')
  assert.equal(elements.get('best').textContent, '0')
})
