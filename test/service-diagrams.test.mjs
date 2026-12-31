import test from 'node:test'
import assert from 'node:assert/strict'
import { servicesApi } from '../src/api/servicesApi.js'
import { serviceDiagrams } from '../src/api/serviceDiagrams.js'

const catalog = await servicesApi.getServices()

test('each public catalog entry has its own integration diagram in both languages', () => {
  assert.deepEqual(Object.keys(serviceDiagrams).sort(), catalog.map(s => s.id).sort())
  for (const locale of ['pt', 'en']) {
    const seen = new Set()
    for (const service of catalog) {
      const context = service.id + ' (' + locale + ')'
      const graph = service.mermaidDiagram[locale]
      assert.match(service.integrationSummary[locale], /Brenon\.Cloud/, context)
      assert.match(graph, /-->/, context)
      assert.match(graph, /:::platform/, context)
      if (service.category === 'product') assert.match(graph, /:::product/, context)
      assert.doesNotMatch(graph, /undefined|\$\{|<script|\bclick\b/, context)
      assert.ok(!seen.has(graph), context)
      seen.add(graph)
    }
  }
})

test('direct detail links include the database, cache and gateway relationships', async () => {
  const postgres = await servicesApi.getServiceById('postgres')
  const konga = await servicesApi.getServiceById('konga')
  for (const locale of ['pt', 'en']) {
    const data = postgres.mermaidDiagram[locale]
    assert.match(data, /Octamap API/)
    assert.match(data, /PostgreSQL/)
    assert.match(data, /cache.*Redis/)

    const gateway = konga.mermaidDiagram[locale]
    assert.match(gateway, /Konga/)
    assert.match(gateway, /Admin API.*Kong Gateway/)
    assert.match(gateway, /HTTPS/)
  }
})
