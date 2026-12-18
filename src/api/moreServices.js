/**
 * The rest of the house: every service in the control plane registry and the
 * support services of the lab that the long entries in servicesApi.js do not
 * cover. Shorter shape, same fields the cards and the service page read.
 */

const svc = ({ id, category = 'platform', name, color, icon, description, features, demoUrl, hostname }) => ({
  id,
  category,
  title: name,
  shortName: name,
  description,
  icon,
  color,
  learnMoreUrl: `/service?service=${id}`,
  hostname,
  features,
  demoUrl
})

const same = (text) => ({ en: text, pt: text })

export const moreServices = [
  svc({
    id: 'hermes',
    category: 'product',
    name: same('Hermes'),
    color: 'amber',
    icon: 'bolt',
    hostname: 'console.brenon.cloud/hermes',
    demoUrl: 'https://console.brenon.cloud/hermes',
    description: {
      en: 'Your own Hermes agent instance, with its disk, chat and terminal right inside the Brenon Cloud console.',
      pt: 'Uma instância do agente Hermes só sua, com disco, chat e terminal dentro do console Brenon Cloud.'
    },
    features: [
      { en: 'Dedicated instance per account', pt: 'Instância dedicada por conta' },
      { en: '5 GB on Basic, 20 GB on Pro', pt: '5 GB no Basic, 20 GB no Pro' },
      { en: 'Chat and CLI in the console dock', pt: 'Chat e CLI no dock do console' }
    ]
  }),
  svc({
    id: 'control',
    name: same('Control plane'),
    color: 'blue',
    icon: 'settings',
    hostname: 'control.brenon.cloud',
    description: {
      en: 'Catalog, billing and provisioning: turns a Stripe payment into access and keeps the console tiles in one place.',
      pt: 'Catálogo, cobrança e provisionamento: transforma o pagamento no Stripe em acesso e mantém os tiles do console num lugar só.'
    },
    features: [
      { en: 'Service catalog for the console', pt: 'Catálogo de serviços do console' },
      { en: 'Stripe webhooks to Authentik groups', pt: 'Webhooks do Stripe para grupos do Authentik' },
      { en: 'Hermes instance provisioning', pt: 'Provisionamento das instâncias Hermes' }
    ]
  }),
  svc({
    id: 'godeye',
    name: same('God’s Eye View'),
    color: 'cyan',
    icon: 'map',
    hostname: 'godeye.brenon.cloud',
    description: {
      en: '3D globe with live open data: aircraft, ships, satellites, wildfires, cameras and weather.',
      pt: 'Globo 3D com dados abertos ao vivo: aviões, navios, satélites, queimadas, câmeras e clima.'
    },
    features: [
      { en: 'Live open data layers on a 3D globe', pt: 'Camadas de dados abertos ao vivo num globo 3D' },
      { en: 'Marks a roof and hands it to SolarMap', pt: 'Demarca um telhado e manda para o SolarMap' }
    ]
  }),
  svc({
    id: 'konga',
    name: same('Konga'),
    color: 'green',
    icon: 'settings',
    hostname: 'konga.brenon.cloud',
    description: {
      en: 'Admin interface for the Kong API gateway: routes, consumers and plugins.',
      pt: 'Interface de administração do Kong API gateway: rotas, consumidores e plugins.'
    },
    features: [
      { en: 'Routes and services of the gateway', pt: 'Rotas e serviços do gateway' },
      { en: 'Consumers and API keys', pt: 'Consumidores e chaves de API' }
    ]
  }),
  svc({
    id: 'tiballz-control',
    name: same('Tiballz Control'),
    color: 'purple',
    icon: 'game',
    hostname: 'control-tiballz.brenon.cloud',
    description: {
      en: 'Tiballz admin panel: rooms, queues, economy and telemetry, tuned live without a deploy.',
      pt: 'Painel do Tiballz: salas, filas, economia e telemetria, ajustados ao vivo sem deploy.'
    },
    features: [
      { en: 'Rooms and matchmaking queues', pt: 'Salas e filas de partida' },
      { en: 'Economy parameters live', pt: 'Parâmetros da economia ao vivo' },
      { en: 'Match telemetry', pt: 'Telemetria das partidas' }
    ]
  }),
  svc({
    id: 'bratlas-control',
    name: same('BR Atlas Control'),
    color: 'emerald',
    icon: 'map',
    description: {
      en: 'Private administration of BR Atlas.',
      pt: 'Administração privada do BR Atlas.'
    },
    features: [
      { en: 'Operations of the Atlas', pt: 'Operação do Atlas' }
    ]
  }),
  svc({
    id: 'evolution-api',
    name: same('Evolution API'),
    color: 'green',
    icon: 'workflow',
    description: {
      en: 'WhatsApp API used by the products of the house for messages and automations.',
      pt: 'API de WhatsApp usada pelos produtos da casa para mensagens e automações.'
    },
    features: [
      { en: 'WhatsApp sessions for the products', pt: 'Sessões de WhatsApp dos produtos' },
      { en: 'Webhooks to n8n and the apps', pt: 'Webhooks para o n8n e os apps' }
    ]
  }),
  svc({
    id: 'speech-to-text',
    name: same('Speech-to-Text'),
    color: 'purple',
    icon: 'bolt',
    description: {
      en: 'Whisper engines on our GPUs, behind BRNN AI and Clinicsy.',
      pt: 'Motores Whisper nas nossas GPUs, por trás da BRNN AI e da Clinicsy.'
    },
    features: [
      { en: 'Whisper transcription on local GPUs', pt: 'Transcrição Whisper em GPUs locais' },
      { en: 'Shared by BRNN AI and Clinicsy', pt: 'Compartilhado pela BRNN AI e pela Clinicsy' }
    ]
  }),
  svc({
    id: 'postgres',
    name: { en: 'Postgres and Redis', pt: 'Postgres e Redis' },
    color: 'blue',
    icon: 'cloudstorage',
    description: {
      en: 'Shared databases and cache for the services of the lab.',
      pt: 'Bancos de dados e cache compartilhados pelos serviços do lab.'
    },
    features: [
      { en: 'Postgres per product', pt: 'Postgres por produto' },
      { en: 'Redis cluster on the Swarm', pt: 'Cluster Redis no Swarm' }
    ]
  }),
  svc({
    id: 'cloudflare-tunnel',
    name: same('Cloudflare Tunnel'),
    color: 'orange',
    icon: 'cube',
    description: {
      en: 'The edge of the lab: every public hostname reaches the cluster without opening a port at home.',
      pt: 'A borda do lab: todo endereço público chega ao cluster sem abrir porta em casa.'
    },
    features: [
      { en: 'TLS at the edge', pt: 'TLS na borda' },
      { en: 'No inbound ports', pt: 'Nenhuma porta de entrada aberta' }
    ]
  }),
  svc({
    id: 'proxy-manager',
    name: same('Proxy manager'),
    color: 'gray',
    icon: 'cube',
    description: {
      en: 'Internal reverse proxy between the tunnel and the services.',
      pt: 'Proxy reverso interno entre o túnel e os serviços.'
    },
    features: [
      { en: 'Internal routing by hostname', pt: 'Roteamento interno por endereço' }
    ]
  }),
  svc({
    id: 'swarm-monitoring',
    name: same('Swarm monitoring'),
    color: 'red',
    icon: 'chart',
    description: {
      en: 'Node and container metrics of the Swarm, feeding Grafana.',
      pt: 'Métricas de nós e contêineres do Swarm, alimentando o Grafana.'
    },
    features: [
      { en: 'Per-node and per-container metrics', pt: 'Métricas por nó e por contêiner' }
    ]
  }),
  svc({
    id: 'geocoder',
    name: same('Geocoder'),
    color: 'emerald',
    icon: 'map',
    description: {
      en: 'Address search for our maps, running in the lab.',
      pt: 'Busca de endereços dos nossos mapas, rodando no lab.'
    },
    features: [
      { en: 'Used by BR Atlas and SolarMap', pt: 'Usado pelo BR Atlas e pelo SolarMap' }
    ]
  }),
  svc({
    id: 'routing-engine',
    name: { en: 'Routing engine', pt: 'Motor de rotas' },
    color: 'orange',
    icon: 'map',
    description: {
      en: 'Road routing for all of Brazil, so trip points never leave our servers.',
      pt: 'Rotas rodoviárias do Brasil inteiro, para os pontos da viagem nunca saírem dos nossos servidores.'
    },
    features: [
      { en: 'Used by Octamap and BR Atlas', pt: 'Usado pelo Octamap e pelo BR Atlas' }
    ]
  }),
  svc({
    id: 'pihole',
    name: same('Pi-hole'),
    color: 'red',
    icon: 'checkmark',
    description: {
      en: 'DNS of the lab, with ad and tracker blocking.',
      pt: 'DNS do lab, com bloqueio de anúncios e rastreadores.'
    },
    features: [
      { en: 'Local DNS for the cluster', pt: 'DNS local do cluster' }
    ]
  })
]
