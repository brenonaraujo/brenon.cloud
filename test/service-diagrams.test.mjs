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

test('every stage is part of the full map and the languages preserve node ownership', () => {
  for (const { id, diagramStages, mermaidDiagram } of catalog) {
    assert.deepEqual(diagramStages.pt.map(s => s.nodes), diagramStages.en.map(s => s.nodes), id)
    for (const locale of ['pt', 'en']) {
      const stages = diagramStages[locale]
      const nodes = stages.flatMap(s => s.nodes.split(' '))
      assert.ok(stages.length >= 2, id)
      assert.equal(nodes.length, new Set(nodes).size, id)
      const graph = mermaidDiagram[locale]
      for (const { title, graph: part } of stages) {
        assert.ok(title && graph.includes(title), id)
        assert.ok(part && graph.includes(part), id)
      }
      const declared = [...graph.matchAll(/\b(\w+)(?=\[|\{)/g)]
        .map(m => m[1]).filter(name => !/^group\d+$/.test(name))
      assert.deepEqual(new Set(nodes), new Set(declared), id)
    }
  }
})

test('Portainer keeps the deployment, topology, traffic, storage and monitoring paths', async () => {
  const service = await servicesApi.getServiceById('portainer')
  for (const graph of Object.values(service.mermaidDiagram)) {
    for (const component of [
      'Authentik', 'Portainer', 'GitHub Actions', 'GHCR', 'Compose', 'Docker Swarm',
      'Server 1', 'Server 2', 'Server 3', 'Kong', 'PostgreSQL', 'Redis',
      'cAdvisor', 'Prometheus', 'Grafana'
    ]) assert.ok(graph.includes(component), component)
    assert.match(graph, /manager --> w2/)
    assert.match(graph, /manager --> w3/)
    assert.doesNotMatch(graph, /Server 4/)
  }
})

test('platform cards fit without truncation and detail pages include localized examples', () => {
  for (const service of catalog.filter(s => s.category === 'platform')) {
    for (const locale of ['pt', 'en']) {
      const card = service.cardDescription[locale]
      assert.ok(card && card.length <= 150, service.id)
      assert.notEqual(card, service.description[locale], service.id)
      assert.ok(service.useCases.length >= 2, service.id)
      for (const example of service.useCases) {
        assert.ok(example.title[locale] && example.description[locale], service.id)
      }
    }
  }
})
