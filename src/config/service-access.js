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
 * Never print group names on the page.
 *
 * Tiers:
 *   public   -> no account needed
 *   free     -> free account (Brenon Cloud Free, or the product's own free tier)
 *   paid     -> Basic or Pro plan
 *   internal -> staff and the lab only
 */

export const ACCESS_TIERS = ['public', 'free', 'paid', 'internal']

/** Badge colors, shared by the cards and the service page. */
export const ACCESS_CLASSES = {
  public: 'bg-blue-500/15 text-blue-300 ring-blue-400/30',
  free: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
  paid: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
  internal: 'bg-gray-500/15 text-gray-300 ring-gray-400/30'
}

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
  analytics: 'internal',
  clinicsy: 'free',
  'devdojo-mentoring': 'free',
  hermes: 'paid',
  // rest of the registry and lab support (moreServices.js)
  control: 'internal',
  godeye: 'internal',
  konga: 'internal',
  'tiballz-control': 'internal',
  'bratlas-control': 'internal',
  'evolution-api': 'internal',
  'speech-to-text': 'internal',
  postgres: 'internal',
  'cloudflare-tunnel': 'internal',
  'proxy-manager': 'internal',
  'swarm-monitoring': 'internal',
  geocoder: 'internal',
  'routing-engine': 'internal',
  pihole: 'internal'
}

export function accessFor(id) {
  return ACCESS_BY_SERVICE[id] || null
}

/** Order for the grids: open first, internal last. */
export function byAccess(a, b) {
  const rank = (s) => {
    const i = ACCESS_TIERS.indexOf(accessFor(s.id))
    return i < 0 ? ACCESS_TIERS.length : i
  }
  return rank(a) - rank(b)
}
