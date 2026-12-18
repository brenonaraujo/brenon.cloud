/**
 * Who can use what, for the public site.
 *
 * Source of truth for access is the control plane catalog
 * (`GET https://control.brenon.cloud/api/v1/catalog`, field `groups`):
 *   ['*']                      -> any signed-in account, Free included
 *   plan-free among groups     -> Free plan
 *   plan-basic / plan-pro only -> paid plans
 *   staff groups only          -> internal
 * This file is the marketing copy of that table, read on 2026-12-18.
 * Never print group names on the page. `name` and `note` are a string or { en, pt }.
 *
 * Tiers:
 *   public   -> no account needed
 *   free     -> free account (Brenon Cloud Free, or the product's own free tier)
 *   paid     -> Basic or Pro plan
 *   internal -> staff and the lab only
 */

export const ACCESS_TIERS = ['public', 'free', 'paid', 'internal']

/** Badge on the Home cards, by service id from servicesApi.js. */
export const ACCESS_BY_SERVICE = {
  // products
  bratlas: 'free',
  octamap: 'public',
  solarmap: 'free',
  tiballz: 'public',
  'brnn-ai': 'free',
  'oficina-cloud': 'free',
  profitt: 'paid',
  vserver: 'internal',
  // platform
  'console-air': 'free',
  draw: 'free',
  minio: 'free',
  authentik: 'internal',
  kong: 'internal',
  docker: 'internal',
  'uptime-kuma': 'internal',
  grafana: 'internal',
  n8n: 'internal',
  portainer: 'internal',
  analytics: 'internal'
}

export function accessFor(id) {
  return ACCESS_BY_SERVICE[id] || null
}

/**
 * The full list for the "what is available" section: every service in the
 * control plane registry, the products with their own sign-up, and the
 * support services that only run inside the lab.
 */
