// Each flow is defined once. A stage lists the node IDs it owns in the
// full graph and repeats its boundary nodes for standalone reading.
function stage(title, nodes, graph) {
  return { title, nodes, graph: graph.trim() }
}

function architecture(parts) {
  const groups = parts.map(({ title, nodes }, i) =>
    `subgraph group${i}["${title}"]
${nodes.split(' ').join('\n')}
end`
  )
  return [...groups, ...parts.map(part => part.graph)].join('\n')
}

function integration(pt, en, flow) {
  const parts = { pt: flow(pt => pt), en: flow((pt, en) => en) }
  return {
    integrationSummary: { pt, en },
    diagramStages: parts,
    mermaidDiagram: { pt: architecture(parts.pt), en: architecture(parts.en) }
  }
}

export const serviceDiagrams = {
  bratlas: integration(
    'O BR Atlas usa o geocodificador da Brenon.Cloud para localizar endereços. Do mapa, você pode enviar o contorno do telhado ao SolarMap ou abrir a rota no Octamap.',
    'BR Atlas locates addresses with the Brenon.Cloud geocoder. From the map, you can send a roof outline to SolarMap or open a route in Octamap.',
    t => [
      stage(t('Busca no mapa', 'Map search'), 'address geocoder point', `
        address["${t('Endereço', 'Address')}"] --> geocoder["Geocoder"]:::platform
        geocoder -->|${t('coordenadas', 'coordinates')}| point["${t('Ponto', 'Point')}"]`),
      stage(t('Análise do lugar', 'Place analysis'), 'question atlas sources answer', `
        point["${t('Ponto', 'Point')}"] --> atlas["BR Atlas"]:::product
        question["${t('Busca', 'Query')}"] --> atlas
        sources["${t('Dados<br/>abertos', 'Open<br/>data')}"] --> atlas
        atlas --> answer["${t('Resposta com fontes', 'Answer with sources')}"]`),
      stage(t('Do mapa ao projeto', 'From map to project'), 'roof route solar oct', `
        atlas["BR Atlas"]:::product --> roof["${t('Telhado', 'Roof')}"]
        roof --> solar["SolarMap"]:::product
        atlas --> route["${t('Rota', 'Route')}"]
        route --> oct["Octamap"]:::product`)
    ]
  ),
  octamap: integration(
    'A API do Octamap roda no Swarm da Brenon.Cloud. Ela consulta os postos no PostgreSQL e usa o motor de rotas local para encontrar os que ficam no caminho.',
    'The Octamap API runs on the Brenon.Cloud Swarm. It looks up stations in PostgreSQL and uses the local routing engine to find the ones along your trip.',
    t => [
      stage(t('Dados dos postos', 'Station data'), 'anp price pg', `
        anp["${t('Amostras ANP', 'ANP samples')}"] --> pg[("PostgreSQL")]:::platform
        price["${t('Preços', 'Prices')}"] --> pg`),
      stage(t('Ficha do posto', 'Station card'), 'rating card', `
        pg[("PostgreSQL")]:::platform --> card["${t('Ficha do posto', 'Station card')}"]
        rating["${t('Nota Google', 'Google rating')}"] --> card`),
      stage(t('Acesso pelo app e pelo site', 'App and web access'), 'web mobile api', `
        card["${t('Ficha do posto', 'Station card')}"] --> api["Octamap API"]:::product
        api --> web["octamap.app"]
        api --> mobile["iOS · Android"]`),
      stage(t('Postos no caminho', 'Stations on the route'), 'osrm path stops', `
        api["Octamap API"]:::product -->|${t('pontos', 'points')}| osrm["OSRM"]:::platform
        osrm --> path["${t('Trajeto', 'Road route')}"]
        path --> stops["${t('Postos e pedágios', 'Stations and tolls')}"]`)
    ]
  ),
  solarmap: integration(
    'O SolarMap recebe o contorno do telhado desenhado no BR Atlas. Você pode baixar a estimativa em PDF ou salvar o projeto na sua conta Brenon.Cloud.',
    'SolarMap accepts roof outlines drawn in BR Atlas. You can download the estimate as a PDF or save the project to your Brenon.Cloud account.',
    t => [
      stage(t('Localização e área', 'Location and area'), 'geo atlas roof solar', `
        geo["Geocoder"]:::platform -->|${t('local', 'location')}| solar["SolarMap"]:::product
        atlas["BR Atlas"]:::product --> roof["${t('Contorno', 'Roof outline')}"]
        roof --> solar`),
      stage(t('Simulação', 'Simulation'), 'radiation demand design costs', `
        solar["SolarMap"]:::product --> radiation["${t('Irradiação', 'Irradiation')}"]
        radiation --> design["${t('Geração estimada', 'Estimated output')}"]
        demand["${t('Consumo', 'Usage')}"] --> design
        design --> costs["${t('Custo e retorno', 'Cost and payback')}"]`),
      stage(t('Projeto e relatório', 'Project and report'), 'account report', `
        costs["${t('Custo e retorno', 'Cost and payback')}"] --> report["${t('Relatório PDF', 'PDF report')}"]
        costs --> account["${t('Conta', 'Account')}<br/>Brenon.Cloud"]:::platform`)
    ]
  ),
  tiballz: integration(
    'O navegador envia os comandos ao servidor de partidas. Pelo Tiballz Control, a equipe da Brenon.Cloud ajusta as filas e as salas enquanto o jogo está no ar.',
    'The browser sends player actions to the game server. The Brenon.Cloud team uses Tiballz Control to tune queues and rooms while the game is running.',
    t => [
      stage(t('Entrada na arena', 'Joining a match'), 'browser queue bots server', `
        browser["${t('Jogadores', 'Players')}"] --> queue["${t('Fila do modo', 'Mode queue')}"]
        queue --> server["${t('Servidor Tiballz', 'Tiballz server')}"]:::product
        bots["Bots"] --> server`),
      stage(t('Partida em tempo real', 'Live match'), 'control state client', `
        control["Tiballz Control"]:::platform -->|${t('salas', 'rooms')}| server["${t('Servidor Tiballz', 'Tiballz server')}"]:::product
        server --> state["${t('Simulação e golpes', 'Simulation and hits')}"]
        state -->|WebSocket| client["${t('Navegador', 'Browser')}"]`),
      stage(t('Resultados', 'Results'), 'career rank stats', `
        server["${t('Servidor Tiballz', 'Tiballz server')}"]:::product --> career["${t('Carreira', 'Career')}"]
        career --> rank["Ranking"]
        server --> stats["${t('Telemetria', 'Telemetry')}"]`)
    ]
  ),
  'brnn-ai': integration(
    'O Kong encaminha o áudio para a API da BRNN AI. A API valida a chave e envia o arquivo ao Whisper nas GPUs da Brenon.Cloud para transcrição.',
    'Kong routes audio to the BRNN AI API. The API checks the key and sends the file to Whisper on Brenon.Cloud GPUs for transcription.',
    t => [
      stage(t('Acesso à API', 'API access'), 'app edge kong api', `
        app["App"] -->|HTTPS| edge["Cloudflare"]
        edge --> kong["Kong"]:::platform
        kong -->|/brnnai| api["BRNN AI"]:::product`),
      stage(t('Autorização e uso', 'Access and usage'), 'key quota backend', `
        api["BRNN AI"]:::product --> key["${t('Chave de API', 'API key')}"]
        key --> quota["${t('Cota disponível', 'Available quota')}"]
        quota --> backend["${t('Serviços no Swarm', 'Swarm services')}"]:::platform`),
      stage(t('Modelos de áudio', 'Audio models'), 'stt tts text audio', `
        backend["${t('Serviços no Swarm', 'Swarm services')}"]:::platform -->|${t('áudio', 'audio')}| stt["Whisper"]:::platform
        backend -->|${t('texto', 'text')}| tts["Chatterbox"]:::platform
        stt --> text["${t('Transcrição', 'Transcript')}"]
        tts --> audio["${t('Voz', 'Speech')}"]`)
    ]
  ),
  'oficina-cloud': integration(
    'A equipe entra no OficinaCloud com a conta Brenon.Cloud. O Authentik confirma a identidade e o OficinaCloud abre as ordens de serviço e o estoque da oficina.',
    'The team signs in to OficinaCloud with a Brenon.Cloud account. Authentik verifies each user and OficinaCloud opens the shop’s work orders and inventory.',
    t => [
      stage(t('Acesso à oficina', 'Workshop access'), 'user auth office shop', `
        user["${t('Equipe', 'Team')}"] --> auth["Authentik"]:::platform
        auth -->|SSO| office["OficinaCloud"]:::product
        office --> shop["${t('Oficina da conta', 'Account workshop')}"]`),
      stage(t('Ordem de serviço', 'Work order'), 'owner car order parts', `
        shop["${t('Oficina da conta', 'Account workshop')}"] --> owner["${t('Cliente', 'Customer')}"]
        owner --> car["${t('Veículo', 'Vehicle')}"]
        car --> order["${t('Ordem de serviço', 'Work order')}"]
        shop --> parts["${t('Estoque', 'Inventory')}"]`)
    ]
  ),
  'devdojo-mentoring': integration(
    'A mentoria roda no Swarm da Brenon.Cloud. A plataforma acompanha o progresso da turma pelo GitHub e conecta os alunos à comunidade no Discord.',
    'DevDojo Mentoring runs on the Brenon.Cloud Swarm. It tracks cohort progress through GitHub and connects students to the Discord community.',
    t => [
      stage(t('Turmas e desafios', 'Cohorts and challenges'), 'swarm mentoring cohort challenge', `
        swarm["Docker Swarm"]:::platform --> mentoring["${t('Mentoria DevDojo', 'DevDojo Mentoring')}"]:::product
        mentoring --> cohort["${t('Turma', 'Cohort')}"]
        cohort --> challenge["${t('Desafio', 'Challenge')}"]`),
      stage(t('Revisão e comunidade', 'Review and community'), 'github review progress discord', `
        challenge["${t('Desafio', 'Challenge')}"] --> github["GitHub"]
        github --> review["${t('Revisão de código', 'Code review')}"]
        review --> progress["${t('Progresso', 'Progress')}"]
        review --> discord["Discord"]`)
    ]
  ),
  clinicsy: integration(
    'Quando a equipe grava uma evolução clínica, a Clinicsy usa o serviço de transcrição da Brenon.Cloud. O Whisper processa o áudio nas GPUs locais e devolve o texto à Clinicsy.',
    'When the team records a clinical note, Clinicsy uses the Brenon.Cloud transcription service. Whisper processes audio on local GPUs and returns the text to Clinicsy.',
    t => [
      stage(t('Atendimento', 'Appointments'), 'staff clinic schedule whats maps', `
        staff["${t('Equipe clínica', 'Clinic team')}"] --> clinic["Clinicsy"]:::product
        clinic --> schedule["${t('Agenda', 'Schedule')}"]
        schedule --> maps["Google Maps"]
        schedule --> whats["WhatsApp"]`),
      stage(t('Evolução por áudio', 'Voice notes'), 'gpu transcript note', `
        clinic["Clinicsy"]:::product -->|${t('áudio', 'audio')}| gpu["Whisper · GPU"]:::platform
        gpu --> transcript["${t('Transcrição', 'Transcript')}"]
        transcript --> note["${t('Evolução<br/>clínica', 'Clinical note')}"]`),
      stage(t('Dados por clínica', 'Clinic records'), 'sales finance records', `
        clinic["Clinicsy"]:::product --> sales["${t('Vendas', 'Sales')}"]
        sales --> finance["${t('Financeiro', 'Finances')}"]
        finance --> records[("${t('Dados da clínica', 'Clinic data')}")]
        note["${t('Evolução<br/>clínica', 'Clinical note')}"] --> records`)
    ]
  ),
  vserver: integration(
    'A equipe de operação entra pelo Authentik para acompanhar no VServer as máquinas da Brenon.Cloud que executam modelos locais de IA ou mineração.',
    'Operations staff sign in through Authentik and use VServer to monitor Brenon.Cloud GPU hosts running local AI models or mining workloads.',
    t => [
      stage(t('Acesso ao painel', 'Dashboard access'), 'ops auth proxy v', `
        ops["${t('Operação', 'Operations')}"] --> auth["Authentik"]:::platform
        auth --> proxy["oauth2-proxy"]:::platform
        proxy --> v["VServer"]:::product`),
      stage(t('Máquinas e cargas', 'Hosts and workloads'), 'hosts ai mining health', `
        v["VServer"]:::product --> hosts["${t('Máquinas GPU', 'GPU hosts')}"]:::platform
        hosts --> ai["${t('IA local', 'Local AI')}"]
        hosts --> mining["${t('Mineração', 'Mining')}"]
        v -->|${t('métricas', 'metrics')}| health["${t('Saúde', 'Health')}"]`)
    ]
  ),
  profitt: integration(
    'Você abre o Profitt pelo console da Brenon.Cloud. O Authentik confirma sua identidade e o Profitt combina as posições da sua carteira com as cotações diárias.',
    'Open Profitt from the Brenon.Cloud console. Authentik verifies your identity and Profitt combines your holdings with daily quotes.',
    t => [
      stage(t('Conta e carteira', 'Account and portfolio'), 'auth console profitt csv', `
        auth["Authentik"]:::platform -->|SSO| console["Console"]:::platform
        console --> profitt["Profitt"]:::product
        csv["CSV"] --> profitt`),
      stage(t('Posições e cotações', 'Holdings and quotes'), 'positions prices value', `
        profitt["Profitt"]:::product --> positions["${t('Posições', 'Holdings')}"]
        prices["${t('Cotações', 'Quotes')}"] --> value["${t('Patrimônio', 'Net worth')}"]
        positions --> value`),
      stage(t('Análise da carteira', 'Portfolio analysis'), 'balance performance insights', `
        value["${t('Patrimônio', 'Net worth')}"] --> balance["${t('Balanço', 'Balance sheet')}"]
        value --> performance["${t('Retorno', 'Return')}"]
        performance --> insights["${t('Análise IA', 'AI insights')}"]`)
    ]
  ),
  hermes: integration(
    'Nos planos Basic e Pro, você cria sua instância no console da Brenon.Cloud. O control plane reserva o disco e inicia o agente que responde no chat e no terminal.',
    'On Basic and Pro, you create your instance in the Brenon.Cloud console. The control plane allocates storage and starts the agent you use in chat and in the terminal.',
    t => [
      stage(t('Acesso pelo plano', 'Plan access'), 'account stripe control console', `
        account["Authentik"]:::platform -->|SSO| console["Console"]:::platform
        stripe["Stripe"] --> control["Control plane"]:::platform
        control -->|Basic · Pro| console`),
      stage(t('Criação da instância', 'Instance creation'), 'request swarm agent disk', `
        console["Console"]:::platform --> request["${t('Pedido de criação', 'Creation request')}"]
        request --> swarm["Docker Swarm"]:::platform
        swarm --> agent["Hermes"]:::product
        agent --- disk[("${t('Disco próprio', 'Private disk')}")]`),
      stage(t('Uso pelo console', 'Console session'), 'chat cli', `
        agent["Hermes"]:::product <--> chat["Chat"]
        agent <--> cli["Terminal"]`)
    ]
  ),

  // Access, networking and infrastructure
  authentik: integration(
    'O Authentik identifica quem entra na Brenon.Cloud. O console usa essa sessão para consultar o catálogo da conta e os aplicativos integrados aceitam o mesmo login.',
    'Authentik identifies people signing in to Brenon.Cloud. The console uses that session to fetch the account catalog and connected apps accept the same sign-in.',
    t => [
      stage(t('Login na Brenon.Cloud', 'Brenon.Cloud sign-in'), 'user console auth session', `
        user["${t('Conta', 'Account')}"] --> console["Console"]:::platform
        console -->|OIDC + PKCE| auth["Authentik"]:::platform
        auth --> session["${t('Sessão e grupos', 'Session and groups')}"]`),
      stage(t('Permissões da conta', 'Account permissions'), 'control catalog staff', `
        session["${t('Sessão e grupos', 'Session and groups')}"] --> control["Control plane"]:::platform
        control --> catalog["${t('Catálogo<br/>do plano', 'Plan catalog')}"]
        control --> staff["${t('Acesso<br/>interno', 'Staff access')}"]`),
      stage(t('Aplicações da conta', 'Member apps'), 'draw office proxy', `
        catalog["${t('Catálogo<br/>do plano', 'Plan catalog')}"] --> proxy["oauth2-proxy"]:::platform
        proxy --> draw["Draw"]:::platform
        catalog -->|SSO| office["OficinaCloud"]:::product`),
      stage(t('Operação da plataforma', 'Platform operations'), 'grafana n8n portainer', `
        staff["${t('Acesso<br/>interno', 'Staff access')}"] -->|OIDC| grafana["Grafana"]:::platform
        staff -->|proxy| n8n["n8n"]:::platform
        staff -->|${t('administração', 'admin')}| portainer["Portainer"]:::platform`)
    ]
  ),
  control: integration(
    'O control plane recebe os eventos de assinatura do Stripe e atualiza os acessos no Authentik. O console da Brenon.Cloud consulta o catálogo para mostrar os serviços disponíveis para a conta.',
    'The control plane receives subscription events from Stripe and updates access in Authentik. The Brenon.Cloud console fetches the catalog to show services available to the account.',
    t => [
      stage(t('Plano e permissões', 'Plan and access'), 'stripe control auth', `
        stripe["Stripe"] -->|webhook| control["Control plane"]:::platform
        control -->|${t('grupos', 'groups')}| auth["Authentik"]:::platform`),
      stage(t('Catálogo da conta', 'Account catalog'), 'account catalog console', `
        auth["Authentik"]:::platform --> account["${t('Sessão', 'Session')}"]
        account --> console["Console"]:::platform
        control["Control plane"]:::platform --> catalog["${t('Catálogo', 'Catalog')}"]
        catalog --> console`),
      stage(t('Criação do Hermes', 'Creating Hermes'), 'request agent disk', `
        console["Console"]:::platform -->|Basic · Pro| request["${t('Pedido da conta', 'User request')}"]
        request --> agent["Hermes"]:::product
        agent --- disk[("${t('Disco próprio', 'Private disk')}")]`)
    ]
  ),
  konga: integration(
    'A equipe de APIs configura rotas e plugins no Konga pela API administrativa interna do Kong. As chamadas dos aplicativos passam pelo gateway da Brenon.Cloud e seguem para a API de destino.',
    'The API team uses Konga to configure routes and plugins through Kong’s internal Admin API. App requests pass through the Brenon.Cloud gateway to the target API.',
    t => [
      stage(t('Configuração interna', 'Internal configuration'), 'team konga routes plugins', `
        team["${t('Equipe de APIs', 'API team')}"] --> konga["Konga"]:::platform
        konga --> routes["${t('Rotas', 'Routes')}"]
        konga --> plugins["Plugins"]`),
      stage(t('Aplicação das regras', 'Applying rules'), 'config gateway', `
        routes["${t('Rotas', 'Routes')}"] --> config["${t('Configuração', 'Configuration')}"]
        plugins["Plugins"] --> config
        config -->|Admin API| gateway["Kong Gateway"]:::platform`),
      stage(t('Chamadas dos aplicativos', 'App requests'), 'app brnn minio', `
        app["App"] -->|HTTPS| gateway["Kong Gateway"]:::platform
        gateway -->|/brnnai| brnn["BRNN AI"]:::product
        gateway -->|S3| minio["MinIO"]:::platform`)
    ]
  ),
  kong: integration(
    'O Kong aplica os limites de requisições e escolhe a API pela rota. Na Brenon.Cloud, o mesmo gateway recebe chamadas para a BRNN AI e para a API S3 do MinIO.',
    'Kong applies request limits and selects an API by route. The same Brenon.Cloud gateway handles requests to BRNN AI and the MinIO S3 API.',
    t => [
      stage(t('Configuração de rotas', 'Route configuration'), 'team konga rules admin', `
        team["${t('Equipe de APIs', 'API team')}"] --> konga["Konga"]:::platform
        konga --> admin["Kong Admin API"]:::platform
        admin --> rules["${t('Rotas e plugins', 'Routes and plugins')}"]`),
      stage(t('Tráfego do gateway', 'Gateway traffic'), 'app cf gateway', `
        app["${t('Aplicativo', 'Application')}"] -->|HTTPS| cf["Cloudflare"]
        cf --> gateway["Kong Gateway"]:::platform
        rules["${t('Rotas e plugins', 'Routes and plugins')}"] --> gateway`),
      stage(t('API de áudio', 'Audio API'), 'limit brnn whisper tts', `
        gateway["Kong Gateway"]:::platform -->|/brnnai| limit["${t('Limite de chamadas e CORS', 'Rate limit and CORS')}"]
        limit --> brnn["BRNN AI · ${t('chave de API', 'API key')}"]:::product
        brnn --> whisper["Whisper"]:::platform
        brnn --> tts["Chatterbox"]:::platform`),
      stage(t('Objetos e mapas', 'Objects and maps'), 's3 minio atlas', `
        gateway["Kong Gateway"]:::platform -->|S3| s3["${t('API de objetos', 'Object API')}"]
        s3 --> minio[("MinIO")]:::platform
        gateway -->|bratlas.com.br| atlas["BR Atlas"]:::product`)
    ]
  ),
  docker: integration(
    'O Portainer envia as configurações ao gerenciador do Swarm. Ele distribui os contêineres entre os nós da Brenon.Cloud para executar serviços como a API do Octamap e o Draw.',
    'Portainer sends stack definitions to the Swarm manager. It schedules containers across Brenon.Cloud nodes to run services such as the Octamap API and Draw.',
    t => [
      stage(t('Da alteração à imagem', 'From commit to image'), 'dev ci build registry', `
        dev["Git push"] --> ci["GitHub Actions"]
        ci --> build["Docker build"]:::platform
        build -->|${t('versão', 'tag')}| registry["GHCR"]`),
      stage(t('Publicação da stack', 'Stack deployment'), 'compose portainer manager', `
        registry["GHCR"] -->|${t('imagem', 'image')}| portainer["Portainer"]:::platform
        compose["Compose"] --> portainer
        portainer -->|stack| manager["Server 1 · manager<br/>4 CPU · ${t('16,7', '16.7')} GB"]:::platform`),
      stage(t('Distribuição de tarefas', 'Task scheduling'), 'w2 w3 replica', `
        manager["Server 1 · manager<br/>4 CPU · ${t('16,7', '16.7')} GB"]:::platform --> w2["Server 2<br/>12 CPU<br/>${t('67,4', '67.4')} GB"]:::platform
        manager --> w3["Server 3<br/>2 CPU<br/>${t('8,1', '8.1')} GB"]:::platform
        w2 --> replica["${t('Réplicas', 'Replicas')}"]
        w3 --> replica`),
      stage(t('Serviços e tráfego', 'Services and traffic'), 'oct draw entry', `
        replica["${t('Réplicas', 'Replicas')}"] --> oct["Octamap API"]:::product
        replica --> draw["Draw"]:::platform
        entry["Cloudflare Tunnel"]:::platform --> oct
        entry --> draw`),
      stage(t('Saúde e métricas', 'Health and metrics'), 'probe restart metrics grafana', `
        replica["${t('Réplicas', 'Replicas')}"] --> probe["Health check"]
        probe -->|${t('falha', 'failure')}| restart["${t('Nova tarefa', 'New task')}"]
        replica --> metrics["Prometheus"]:::platform
        metrics --> grafana["Grafana"]:::platform`)
    ]
  ),
  portainer: integration(
    'Na Brenon.Cloud, o Portainer envia a configuração da stack ao gerenciador do Swarm. Os dois workers executam as tarefas. O Kong encaminha as chamadas dos aplicativos e o Grafana mostra o consumo das réplicas.',
    'At Brenon.Cloud, Portainer sends the stack definition to the Swarm manager. Two workers run the tasks. Kong routes application traffic and Grafana shows resource use across replicas.',
    t => [
      stage(t('Publicação e acesso', 'Deployment and access'), 'admin auth ui stack ci registry', `
        admin["${t('Equipe', 'Staff')}"] --> auth["Authentik"]:::platform
        auth -->|SSO| ui["Portainer"]:::platform
        ci["GitHub Actions"] --> registry["GHCR"]
        registry -->|${t('imagem', 'image')}| stack["Stack Compose"]
        ui -->|${t('versão', 'version')}| stack`),
      stage('Docker Swarm', 'manager w2 w3 tasks', `
        stack["Stack Compose"] -->|deploy| manager["Server 1 · manager"]:::platform
        manager --> w2["Server 2<br/>worker"]:::platform
        manager --> w3["Server 3<br/>worker"]:::platform
        w2 --> tasks["${t('Réplicas dos serviços', 'Service replicas')}"]
        w3 --> tasks`),
      stage(t('Aplicações e dados', 'Applications and data'), 'web api db cache', `
        tasks["${t('Réplicas dos serviços', 'Service replicas')}"] --> web["${t('Apps web', 'Web apps')}"]:::product
        tasks --> api["APIs"]:::product
        api -->|SQL| db[("PostgreSQL")]:::platform
        api --> cache[("Redis")]:::platform`),
      stage(t('Tráfego público', 'Public traffic'), 'edge kong', `
        edge["Cloudflare Tunnel"]:::platform --> kong["Kong Gateway"]:::platform
        kong -->|HTTP| web["${t('Apps web', 'Web apps')}"]:::product
        kong -->|REST| api["APIs"]:::product`),
      stage(t('Métricas do cluster', 'Cluster metrics'), 'collector prometheus grafana', `
        web["${t('Apps web', 'Web apps')}"]:::product --> collector["cAdvisor"]:::platform
        api["APIs"]:::product --> collector
        collector --> prometheus["Prometheus"]:::platform
        prometheus -->|${t('métricas', 'metrics')}| grafana["Grafana"]:::platform`)
    ]
  ),
  postgres: integration(
    'Na Brenon.Cloud, Octamap e Umami têm bancos PostgreSQL separados para preços e visitas. No mesmo Swarm, os serviços que usam cache consultam o Redis antes de refazer um cálculo.',
    'Octamap and Umami use separate PostgreSQL databases on Brenon.Cloud for prices and page views. On the same Swarm, services using Redis check the cache before repeating a calculation.',
    t => [
      stage(t('Dados persistentes', 'Persistent data'), 'swarm oct pg stations', `
        swarm["Docker Swarm"]:::platform --> oct["Octamap API"]:::product
        oct -->|SQL| pg[("PostgreSQL")]:::platform
        pg --> stations["${t('Postos e preços', 'Stations and prices')}"]`),
      stage(t('Dados de uso', 'Usage data'), 'umami analytics events', `
        swarm["Docker Swarm"]:::platform --> umami["Umami"]:::platform
        umami --> analytics[("PostgreSQL<br/>Analytics")]:::platform
        analytics --> events["${t('Visitas por página', 'Views per page')}"]`),
      stage(t('Cache no Swarm', 'Swarm cache'), 'services redis hit miss', `
        swarm["Docker Swarm"]:::platform --> services["${t('Serviços', 'Services')}"]
        services -->|cache| redis[("Redis")]:::platform
        redis -->|${t('válido', 'hit')}| hit["${t('Reutilizar', 'Reuse')}"]
        redis -->|${t('ausente', 'miss')}| miss["${t('Recalcular', 'Recompute')}"]`)
    ]
  ),
  'cloudflare-tunnel': integration(
    'A Cloudflare recebe a conexão HTTPS. O túnel leva a requisição ao proxy interno da Brenon.Cloud sem exigir portas de entrada abertas na rede do laboratório.',
    'Cloudflare accepts the HTTPS connection. The tunnel carries the request to the Brenon.Cloud reverse proxy without opening inbound ports on the lab network.',
    t => [
      stage(t('Conexão com a borda', 'Edge connection'), 'browser edge connector', `
        browser["${t('Navegador', 'Browser')}"] -->|HTTPS| edge["Cloudflare"]
        connector["cloudflared"]:::platform -->|${t('conexão de saída', 'outbound connection')}| edge`),
      stage(t('Caminho da requisição', 'Request path'), 'tunnel proxy service', `
        edge["Cloudflare"] --> tunnel["Cloudflare Tunnel"]:::platform
        tunnel --> proxy["Proxy manager"]:::platform
        proxy -->|hostname| service["${t('Serviço no Swarm', 'Swarm service')}"]:::platform`)
    ]
  ),
  'proxy-manager': integration(
    'O proxy interno lê o endereço que chega pelo Cloudflare Tunnel e encaminha a requisição ao serviço correspondente no cluster da Brenon.Cloud.',
    'The internal proxy reads the hostname of each request from Cloudflare Tunnel and forwards it to the matching service in the Brenon.Cloud cluster.',
    t => [
      stage(t('Entrada no cluster', 'Cluster entry'), 'edge tunnel proxy', `
        edge["Cloudflare"] --> tunnel["Cloudflare Tunnel"]:::platform
        tunnel --> proxy["Proxy manager"]:::platform`),
      stage(t('Escolha do destino', 'Destination selection'), 'host service upstream', `
        proxy["Proxy manager"]:::platform --> host["${t('Nome do host', 'Hostname')}"]
        host -->|${t('regra', 'rule')}| upstream["${t('Destino interno', 'Upstream')}"]
        upstream --> service["${t('Serviço no Swarm', 'Swarm service')}"]:::platform`)
    ]
  ),
  pihole: integration(
    'O Pi-hole atende às consultas DNS da rede interna da Brenon.Cloud. Ele resolve os nomes permitidos e bloqueia domínios de anúncios e rastreadores.',
    'Pi-hole handles DNS queries on the internal Brenon.Cloud network. It resolves allowed names and blocks advertising and tracking domains.',
    t => [
      stage(t('Consulta de nome', 'Name lookup'), 'client dns filter', `
        client["${t('Dispositivo do laboratório', 'Lab device')}"] -->|DNS| dns["Pi-hole"]:::platform
        dns --> filter{"${t('Domínio bloqueado?', 'Blocked domain?')}"}`),
      stage(t('Resposta DNS', 'DNS response'), 'blocked resolve address', `
        filter{"${t('Domínio bloqueado?', 'Blocked domain?')}"} -->|${t('sim', 'yes')}| blocked["${t('Bloqueio', 'Blocked')}"]
        filter -->|${t('não', 'no')}| resolve["${t('Resolução', 'Resolver')}"]
        resolve --> address["${t('Endereço IP', 'IP address')}"]`)
    ]
  ),

  // Operations and shared services
  'uptime-kuma': integration(
    'O Uptime Kuma roda fora da Brenon.Cloud, na Akash. Ele testa os endereços públicos pela Cloudflare e dispara um aviso quando o estado de um serviço muda.',
    'Uptime Kuma runs outside Brenon.Cloud on Akash. It checks public endpoints through Cloudflare and sends an alert when a service changes state.',
    t => [
      stage(t('Monitor fora de casa', 'External monitoring'), 'ci kuma cf tunnel', `
        ci["${t('Máquina de CI', 'CI host')}"] -->|${t('sinal a cada 30 s', '30 s heartbeat')}| kuma["Uptime Kuma · Akash"]:::platform
        kuma -->|HTTPS| cf["Cloudflare"]
        cf --> tunnel["${t('Túnel da Brenon.Cloud', 'Brenon.Cloud tunnel')}"]:::platform`),
      stage(t('Testes de ponta a ponta', 'End-to-end checks'), 'atlas oct route login', `
        tunnel["${t('Túnel da Brenon.Cloud', 'Brenon.Cloud tunnel')}"]:::platform --> atlas["BR Atlas"]:::product
        tunnel --> oct["Octamap"]:::product
        atlas -->|${t('rota de teste', 'test route')}| route["Octamap<br/>OSRM"]:::platform
        oct --> login["${t('Teste de<br/>login', 'Sign-in<br/>check')}"]`),
      stage(t('Verificação da resposta', 'Response checks'), 'result check', `
        route["Octamap<br/>OSRM"]:::platform -->|${t('distância e tempo', 'distance and time')}| check["${t('Validação', 'Validation')}"]
        login["${t('Teste de<br/>login', 'Sign-in<br/>check')}"] -->|HTTP| check
        check --> result["${t('Estado do serviço', 'Service status')}"]`),
      stage(t('Status e avisos', 'Status and alerts'), 'page hook notify', `
        result["${t('Estado do serviço', 'Service status')}"] --> page["${t('Status público', 'Public status')}"]
        result -->|${t('mudança', 'change')}| hook["Webhook"]
        hook --> notify["${t('Pessoa ou agente', 'Person or agent')}"]`)
    ]
  ),
  grafana: integration(
    'O Grafana consulta as métricas do Swarm no Prometheus. A equipe da Brenon.Cloud acompanha os painéis e recebe alertas por meio dos fluxos do n8n.',
    'Grafana queries Prometheus for Swarm metrics. The Brenon.Cloud team follows dashboards and receives alerts through n8n workflows.',
    t => [
      stage(t('Infraestrutura', 'Infrastructure'), 'nodes containers exporter advisor', `
        nodes["${t('Nós do Swarm', 'Swarm nodes')}"] --> exporter["Node Exporter"]:::platform
        containers["${t('Contêineres', 'Containers')}"] --> advisor["cAdvisor"]:::platform`),
      stage(t('Coleta de métricas', 'Metric collection'), 'prometheus grafana', `
        exporter["Node Exporter"]:::platform -->|CPU · RAM| prometheus[("Prometheus")]:::platform
        advisor["cAdvisor"]:::platform -->|${t('por serviço', 'by service')}| prometheus
        prometheus --> grafana["Grafana"]:::platform`),
      stage(t('Painéis da operação', 'Operations dashboards'), 'ci db runner disk', `
        grafana["Grafana"]:::platform --> ci["${t('Painel de CI', 'CI panel')}"]
        ci --> runner["${t('Execuções<br/>e falhas', 'Jobs and<br/>failures')}"]
        grafana --> db["${t('Banco<br/>de dados', 'Database')}"]
        db --> disk["${t('Latência de<br/>escrita', 'Write<br/>latency')}"]`),
      stage(t('Alertas e acesso', 'Alerts and access'), 'auth rules n8n team', `
        auth["Authentik"]:::platform -->|SSO| grafana["Grafana"]:::platform
        grafana --> rules["${t('Regras de alerta', 'Alert rules')}"]
        rules -->|webhook| n8n["n8n"]:::platform
        n8n --> team["${t('Equipe', 'Team')}"]`)
    ]
  ),
  'swarm-monitoring': integration(
    'Na Brenon.Cloud, o Node Exporter mede o uso de recursos dos nós e o cAdvisor acompanha os contêineres. O Prometheus coleta as métricas que aparecem no Grafana.',
    'On Brenon.Cloud, Node Exporter measures node resource usage and cAdvisor monitors containers. Prometheus collects the metrics displayed in Grafana.',
    t => [
      stage(t('Métricas do host', 'Host metrics'), 'nodes exporter host', `
        nodes["${t('Nós do Swarm', 'Swarm nodes')}"] --> exporter["Node Exporter"]:::platform
        exporter --> host["CPU · RAM<br/>${t('Disco', 'Disk')}"]`),
      stage(t('Métricas do serviço', 'Service metrics'), 'containers cadvisor usage', `
        containers["${t('Contêineres', 'Containers')}"] --> cadvisor["cAdvisor"]:::platform
        cadvisor --> usage["${t('Consumo<br/>por réplica', 'Usage per<br/>replica')}"]`),
      stage(t('Histórico e análise', 'History and analysis'), 'prometheus grafana', `
        host["CPU · RAM<br/>${t('Disco', 'Disk')}"] --> prometheus[("Prometheus")]:::platform
        usage["${t('Consumo<br/>por réplica', 'Usage per<br/>replica')}"] --> prometheus
        prometheus --> grafana["Grafana"]:::platform`)
    ]
  ),
  n8n: integration(
    'Os alertas do Grafana e os eventos da Evolution API chegam ao n8n por webhooks. Cada fluxo da Brenon.Cloud define a ação seguinte, como avisar a equipe.',
    'Grafana alerts and Evolution API events reach n8n through webhooks. Each Brenon.Cloud workflow defines what happens next, such as notifying the team.',
    t => [
      stage(t('Eventos recebidos', 'Incoming events'), 'grafana evolution hook', `
        grafana["Grafana"]:::platform -->|${t('alerta', 'alert')}| hook["Webhooks"]
        evolution["Evolution API"]:::platform -->|WhatsApp| hook`),
      stage(t('Fluxos e horários', 'Workflows and schedules'), 'cron n8n filter', `
        cron["${t('Agendamento', 'Schedule')}"] --> n8n["n8n"]:::platform
        hook["Webhooks"] --> n8n
        n8n --> filter{"${t('Qual evento?', 'Which event?')}"}`),
      stage(t('Ações do fluxo', 'Workflow actions'), 'alert notify payload api', `
        filter{"${t('Qual evento?', 'Which event?')}"} --> alert["${t('Alerta', 'Alert')}"]
        alert --> notify["${t('Aviso à equipe', 'Notify staff')}"]
        filter --> payload["${t('Mensagem', 'Message')}"]
        payload --> api["${t('API do produto', 'Product API')}"]:::product`),
      stage(t('Edição interna', 'Internal editor'), 'team auth proxy', `
        team["${t('Equipe', 'Staff')}"] --> auth["Authentik"]:::platform
        auth --> proxy["oauth2-proxy"]:::platform
        proxy -->|${'editor'}| n8n["n8n"]:::platform`)
    ]
  ),
  minio: integration(
    'Na Brenon.Cloud, os aplicativos acessam os objetos pela API S3 via Kong. Quem usa o console do MinIO entra pelo Authentik.',
    'Brenon.Cloud apps access objects through the S3 API via Kong. People using the MinIO console sign in through Authentik.',
    t => [
      stage(t('Acesso pelo navegador', 'Browser access'), 'account auth proxy console', `
        account["${t('Conta Brenon.Cloud', 'Brenon.Cloud account')}"] --> auth["Authentik"]:::platform
        auth --> proxy["oauth2-proxy"]:::platform
        proxy --> console["Console MinIO"]:::platform`),
      stage(t('Acesso por API', 'API access'), 'app client kong api', `
        app["${t('Aplicação', 'Application')}"]:::product --> client["${t('Cliente S3', 'S3 client')}"]
        client -->|${t('requisição assinada', 'signed request')}| kong["Kong"]:::platform
        kong --> api["API S3"]:::platform`),
      stage(t('Armazenamento de objetos', 'Object storage'), 'minio bucket key', `
        api["API S3"]:::platform --> minio[("MinIO")]:::platform
        console["Console MinIO"]:::platform --> minio
        minio --> bucket["Bucket"]
        bucket --> key["${t('Chave do objeto', 'Object key')}"]`),
      stage(t('Operações sobre arquivos', 'File operations'), 'put get upload download', `
        key["${t('Chave do objeto', 'Object key')}"] --> put["PUT"]
        key --> get["GET"]
        put --> upload["${t('Gravar arquivo', 'Write file')}"]
        get --> download["${t('Ler arquivo', 'Read file')}"]`)
    ]
  ),
  'console-air': integration(
    'Você entra no Console Air com a conta Brenon.Cloud pelo Authentik. A carteira Keplr assina as transações para contratar recursos na rede Akash.',
    'Sign in to Console Air with your Brenon.Cloud account through Authentik. Your Keplr wallet signs transactions to lease resources on Akash.',
    t => [
      stage(t('Conta e carteira', 'Account and wallet'), 'auth air wallet', `
        auth["Authentik"]:::platform -->|SSO| air["Console Air"]:::platform
        wallet["Keplr"] -->|${t('assinatura', 'signature')}| air`),
      stage(t('Pedido de recursos', 'Resource request'), 'sdl network bids', `
        air["Console Air"]:::platform --> sdl["SDL · CPU, RAM, ${t('disco', 'disk')}"]
        sdl --> network["Akash Network"]
        network --> bids["${t('Ofertas dos<br/>provedores', 'Provider bids')}"]`),
      stage(t('Contrato na Akash', 'Akash lease'), 'fund escrow lease', `
        air["Console Air"]:::platform --> fund["AKT → ACT"]
        fund --> escrow["Escrow"]
        escrow --> lease["${t('Contrato', 'Lease')}"]
        bids["${t('Ofertas dos<br/>provedores', 'Provider bids')}"] -->|${t('escolha', 'selection')}| lease`),
      stage(t('Execução remota', 'Remote execution'), 'provider container logs shell', `
        lease["${t('Contrato', 'Lease')}"] --> provider["${t('Provedor', 'Provider')}"]
        provider --> container["${t('Contêiner', 'Container')}"]
        container --> logs["Logs"]
        container --> shell["Terminal"]`)
    ]
  ),
  analytics: integration(
    'O Umami recebe os eventos das páginas da Brenon.Cloud e os armazena no PostgreSQL. A equipe entra no painel pelo Authentik para consultar as métricas.',
    'Umami receives events from Brenon.Cloud pages and stores them in PostgreSQL. Staff sign in to the dashboard through Authentik to review metrics.',
    t => [
      stage(t('Navegação pública', 'Public pages'), 'visitor page path', `
        visitor["${t('Visitante', 'Visitor')}"] --> page["${t('Página da Brenon.Cloud', 'Brenon.Cloud page')}"]
        page --> path["${t('Caminho sem parâmetros', 'Path without parameters')}"]`),
      stage(t('Medição própria', 'Self-hosted analytics'), 'endpoint umami pg', `
        path["${t('Caminho sem parâmetros', 'Path without parameters')}"] --> endpoint["analytics.brenon.cloud"]:::platform
        endpoint --> umami["Umami"]:::platform
        umami --> pg[("PostgreSQL")]:::platform`),
      stage(t('Painel interno', 'Staff dashboard'), 'staff auth panel', `
        staff["${t('Equipe', 'Staff')}"] --> auth["Authentik"]:::platform
        auth -->|SSO| panel["${t('Painel de visitas', 'Traffic dashboard')}"]
        umami["Umami"]:::platform --> panel`)
    ]
  ),
  draw: integration(
    'Com a conta Brenon.Cloud, você abre o Draw pelo console. O Authentik confirma o login e libera o quadro do Excalidraw hospedado no Swarm.',
    'Open Draw from the console with your Brenon.Cloud account. Authentik verifies your sign-in and grants access to the Excalidraw board hosted on Swarm.',
    t => [
      stage(t('Sessão da conta', 'Account session'), 'browser console auth', `
        browser["${t('Navegador', 'Browser')}"] --> console["Console Brenon.Cloud"]:::platform
        console -->|SSO| auth["Authentik"]:::platform`),
      stage(t('Quadro no Swarm', 'Board on Swarm'), 'host swarm excalidraw', `
        auth["Authentik"]:::platform --> host["Draw<br/>Brenon.Cloud"]:::platform
        host --> excalidraw["Excalidraw"]:::platform
        swarm["Docker Swarm"]:::platform -->|${t('hospeda', 'hosts')}| excalidraw`),
      stage(t('Desenho e exportação', 'Drawing and export'), 'board png svgfile', `
        excalidraw["Excalidraw"]:::platform --> board["${t('Formas, setas e texto', 'Shapes, arrows and text')}"]
        board --> png["PNG"]
        board --> svgfile["SVG"]`)
    ]
  ),
  'evolution-api': integration(
    'A Evolution API conecta os produtos da Brenon.Cloud ao WhatsApp. Os eventos das conversas voltam por webhooks para os aplicativos e para os fluxos do n8n.',
    'Evolution API connects Brenon.Cloud products to WhatsApp. Conversation events return to apps and n8n workflows through webhooks.',
    t => [
      stage(t('Envio pelo produto', 'Outbound message'), 'app session api wa', `
        app["${t('Produto', 'Product')}"]:::product --> session["${t('Sessão do produto', 'Product session')}"]
        session --> api["Evolution API"]:::platform
        api --> wa["WhatsApp"]`),
      stage(t('Retorno da conversa', 'Conversation events'), 'event hook n8n product', `
        wa["WhatsApp"] --> event["${t('Evento recebido', 'Incoming event')}"]
        event --> hook["Webhook · Evolution API"]:::platform
        hook --> n8n["n8n"]:::platform
        hook --> product["${t('Aplicativo', 'App')}"]:::product`)
    ]
  ),
  'speech-to-text': integration(
    'A BRNN AI e a Clinicsy enviam áudio ao serviço de transcrição da Brenon.Cloud. O Whisper transforma o áudio em texto nas GPUs do laboratório.',
    'BRNN AI and Clinicsy send audio to the Brenon.Cloud transcription service. Whisper converts the audio to text on the lab’s GPUs.',
    t => [
      stage(t('Origem do áudio', 'Audio sources'), 'app brnn clinic audio', `
        app["App"] -->|API| brnn["BRNN AI"]:::product
        brnn --> audio["${t('Áudio', 'Audio')}"]
        clinic["Clinicsy"]:::product --> audio`),
      stage(t('Processamento local', 'Local processing'), 'gpu whisper text', `
        audio["${t('Áudio', 'Audio')}"] --> gpu["${t('GPU local', 'Local GPU')}"]:::platform
        gpu --> whisper["Whisper"]:::platform
        whisper --> text["${t('Transcrição', 'Transcript')}"]`),
      stage(t('Uso do texto', 'Using the text'), 'result notes', `
        text["${t('Transcrição', 'Transcript')}"] --> result["${t('Resposta<br/>da API', 'API response')}"]
        text --> notes["${t('Evolução<br/>clínica', 'Clinical note')}"]`)
    ]
  ),

  // Maps and product operations
  godeye: integration(
    'O globo da Brenon.Cloud combina camadas de dados abertos. Quando você marca um telhado, o SolarMap recebe o contorno para estimar a geração de energia.',
    'The Brenon.Cloud globe combines open data layers. Mark a roof and SolarMap receives its outline to estimate energy generation.',
    t => [
      stage(t('Dados abertos', 'Open data'), 'traffic climate globe', `
        traffic["${t('Voos e navios', 'Air and sea')}"] --> globe["God’s Eye View"]:::platform
        climate["${t('Clima e fogo', 'Weather and fire')}"] --> globe`),
      stage(t('Do globo ao telhado', 'From globe to roof'), 'area roof solar estimate', `
        globe["God’s Eye View"]:::platform --> area["${t('Imagem do imóvel', 'Property view')}"]
        area --> roof["${t('Contorno do telhado', 'Roof outline')}"]
        roof --> solar["SolarMap"]:::product
        solar --> estimate["${t('Geração estimada', 'Estimated output')}"]`)
    ]
  ),
  geocoder: integration(
    'O BR Atlas e o SolarMap consultam o geocodificador da Brenon.Cloud para converter um endereço em coordenadas e mostrar o local no mapa.',
    'BR Atlas and SolarMap query the Brenon.Cloud geocoder to convert an address into coordinates and show the location on the map.',
    t => [
      stage(t('Busca por endereço', 'Address search'), 'address geo result', `
        address["${t('Rua e cidade', 'Street and city')}"] --> geo["Geocoder"]:::platform
        geo --> result["${t('Latitude e longitude', 'Latitude and longitude')}"]`),
      stage(t('Uso das coordenadas', 'Using the coordinates'), 'atlas solar layers roof', `
        result["${t('Latitude e longitude', 'Latitude and longitude')}"] --> atlas["BR Atlas"]:::product
        result --> solar["SolarMap"]:::product
        atlas --> layers["${t('Camadas', 'Layers')}"]
        solar --> roof["${t('Telhado', 'Roof')}"]`)
    ]
  ),
  'routing-engine': integration(
    'O BR Atlas envia as coordenadas da viagem à API do Octamap. O OSRM calcula a rota nos servidores da Brenon.Cloud, e os dois produtos usam o traçado para localizar postos pelo caminho.',
    'BR Atlas sends waypoints to the Octamap API. OSRM calculates a route on Brenon.Cloud servers and both products use that path to find stations along the way.',
    t => [
      stage(t('Pontos da viagem', 'Trip points'), 'atlas oct api', `
        atlas["BR Atlas"]:::product -->|${t('coordenadas', 'coordinates')}| api["Octamap API"]:::product
        oct["Octamap"]:::product --> api`),
      stage(t('Cálculo rodoviário', 'Road routing'), 'osm engine route time', `
        api["Octamap API"]:::product --> engine["OSRM"]:::platform
        osm["OpenStreetMap"] --> engine
        engine --> route["${t('Traçado', 'Road path')}"]
        engine --> time["${t('Distância e tempo', 'Distance and time')}"]`),
      stage(t('Ao longo da rota', 'Along the route'), 'corridor stations tolls', `
        route["${t('Traçado', 'Road path')}"] --> corridor["${t('Trecho da viagem', 'Trip corridor')}"]
        corridor --> stations["${t('Postos', 'Stations')}"]
        corridor --> tolls["${t('Pedágios', 'Tolls')}"]`)
    ]
  ),
  'tiballz-control': integration(
    'O servidor do Tiballz envia a telemetria das partidas ao painel interno da Brenon.Cloud. A equipe ajusta as filas e a economia do jogo sem precisar publicar uma nova versão.',
    'The Tiballz server sends match telemetry to the internal Brenon.Cloud dashboard. Staff can adjust queues and the game economy without a new release.',
    t => [
      stage(t('Operação do jogo', 'Game operations'), 'ops control queue economy', `
        ops["${t('Equipe', 'Staff')}"] --> control["Tiballz Control"]:::platform
        control --> queue["${t('Filas e salas', 'Queues and rooms')}"]
        control --> economy["${t('Economia', 'Economy')}"]`),
      stage(t('Servidor de partidas', 'Game server'), 'server matches metrics', `
        queue["${t('Filas e salas', 'Queues and rooms')}"] --> server["${t('Servidor Tiballz', 'Tiballz server')}"]:::product
        economy["${t('Economia', 'Economy')}"] --> server
        server --> matches["${t('Partidas', 'Matches')}"]
        matches --> metrics["${t('Telemetria', 'Telemetry')}"]
        metrics --> control["Tiballz Control"]:::platform`)
    ]
  ),
  'bratlas-control': integration(
    'O BR Atlas envia ao painel interno da Brenon.Cloud os totais diários de uso do mapa. A equipe ajusta os limites de análise, e o Atlas aplica a nova configuração.',
    'BR Atlas sends daily map usage totals to the internal Brenon.Cloud dashboard. Staff set analysis limits there and Atlas applies the updated settings.',
    t => [
      stage(t('Uso do mapa', 'Map activity'), 'visitor atlas maps reports', `
        visitor["${t('Visitantes', 'Visitors')}"] --> atlas["BR Atlas"]:::product
        atlas --> maps["${t('Consultas', 'Lookups')}"]
        atlas --> reports["${t('Análises', 'Reports')}"]`),
      stage(t('Painel interno', 'Internal dashboard'), 'totals control staff', `
        maps["${t('Consultas', 'Lookups')}"] --> totals["${t('Totais diários', 'Daily totals')}"]
        reports["${t('Análises', 'Reports')}"] --> totals
        totals --> control["BR Atlas Control"]:::platform
        staff["${t('Equipe', 'Staff')}"] --> control`),
      stage(t('Limites de uso', 'Usage limits'), 'limits settings', `
        control["BR Atlas Control"]:::platform --> limits["${t('Limites de análise', 'Analysis limits')}"]
        limits --> settings["${t('Configuração do Atlas', 'Atlas settings')}"]`)
    ]
  )
}
