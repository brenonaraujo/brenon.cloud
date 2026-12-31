// Keep one topology for both languages. Product and platform nodes use the
// same categories as the home page. Unmarked nodes are actors or data.
function integration(pt, en, flow) {
  return {
    integrationSummary: { pt, en },
    mermaidDiagram: {
      pt: flow((pt, en) => pt).trim(),
      en: flow((pt, en) => en).trim()
    }
  }
}

export const serviceDiagrams = {
  bratlas: integration(
    'O BR Atlas usa o geocodificador da Brenon.Cloud para localizar endereços. Do mapa, você pode enviar o contorno do telhado ao SolarMap ou abrir a rota no Octamap.',
    'BR Atlas locates addresses with the Brenon.Cloud geocoder. From the map, you can send a roof outline to SolarMap or open a route in Octamap.',
    t => `
      A["${t('Endereço', 'Address')}"] --> G["Geocoder"]:::platform
      G -->|${t('coordenadas', 'coordinates')}| B["BR Atlas"]:::product
      B -->|${t('telhado', 'roof')}| S["SolarMap"]:::product
      B -->|${t('rota', 'route')}| O["Octamap"]:::product`
  ),
  octamap: integration(
    'A API do Octamap roda no Swarm da Brenon.Cloud. Ela consulta os postos no PostgreSQL e usa o motor de rotas local para encontrar os que ficam no caminho.',
    'The Octamap API runs on the Brenon.Cloud Swarm. It looks up stations in PostgreSQL and uses the local routing engine to find the ones along your trip.',
    t => `
      A["${t('App ou site', 'App or website')}"] --> B["Octamap API"]:::product
      B -->|${t('postos', 'stations')}| P[("PostgreSQL")]:::platform
      B -->|${t('trajeto', 'trip')}| R["${t('Motor de rotas', 'Routing engine')}"]:::platform`
  ),
  solarmap: integration(
    'O SolarMap recebe o contorno do telhado desenhado no BR Atlas. Você pode baixar a estimativa em PDF ou salvar o projeto na sua conta Brenon.Cloud.',
    'SolarMap accepts roof outlines drawn in BR Atlas. You can download the estimate as a PDF or save the project to your Brenon.Cloud account.',
    t => `
      A["BR Atlas"]:::product -->|${t('telhado', 'roof')}| S["SolarMap"]:::product
      S -->|${t('salvar', 'save')}| C["${t('Conta Brenon.Cloud', 'Brenon.Cloud account')}"]:::platform
      S --> PDF["PDF"]`
  ),
  tiballz: integration(
    'O navegador envia os comandos ao servidor de partidas. Pelo Tiballz Control, a equipe da Brenon.Cloud ajusta as filas e as salas enquanto o jogo está no ar.',
    'The browser sends player actions to the game server. The Brenon.Cloud team uses Tiballz Control to tune queues and rooms while the game is running.',
    t => `
      A["${t('Jogadores', 'Players')}"] <-->|WebSocket| B["${t('Servidor Tiballz', 'Tiballz server')}"]:::product
      C["Tiballz Control"]:::platform -->|${t('filas e salas', 'queues and rooms')}| B
      B --> D["Ranking"]`
  ),
  'brnn-ai': integration(
    'O Kong encaminha o áudio para a API da BRNN AI. A API valida a chave e envia o arquivo ao Whisper nas GPUs da Brenon.Cloud para transcrição.',
    'Kong routes audio to the BRNN AI API. The API checks the key and sends the file to Whisper on Brenon.Cloud GPUs for transcription.',
    t => `
      A["App"] -->|${t('áudio e chave', 'audio and key')}| K["Kong"]:::platform
      K --> B["BRNN AI"]:::product
      B --> W["Whisper · GPU"]:::platform
      W --> T["${t('Transcrição', 'Transcript')}"]`
  ),
  'oficina-cloud': integration(
    'A equipe entra no OficinaCloud com a conta Brenon.Cloud. O Authentik confirma a identidade e o OficinaCloud abre as ordens de serviço e o estoque da oficina.',
    'The team signs in to OficinaCloud with a Brenon.Cloud account. Authentik verifies each user and OficinaCloud opens the shop’s work orders and inventory.',
    t => `
      A["${t('Equipe da oficina', 'Shop team')}"] --> I["Authentik"]:::platform
      I -->|SSO| O["OficinaCloud"]:::product
      O --> S["${t('Ordens', 'Work orders')}"]
      O --> E["${t('Estoque', 'Inventory')}"]`
  ),
  'devdojo-mentoring': integration(
    'A mentoria roda no Swarm da Brenon.Cloud. A plataforma acompanha o progresso da turma pelo GitHub e conecta os alunos à comunidade no Discord.',
    'DevDojo Mentoring runs on the Brenon.Cloud Swarm. It tracks cohort progress through GitHub and connects students to the Discord community.',
    t => `
      S["Docker Swarm"]:::platform -->|${t('hospeda', 'hosts')}| M["${t('Mentoria DevDojo', 'DevDojo Mentoring')}"]:::product
      G["GitHub"] -->|${t('código', 'code')}| M
      M --> D["Discord"]`
  ),
  clinicsy: integration(
    'Quando a equipe grava uma evolução clínica, a Clinicsy usa o serviço de transcrição da Brenon.Cloud. O Whisper processa o áudio nas GPUs locais e devolve o texto à Clinicsy.',
    'When the team records a clinical note, Clinicsy uses the Brenon.Cloud transcription service. Whisper processes audio on local GPUs and returns the text to Clinicsy.',
    t => `
      A["${t('Equipe clínica', 'Clinical team')}"] -->|${t('áudio', 'audio')}| C["Clinicsy"]:::product
      C <-->|Speech-to-Text| W["Whisper · GPU"]:::platform
      C --> N["${t('Evolução', 'Note')}"]`
  ),
  vserver: integration(
    'A equipe de operação entra pelo Authentik para acompanhar no VServer as máquinas da Brenon.Cloud que executam modelos locais de IA ou mineração.',
    'Operations staff sign in through Authentik and use VServer to monitor Brenon.Cloud GPU hosts running local AI models or mining workloads.',
    t => `
      A["${t('Operação', 'Operations')}"] --> I["Authentik"]:::platform
      I -->|SSO| V["VServer"]:::product
      V -->|${t('monitora', 'monitors')}| G["${t('Máquinas com GPU', 'GPU hosts')}"]:::platform`
  ),
  profitt: integration(
    'Você abre o Profitt pelo console da Brenon.Cloud. O Authentik confirma sua identidade e o Profitt combina as posições da sua carteira com as cotações diárias.',
    'Open Profitt from the Brenon.Cloud console. Authentik verifies your identity and Profitt combines your holdings with daily quotes.',
    t => `
      I["Authentik"]:::platform -->|SSO| C["Console"]:::platform
      C --> P["Profitt"]:::product
      Q["${t('Cotações', 'Quotes')}"] --> P
      P --> B["${t('Patrimônio', 'Net worth')}"]`
  ),
  hermes: integration(
    'Nos planos Basic e Pro, você cria sua instância no console da Brenon.Cloud. O control plane reserva o disco e inicia o agente que responde no chat e no terminal.',
    'On Basic and Pro, you create your instance in the Brenon.Cloud console. The control plane allocates storage and starts the agent you use in chat and in the terminal.',
    t => `
      C["Console Brenon.Cloud"]:::platform -->|${t('criar instância', 'create instance')}| P["Control plane"]:::platform
      P -->|${t('provisiona', 'provisions')}| H["Hermes"]:::product
      H --- D[("${t('Disco próprio', 'Private disk')}")]
      H <--> T["${t('Chat e terminal', 'Chat and terminal')}"]`
  ),

  // Access, networking and infrastructure
  authentik: integration(
    'O Authentik identifica quem entra na Brenon.Cloud. O console usa essa sessão para consultar o catálogo da conta e os aplicativos integrados aceitam o mesmo login.',
    'Authentik identifies people signing in to Brenon.Cloud. The console uses that session to fetch the account catalog and connected apps accept the same sign-in.',
    t => `
      A["${t('Sua conta', 'Your account')}"] --> I["Authentik"]:::platform
      I -->|OIDC| C["Console"]:::platform
      I -->|SSO| D["Draw"]:::platform
      C -->|${t('catálogo', 'catalog')}| P["Control plane"]:::platform`
  ),
  control: integration(
    'O control plane recebe os eventos de assinatura do Stripe e atualiza os acessos no Authentik. O console da Brenon.Cloud consulta o catálogo para mostrar os serviços disponíveis para a conta.',
    'The control plane receives subscription events from Stripe and updates access in Authentik. The Brenon.Cloud console fetches the catalog to show services available to the account.',
    t => `
      S["Stripe"] -->|webhook| P["Control plane"]:::platform
      P -->|${t('permissões', 'permissions')}| I["Authentik"]:::platform
      P -->|${t('catálogo', 'catalog')}| C["Console"]:::platform`
  ),
  konga: integration(
    'A equipe de APIs configura rotas e plugins no Konga pela API administrativa interna do Kong. As chamadas dos aplicativos passam pelo gateway da Brenon.Cloud e seguem para a API de destino.',
    'The API team uses Konga to configure routes and plugins through Kong’s internal Admin API. App requests pass through the Brenon.Cloud gateway to the target API.',
    t => `
      A["${t('Equipe de APIs', 'API team')}"] --> K["Konga"]:::platform
      K -->|Admin API| G["Kong Gateway"]:::platform
      C["App"] -->|HTTPS| G
      G -->|${t('rota', 'route')}| B["BRNN AI"]:::product`
  ),
  kong: integration(
    'O Kong aplica os limites de requisições e escolhe a API pela rota. Na Brenon.Cloud, o mesmo gateway recebe chamadas para a BRNN AI e para a API S3 do MinIO.',
    'Kong applies request limits and selects an API by route. The same Brenon.Cloud gateway handles requests to BRNN AI and the MinIO S3 API.',
    t => `
      A["App"] -->|HTTPS| K["Kong Gateway"]:::platform
      C["Konga"]:::platform -->|${t('rotas', 'routes')}| K
      K -->|${t('áudio', 'audio')}| B["BRNN AI"]:::product
      K -->|S3| M["MinIO"]:::platform`
  ),
  docker: integration(
    'O Portainer envia as configurações ao gerenciador do Swarm. Ele distribui os contêineres entre os nós da Brenon.Cloud para executar serviços como a API do Octamap e o Draw.',
    'Portainer sends stack definitions to the Swarm manager. It schedules containers across Brenon.Cloud nodes to run services such as the Octamap API and Draw.',
    t => `
      P["Portainer"]:::platform -->|stack| S["Docker Swarm"]:::platform
      S --> N["${t('Nós do cluster', 'Cluster nodes')}"]
      N --> A["Octamap API"]:::product
      N --> D["Draw"]:::platform`
  ),
  portainer: integration(
    'Os administradores da Brenon.Cloud usam o Portainer para publicar e atualizar conjuntos de serviços no Docker Swarm e acompanhar os contêineres em execução.',
    'Brenon.Cloud administrators use Portainer to deploy and update service stacks on Docker Swarm and inspect running containers.',
    t => `
      A["${t('Administradores', 'Administrators')}"] --> P["Portainer"]:::platform
      P -->|stack| S["Docker Swarm"]:::platform
      S --> C["${t('Contêineres', 'Containers')}"]`
  ),
  postgres: integration(
    'A API do Octamap guarda os dados dos postos em um banco PostgreSQL próprio. Para o cache dos serviços, a Brenon.Cloud mantém um cluster Redis no Swarm.',
    'The Octamap API stores station data in its own PostgreSQL database. Brenon.Cloud runs a Redis cluster on Swarm for service caching.',
    t => `
      S["Docker Swarm"]:::platform --> A["Octamap API"]:::product
      A -->|${t('postos', 'stations')}| P[("PostgreSQL")]:::platform
      S --> B["${t('Serviços', 'Services')}"]
      B -->|cache| R[("Redis")]:::platform`
  ),
  'cloudflare-tunnel': integration(
    'A Cloudflare recebe a conexão HTTPS. O túnel leva a requisição ao proxy interno da Brenon.Cloud sem exigir portas de entrada abertas na rede do laboratório.',
    'Cloudflare accepts the HTTPS connection. The tunnel carries the request to the Brenon.Cloud reverse proxy without opening inbound ports on the lab network.',
    t => `
      A["${t('Navegador', 'Browser')}"] -->|HTTPS| E["Cloudflare"]
      E --> T["Cloudflare Tunnel"]:::platform
      T --> P["Proxy manager"]:::platform
      P --> S["${t('Serviço no Swarm', 'Swarm service')}"]`
  ),
  'proxy-manager': integration(
    'O proxy interno lê o endereço que chega pelo Cloudflare Tunnel e encaminha a requisição ao serviço correspondente no cluster da Brenon.Cloud.',
    'The internal proxy reads the hostname of each request from Cloudflare Tunnel and forwards it to the matching service in the Brenon.Cloud cluster.',
    t => `
      T["Cloudflare Tunnel"]:::platform --> P["Proxy manager"]:::platform
      P -->|${t('por endereço', 'by hostname')}| S["${t('Serviço no Swarm', 'Swarm service')}"]`
  ),
  pihole: integration(
    'O Pi-hole atende às consultas DNS da rede interna da Brenon.Cloud. Ele resolve os nomes permitidos e bloqueia domínios de anúncios e rastreadores.',
    'Pi-hole handles DNS queries on the internal Brenon.Cloud network. It resolves allowed names and blocks advertising and tracking domains.',
    t => `
      N["${t('Rede interna', 'Lab network')}"] -->|DNS| P["Pi-hole"]:::platform
      P -->|${t('permitido', 'allowed')}| R["${t('Endereço IP', 'IP address')}"]
      P -->|${t('rastreador', 'tracker')}| B["${t('Bloqueio', 'Blocked')}"]`
  ),

  // Operations and shared services
  'uptime-kuma': integration(
    'O Uptime Kuma roda fora da Brenon.Cloud, na Akash. Ele testa os endereços públicos pela Cloudflare e dispara um aviso quando o estado de um serviço muda.',
    'Uptime Kuma runs outside Brenon.Cloud on Akash. It checks public endpoints through Cloudflare and sends an alert when a service changes state.',
    t => `
      K["${t('Uptime Kuma na Akash', 'Uptime Kuma on Akash')}"]:::platform -->|HTTPS| E["Cloudflare"]
      E --> S["Brenon.Cloud"]:::platform
      K -->|webhook| A["${t('Alerta', 'Alert')}"]`
  ),
  grafana: integration(
    'O Grafana consulta as métricas do Swarm no Prometheus. A equipe da Brenon.Cloud acompanha os painéis e recebe alertas por meio dos fluxos do n8n.',
    'Grafana queries Prometheus for Swarm metrics. The Brenon.Cloud team follows dashboards and receives alerts through n8n workflows.',
    t => `
      S["Docker Swarm"]:::platform --> P["Prometheus"]:::platform
      P -->|${t('métricas', 'metrics')}| G["Grafana"]:::platform
      G --> D["${t('Painéis', 'Dashboards')}"]
      G -->|${t('alertas', 'alerts')}| N["n8n"]:::platform`
  ),
  'swarm-monitoring': integration(
    'Na Brenon.Cloud, o Node Exporter mede o uso de recursos dos nós e o cAdvisor acompanha os contêineres. O Prometheus coleta as métricas que aparecem no Grafana.',
    'On Brenon.Cloud, Node Exporter measures node resource usage and cAdvisor monitors containers. Prometheus collects the metrics displayed in Grafana.',
    t => `
      N["${t('Nós', 'Nodes')}"] --> E["Node Exporter"]:::platform
      C["${t('Contêineres', 'Containers')}"] --> A["cAdvisor"]:::platform
      E --> P["Prometheus"]:::platform
      A --> P
      P --> G["Grafana"]:::platform`
  ),
  n8n: integration(
    'Os alertas do Grafana e os eventos da Evolution API chegam ao n8n por webhooks. Cada fluxo da Brenon.Cloud define a ação seguinte, como avisar a equipe.',
    'Grafana alerts and Evolution API events reach n8n through webhooks. Each Brenon.Cloud workflow defines what happens next, such as notifying the team.',
    t => `
      G["Grafana"]:::platform -->|webhook| N["n8n"]:::platform
      E["Evolution API"]:::platform -->|webhook| N
      N --> A["${t('Aviso à equipe', 'Team notification')}"]`
  ),
  minio: integration(
    'Na Brenon.Cloud, os aplicativos acessam os objetos pela API S3 via Kong. Quem usa o console do MinIO entra pelo Authentik.',
    'Brenon.Cloud apps access objects through the S3 API via Kong. People using the MinIO console sign in through Authentik.',
    t => `
      A["App"] --> K["Kong"]:::platform
      I["Authentik"]:::platform --> C["Console MinIO"]:::platform
      K -->|S3| M[("MinIO")]:::platform
      C --> M`
  ),
  'console-air': integration(
    'Você entra no Console Air com a conta Brenon.Cloud pelo Authentik. A carteira Keplr assina as transações para contratar recursos na rede Akash.',
    'Sign in to Console Air with your Brenon.Cloud account through Authentik. Your Keplr wallet signs transactions to lease resources on Akash.',
    t => `
      I["Authentik"]:::platform -->|SSO| C["Console Air"]:::platform
      W["Keplr"] -->|${t('assinatura', 'signature')}| C
      C --> A["Akash Network"]
      A --> P["${t('Provedor', 'Provider')}"]`
  ),
  analytics: integration(
    'O Umami recebe os eventos das páginas da Brenon.Cloud e os armazena no PostgreSQL. A equipe entra no painel pelo Authentik para consultar as métricas.',
    'Umami receives events from Brenon.Cloud pages and stores them in PostgreSQL. Staff sign in to the dashboard through Authentik to review metrics.',
    t => `
      A["${t('Site', 'Website')}"] -->|${t('eventos', 'events')}| U["Umami"]:::platform
      I["Authentik"]:::platform -->|SSO| U
      U --> P[("PostgreSQL")]:::platform`
  ),
  draw: integration(
    'Com a conta Brenon.Cloud, você abre o Draw pelo console. O Authentik confirma o login e libera o quadro do Excalidraw hospedado no Swarm.',
    'Open Draw from the console with your Brenon.Cloud account. Authentik verifies your sign-in and grants access to the Excalidraw board hosted on Swarm.',
    t => `
      C["Console"]:::platform --> I["Authentik"]:::platform
      I -->|SSO| D["Draw · Excalidraw"]:::platform
      S["Docker Swarm"]:::platform -->|${t('hospeda', 'hosts')}| D`
  ),
  'evolution-api': integration(
    'A Evolution API conecta os produtos da Brenon.Cloud ao WhatsApp. Os eventos das conversas voltam por webhooks para os aplicativos e para os fluxos do n8n.',
    'Evolution API connects Brenon.Cloud products to WhatsApp. Conversation events return to apps and n8n workflows through webhooks.',
    t => `
      A["Apps"]:::product <-->|API| E["Evolution API"]:::platform
      E <--> W["WhatsApp"]
      E -->|webhook| N["n8n"]:::platform`
  ),
  'speech-to-text': integration(
    'A BRNN AI e a Clinicsy enviam áudio ao serviço de transcrição da Brenon.Cloud. O Whisper transforma o áudio em texto nas GPUs do laboratório.',
    'BRNN AI and Clinicsy send audio to the Brenon.Cloud transcription service. Whisper converts the audio to text on the lab’s GPUs.',
    t => `
      A["BRNN AI"]:::product -->|${t('áudio', 'audio')}| W["Whisper · GPU"]:::platform
      C["Clinicsy"]:::product -->|${t('áudio', 'audio')}| W
      W --> T["${t('Texto', 'Text')}"]`
  ),

  // Maps and product operations
  godeye: integration(
    'O globo da Brenon.Cloud combina camadas de dados abertos. Quando você marca um telhado, o SolarMap recebe o contorno para estimar a geração de energia.',
    'The Brenon.Cloud globe combines open data layers. Mark a roof and SolarMap receives its outline to estimate energy generation.',
    t => `
      A["${t('Dados abertos', 'Open data')}"] --> G["God’s Eye View"]:::platform
      G -->|${t('telhado', 'roof')}| S["SolarMap"]:::product
      S --> E["${t('Geração estimada', 'Estimated output')}"]`
  ),
  geocoder: integration(
    'O BR Atlas e o SolarMap consultam o geocodificador da Brenon.Cloud para converter um endereço em coordenadas e mostrar o local no mapa.',
    'BR Atlas and SolarMap query the Brenon.Cloud geocoder to convert an address into coordinates and show the location on the map.',
    t => `
      B["BR Atlas"]:::product -->|${t('endereço', 'address')}| G["Geocoder"]:::platform
      S["SolarMap"]:::product -->|${t('endereço', 'address')}| G
      G --> C["${t('Latitude e longitude', 'Latitude and longitude')}"]`
  ),
  'routing-engine': integration(
    'O Octamap e o BR Atlas enviam os pontos da viagem ao motor de rotas da Brenon.Cloud. O cálculo do trajeto pelas estradas brasileiras ocorre nos nossos servidores.',
    'Octamap and BR Atlas send trip points to the Brenon.Cloud routing engine. Our servers calculate the route across Brazil’s road network.',
    t => `
      O["Octamap"]:::product -->|${t('pontos', 'points')}| R["${t('Motor de rotas', 'Routing engine')}"]:::platform
      B["BR Atlas"]:::product -->|${t('pontos', 'points')}| R
      R --> T["${t('Trajeto no mapa', 'Route on the map')}"]`
  ),
  'tiballz-control': integration(
    'O servidor do Tiballz envia a telemetria das partidas ao painel interno da Brenon.Cloud. A equipe ajusta as filas e a economia do jogo sem precisar publicar uma nova versão.',
    'The Tiballz server sends match telemetry to the internal Brenon.Cloud dashboard. Staff can adjust queues and the game economy without a new release.',
    t => `
      A["${t('Operação', 'Operations')}"] --> C["Tiballz Control"]:::platform
      C -->|${t('ajustes', 'settings')}| S["${t('Servidor Tiballz', 'Tiballz server')}"]:::product
      S -->|${t('telemetria', 'telemetry')}| C`
  ),
  'bratlas-control': integration(
    'A equipe da Brenon.Cloud administra o BR Atlas pelo painel interno. Quem consulta o mapa acessa diretamente o site público.',
    'The Brenon.Cloud team manages BR Atlas through the internal dashboard. Map visitors go directly to the public website.',
    t => `
      A["${t('Equipe', 'Staff')}"] --> C["BR Atlas Control"]:::platform
      C -->|${t('administra', 'manages')}| B["BR Atlas"]:::product
      V["${t('Visitantes', 'Visitors')}"] -->|${t('mapa', 'map')}| B`
  )
}