export const AVAILABILITY = [
  // No account
  { tier: 'public', name: 'Octamap', url: 'https://octamap.app', note: { en: 'Map, filters and station cards; an account only to contribute', pt: 'Mapa, filtros e fichas; conta só para contribuir' } },
  { tier: 'public', name: 'Tiballz', url: 'https://tiballz.com', note: { en: 'Play as a guest; an account keeps career and rank', pt: 'Jogue como convidado; a conta guarda carreira e ranking' } },
  { tier: 'public', name: 'BR Atlas', url: 'https://bratlas.com.br', note: { en: 'Free layers, event explorer and examples', pt: 'Camadas livres, agenda de eventos e exemplos' } },
  { tier: 'public', name: 'Status', url: 'https://uptime.brenon.cloud/status/services', note: { en: 'Public status page', pt: 'Página pública de status' } },
  { tier: 'public', name: { en: 'Blog and games', pt: 'Blog e jogos' }, url: '/blog', note: { en: 'Articles and browser games', pt: 'Artigos e jogos no navegador' } },

  // Free account
  { tier: 'free', name: 'SolarMap', url: 'https://solarmap.brenon.cloud', note: { en: 'Roof projects and free PDF report', pt: 'Projetos de telhado e relatório PDF grátis' } },
  { tier: 'free', name: 'BR Atlas', url: 'https://bratlas.com.br', note: { en: 'Two free credits for your own analyses; more credits sold one by one', pt: 'Dois créditos grátis para as suas análises; mais créditos avulsos' } },
  { tier: 'free', name: 'Akash Console Air', url: 'https://akash.brenon.cloud', note: { en: 'Self-custodial Akash deployments', pt: 'Deployments self-custodial na Akash' } },
  { tier: 'free', name: 'Draw', url: 'https://draw.brenon.cloud', note: { en: 'Shared whiteboard', pt: 'Quadro compartilhado' } },
  { tier: 'free', name: 'MinIO', url: 'https://minio-console.brenon.cloud', note: { en: 'Object storage console; space depends on the plan', pt: 'Console do object storage; espaço conforme o plano' } },
  { tier: 'free', name: 'BRNN AI', url: 'https://ai.brenon.cloud', note: { en: '15 free Speech-to-Text minutes a month', pt: '15 minutos grátis de Speech-to-Text por mês' } },

  // Basic and Pro
  { tier: 'paid', name: 'Hermes', url: 'https://console.brenon.cloud', note: { en: 'Your own Hermes agent instance', pt: 'Uma instância Hermes só sua' } },
  { tier: 'paid', name: 'Profitt', url: 'https://profitt.brenon.cloud', note: { en: 'Investment ledger with daily quotes', pt: 'Livro-razão de investimentos com cotação diária' } },
  { tier: 'paid', name: { en: 'Disk', pt: 'Disco' }, url: 'https://console.brenon.cloud', note: { en: '5 GB on Basic, 20 GB on Pro', pt: '5 GB no Basic, 20 GB no Pro' } },

  // Internal only (registry)
  { tier: 'internal', name: 'Authentik (admin)', note: { en: 'Identity provider administration', pt: 'Administração do provedor de identidade' } },
  { tier: 'internal', name: 'Control plane', note: { en: 'Catalog, billing and provisioning', pt: 'Catálogo, cobrança e provisionamento' } },
  { tier: 'internal', name: 'Analytics', note: { en: 'Usage analytics for every site (Umami)', pt: 'Medição de uso de todos os sites (Umami)' } },
  { tier: 'internal', name: 'God’s Eye View', note: { en: '3D globe with live open data', pt: 'Globo 3D com dados abertos ao vivo' } },
  { tier: 'internal', name: 'Grafana', note: { en: 'Lab metrics and dashboards', pt: 'Métricas e dashboards do lab' } },
  { tier: 'internal', name: { en: 'Kong and Konga', pt: 'Kong e Konga' }, note: { en: 'API gateway and its admin UI', pt: 'API gateway e a interface de administração' } },
  { tier: 'internal', name: 'Portainer', note: { en: 'Swarm management', pt: 'Gestão do Swarm' } },
  { tier: 'internal', name: 'vServer', note: { en: 'GPU machines console', pt: 'Console das máquinas com GPU' } },
  { tier: 'internal', name: 'n8n', note: { en: 'Workflow automation', pt: 'Automação de fluxos' } },
  { tier: 'internal', name: 'Tiballz control plane', note: { en: 'Rooms, queues, economy and telemetry', pt: 'Salas, filas, economia e telemetria' } },
  { tier: 'internal', name: 'BR Atlas control', note: { en: 'Atlas administration', pt: 'Administração do Atlas' } },

  // Internal only (support services of the lab)
  { tier: 'internal', support: true, name: 'Uptime Kuma', note: { en: 'Health checks and alerts', pt: 'Healthcheck e alertas' } },
  { tier: 'internal', support: true, name: { en: 'Postgres and Redis', pt: 'Postgres e Redis' }, note: { en: 'Shared databases and cache', pt: 'Bancos e cache compartilhados' } },
  { tier: 'internal', support: true, name: 'Cloudflare Tunnel', note: { en: 'Edge without opening ports', pt: 'Borda sem abrir portas' } },
  { tier: 'internal', support: true, name: 'Proxy manager', note: { en: 'Internal reverse proxy', pt: 'Proxy reverso interno' } },
  { tier: 'internal', support: true, name: 'Swarm monitoring', note: { en: 'Node and container metrics', pt: 'Métricas de nós e contêineres' } },
  { tier: 'internal', support: true, name: 'Geocoder', note: { en: 'Address search for the maps', pt: 'Busca de endereços dos mapas' } },
  { tier: 'internal', support: true, name: { en: 'Routing engine', pt: 'Motor de rotas' }, note: { en: 'Road routing for Brazil (Octamap, BR Atlas)', pt: 'Rotas rodoviárias do Brasil (Octamap, BR Atlas)' } },
  { tier: 'internal', support: true, name: 'Pi-hole', note: { en: 'Lab DNS', pt: 'DNS do lab' } },
  { tier: 'internal', support: true, name: { en: 'Speech-to-Text and Whisper', pt: 'Speech-to-Text e Whisper' }, note: { en: 'Engines behind BRNN AI and Clinicsy', pt: 'Motores por trás da BRNN AI e da Clinicsy' } }
]
