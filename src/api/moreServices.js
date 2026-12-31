/**
 * The rest of the house: every service in the control plane registry and the
 * support services of the lab that the long entries in servicesApi.js do not
 * cover. Cards use a short summary, detail pages use the introduction and examples.
 */

const svc = ({ id, category = 'platform', name, title = name, color, icon, cardDescription, description, features, useCases, demoUrl, hostname }) => ({
  id,
  category,
  title,
  shortName: name,
  cardDescription,
  description,
  icon,
  color,
  learnMoreUrl: `/service?service=${id}`,
  hostname,
  features,
  useCases,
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
    title: {
      en: 'Control plane — services and account permissions',
      pt: 'Control plane — serviços e permissões da conta'
    },
    cardDescription: {
      en: 'What changes after a subscription? The control plane updates the account catalog and enables Hermes creation.',
      pt: 'O que muda no console depois de uma assinatura? O control plane atualiza o catálogo da conta e libera a criação do Hermes.'
    },
    description: {
      en: 'Two people can open the same console and see different services. The control plane matches catalog rules with each account’s permissions. Someone on Basic or Pro, for instance, can request a dedicated Hermes instance.',
      pt: 'Duas pessoas abrem o mesmo console e encontram serviços diferentes. O control plane cruza as regras do catálogo com as permissões de cada conta. Quem tem Basic ou Pro, por exemplo, pode pedir uma instância própria do Hermes.'
    },
    features: [
      { en: 'Service catalog with access rules', pt: 'Catálogo de serviços com regras de acesso' },
      { en: 'Access updates from Stripe events', pt: 'Atualização de permissões a partir dos eventos do Stripe' },
      { en: 'On-demand Hermes instance creation', pt: 'Criação de uma instância do Hermes a pedido da conta' }
    ],
    useCases: [
      {
        title: { en: 'Adding a service to the console', pt: 'Um serviço novo no console' },
        description: {
          en: 'The team registers the application, its address and its audience. The console reads the updated catalog without a new release.',
          pt: 'A equipe cadastra o aplicativo, o endereço e quem pode acessá-lo. O console lê o catálogo atualizado sem precisar de uma nova versão.'
        }
      },
      {
        title: { en: 'From subscription to first chat', pt: 'Da assinatura ao primeiro chat' },
        description: {
          en: 'A confirmed payment unlocks the option to create Hermes. When the user requests it, the control plane prepares the instance and its storage.',
          pt: 'O pagamento confirmado libera a opção de criar o Hermes. Quando a pessoa faz o pedido, o control plane prepara a instância e o disco do plano.'
        }
      }
    ]
  }),
  svc({
    id: 'godeye',
    name: same('God’s Eye View'),
    color: 'cyan',
    icon: 'map',
    hostname: 'godeye.brenon.cloud',
    title: {
      en: 'God’s Eye View — open data on a 3D globe',
      pt: 'God’s Eye View — dados abertos em um globo 3D'
    },
    cardDescription: {
      en: 'From aircraft movements to a single roof, the globe combines geographic data and sends a selected area to SolarMap.',
      pt: 'Do movimento dos aviões ao contorno de um telhado, o globo reúne dados geográficos e envia a área escolhida ao SolarMap.'
    },
    description: {
      en: 'What is happening over a city right now? The team combines aircraft, ship and satellite positions with weather and fire data on one globe. You can move from a regional view to the property under study.',
      pt: 'O que está acontecendo sobre uma cidade agora? No globo, a equipe combina as posições de aeronaves, navios e satélites com informações de clima e focos de calor. A escala vai da região inteira ao imóvel que se quer analisar.'
    },
    features: [
      { en: 'Air and maritime traffic layers', pt: 'Camadas de tráfego aéreo e marítimo' },
      { en: 'Imagery, weather, satellites and fire hotspots', pt: 'Imagens, clima, satélites e focos de calor' },
      { en: 'Roof selection for a solar estimate', pt: 'Seleção de telhado para simulação solar' }
    ],
    useCases: [
      {
        title: { en: 'Explore a port city', pt: 'Observar uma cidade portuária' },
        description: {
          en: 'Overlay vessel positions and weather to see how ships are distributed near the coast.',
          pt: 'Sobreponha as posições dos navios às condições do tempo para ver a distribuição das embarcações perto da costa.'
        }
      },
      {
        title: { en: 'Hand a property to SolarMap', pt: 'Levar um imóvel ao SolarMap' },
        description: {
          en: 'After outlining the roof, the team can reuse that shape in SolarMap and enter the property’s energy consumption.',
          pt: 'Depois de marcar a cobertura, a equipe pode continuar a simulação com o mesmo contorno no SolarMap e informar o consumo do imóvel.'
        }
      }
    ]
  }),
  svc({
    id: 'konga',
    name: same('Konga'),
    color: 'green',
    icon: 'settings',
    hostname: 'konga.brenon.cloud',
    title: {
      en: 'Konga — configuring Kong routes',
      pt: 'Konga — configuração das rotas do Kong'
    },
    cardDescription: {
      en: 'When an app calls /brnnai, which service receives the request? In Konga, the team checks the destination and the rules Kong applies.',
      pt: 'Quando um aplicativo chama /brnnai, qual serviço recebe o pedido? No Konga, a equipe confere o destino e as regras que o Kong aplica.'
    },
    description: {
      en: 'An audio route connects a public address to the API that receives a recording. In Konga, the API team can follow that connection, inspect the plugins and investigate why a request stopped before reaching BRNN AI.',
      pt: 'Uma rota de áudio liga um endereço público à API que recebe a gravação. No Konga, a equipe de APIs consegue seguir essa ligação, ver quais plugins se aplicam e investigar por que uma chamada parou antes de chegar à BRNN AI.'
    },
    features: [
      { en: 'Mapping from host and path to upstream service', pt: 'Relação entre domínio, caminho e serviço de destino' },
      { en: 'Traffic control plugins on routes or services', pt: 'Plugins de controle de tráfego por rota ou serviço' },
      { en: 'Gateway consumer and credential management', pt: 'Cadastro de consumidores e credenciais do gateway' }
    ],
    useCases: [
      {
        title: { en: 'A route changed destination', pt: 'Uma rota mudou de destino' },
        description: {
          en: 'If an API moves to another service, the team can check the new destination in Kong while keeping the public address that apps already use.',
          pt: 'Se a API passa a rodar em outro serviço, a equipe pode conferir o destino configurado no Kong mantendo o endereço que os aplicativos já usam.'
        }
      },
      {
        title: { en: 'An app received HTTP 429', pt: 'O aplicativo recebeu HTTP 429' },
        description: {
          en: 'The team checks the route limit in Konga against the BRNN AI quota. The gateway counts requests while the audio API measures minutes of use.',
          pt: 'A equipe verifica o limite da rota no Konga e compara com a cota da BRNN AI. O gateway conta chamadas, enquanto a API de áudio mede minutos de uso.'
        }
      }
    ]
  }),
  svc({
    id: 'tiballz-control',
    name: same('Tiballz Control'),
    color: 'purple',
    icon: 'game',
    hostname: 'control-tiballz.brenon.cloud',
    title: {
      en: 'Tiballz Control — live match operations',
      pt: 'Tiballz Control — a operação das partidas'
    },
    cardDescription: {
      en: 'The team monitors Tiballz rooms, compares queues by game mode and tunes the economy while the game is live.',
      pt: 'A equipe acompanha as salas do Tiballz, compara as filas de cada modo e ajusta a economia do jogo enquanto ele está no ar.'
    },
    description: {
      en: 'Did the player who pressed Play join a match or are they still waiting? The dashboard brings queues and live rooms together so staff can see what happened before tuning matchmaking.',
      pt: 'Quem clicou em Jogar entrou em uma partida ou continua esperando? O painel reúne as filas e as salas em andamento. A equipe consegue acompanhar o que aconteceu antes de ajustar a formação das próximas partidas.'
    },
    features: [
      { en: 'Solo, duo and squad queues', pt: 'Filas dos modos solo, dupla e esquadrão' },
      { en: 'Room status and match telemetry', pt: 'Estado das salas e telemetria das partidas' },
      { en: 'Live game economy settings', pt: 'Ajustes de economia durante a operação' }
    ],
    useCases: [
      {
        title: { en: 'One game mode is slow to start', pt: 'Espera em um modo de jogo' },
        description: {
          en: 'Comparing duo and solo queues helps staff distinguish a delay in one mode from a general matchmaking issue.',
          pt: 'Ao comparar a fila de duplas com a de solo, a equipe distingue uma demora de um modo específico de uma queda geral na formação de partidas.'
        }
      },
      {
        title: { en: 'Tuning between matches', pt: 'Ajuste entre partidas' },
        description: {
          en: 'The team can change an economy parameter in the dashboard and follow subsequent matches without shipping a new game build.',
          pt: 'A equipe pode alterar um parâmetro da economia no painel e acompanhar as partidas seguintes sem publicar outra versão do jogo.'
        }
      }
    ]
  }),
  svc({
    id: 'bratlas-control',
    name: same('BR Atlas Control'),
    color: 'emerald',
    icon: 'map',
    title: {
      en: 'BR Atlas Control — map and analysis activity',
      pt: 'BR Atlas Control — uso do mapa e das análises'
    },
    cardDescription: {
      en: 'How many map lookups led to analysis requests? Staff track daily totals and manage BR Atlas usage limits.',
      pt: 'Quantas consultas ao mapa viraram análises? A equipe acompanha os totais diários e ajusta os limites de uso do BR Atlas.'
    },
    description: {
      en: 'On a busy day, the team needs to distinguish map browsing from requests for analysis. BR Atlas Control receives counts of lookups, comparisons and reports so staff can track demand without opening anyone’s report.',
      pt: 'Em um dia de muito movimento, a equipe precisa distinguir quem explorou o mapa de quem pediu uma análise. O BR Atlas Control recebe contagens de consultas, comparações e relatórios. Dá para acompanhar a demanda sem abrir o relatório de uma pessoa.'
    },
    features: [
      { en: 'Daily lookup and analysis totals', pt: 'Totais diários de consultas e análises' },
      { en: 'Account activity over the last 7 and 30 days', pt: 'Atividade de contas nos últimos 7 e 30 dias' },
      { en: 'Analysis limits and feature availability', pt: 'Limites de análise e disponibilidade de recursos' }
    ],
    useCases: [
      {
        title: { en: 'More visits or more reports?', pt: 'Mais visitas ou mais relatórios?' },
        description: {
          en: 'Daily totals let staff compare growth in map lookups against reports generated and credits used.',
          pt: 'Os totais por dia permitem comparar o aumento nas consultas ao mapa com a quantidade de relatórios gerados e os créditos usados.'
        }
      },
      {
        title: { en: 'Track AI usage', pt: 'Acompanhar o uso de IA' },
        description: {
          en: 'Staff review the current limits and availability of deeper analyses before adjusting the daily budget.',
          pt: 'A equipe consulta os limites em vigor e a disponibilidade das análises aprofundadas antes de ajustar o orçamento diário.'
        }
      }
    ]
  }),
  svc({
    id: 'evolution-api',
    name: same('Evolution API'),
    color: 'green',
    icon: 'workflow',
    title: {
      en: 'Evolution API — WhatsApp for our products',
      pt: 'Evolution API — mensagens de WhatsApp nos produtos'
    },
    cardDescription: {
      en: 'A product sends a WhatsApp message and gets the reply through a webhook. Evolution API manages the session and delivers events.',
      pt: 'Um produto envia uma mensagem pelo WhatsApp e recebe a resposta por webhook. A Evolution API cuida da sessão e entrega os eventos.'
    },
    description: {
      en: 'Sending a reminder is only the first part of a conversation. When someone replies, the app needs to know a message arrived. Evolution API maintains the WhatsApp connection and notifies the system handling that conversation.',
      pt: 'Enviar um lembrete é só a primeira parte da conversa. Quando a pessoa responde, o aplicativo precisa saber que chegou uma mensagem. A Evolution API mantém a conexão com o WhatsApp e avisa o sistema que acompanha aquela conversa.'
    },
    features: [
      { en: 'WhatsApp sessions associated with individual products', pt: 'Sessões de WhatsApp associadas aos produtos' },
      { en: 'Message delivery through an API', pt: 'Envio de mensagens por API' },
      { en: 'Event delivery to applications and n8n', pt: 'Eventos enviados aos aplicativos e ao n8n' }
    ],
    useCases: [
      {
        title: { en: 'Appointment reminder', pt: 'Lembrete de horário' },
        description: {
          en: 'A scheduling app can send a reminder through the session used by that product’s support team.',
          pt: 'Um aplicativo de agenda pode enviar um lembrete pela sessão que representa o atendimento daquele produto.'
        }
      },
      {
        title: { en: 'Incoming reply', pt: 'Resposta recebida' },
        description: {
          en: 'A webhook notifies the app or starts an n8n workflow. The product decides whether the reply confirms the appointment or needs a person to review it.',
          pt: 'O webhook avisa o aplicativo ou inicia um fluxo no n8n. O produto decide se a resposta confirma o horário ou precisa de uma pessoa.'
        }
      }
    ]
  }),
  svc({
    id: 'speech-to-text',
    name: same('Speech-to-Text'),
    color: 'purple',
    icon: 'bolt',
    title: {
      en: 'Speech-to-Text — transcription with Whisper',
      pt: 'Speech-to-Text — áudio em texto com Whisper'
    },
    cardDescription: {
      en: 'BRNN AI and Clinicsy use Brenon.Cloud GPUs to turn recordings into text with Whisper.',
      pt: 'A BRNN AI e a Clinicsy usam as GPUs da Brenon.Cloud para transformar gravações em texto com o Whisper.'
    },
    description: {
      en: 'An API upload and a dictated note in Clinicsy share one step. Whisper recognizes speech on our GPUs and returns a transcript. Each product decides how to present that text for review or use in the app.',
      pt: 'Uma gravação enviada por API e uma anotação ditada na Clinicsy têm um passo em comum. O Whisper reconhece a fala nas nossas GPUs e devolve a transcrição. Cada produto escolhe como apresentar o texto para revisão ou uso no aplicativo.'
    },
    features: [
      { en: 'Brazilian Portuguese speech recognition', pt: 'Reconhecimento de fala em português brasileiro' },
      { en: 'Audio processing on lab GPUs', pt: 'Processamento de áudio nas GPUs do laboratório' },
      { en: 'Integration with the audio API and clinical notes', pt: 'Integração com a API de áudio e com o registro clínico' }
    ],
    useCases: [
      {
        title: { en: 'Test a voice clip', pt: 'Testar um trecho de voz' },
        description: {
          en: 'Developers can send a clip through the BRNN AI sandbox and compare the transcript with the recording before integrating the service.',
          pt: 'No ambiente de testes da BRNN AI, o desenvolvedor pode enviar um trecho e comparar a transcrição com a gravação original antes de integrar o serviço.'
        }
      },
      {
        title: { en: 'Review a dictated note', pt: 'Revisar uma anotação ditada' },
        description: {
          en: 'In Clinicsy, the transcript provides a starting point for the note. The practitioner can check names and terms before finishing the record.',
          pt: 'Na Clinicsy, o texto da gravação serve de base para a evolução. O profissional pode conferir nomes e termos antes de concluir o registro.'
        }
      }
    ]
  }),
  svc({
    id: 'postgres',
    name: { en: 'Postgres and Redis', pt: 'Postgres e Redis' },
    color: 'blue',
    icon: 'cloudstorage',
    title: {
      en: 'Postgres and Redis — persistent data and caching',
      pt: 'Postgres e Redis — dados persistentes e cache'
    },
    cardDescription: {
      en: 'PostgreSQL stores Octamap fuel prices. Services use Redis to reuse query results while their cached copies are valid.',
      pt: 'O PostgreSQL guarda os preços dos postos do Octamap. No Redis, os serviços reaproveitam resultados de consultas enquanto o cache é válido.'
    },
    description: {
      en: 'What needs to survive an API update? In Octamap, a station’s price observations belong to its history in PostgreSQL. A service can temporarily keep the result of a repeatable query in Redis.',
      pt: 'O que precisa sobreviver a uma atualização da API? No Octamap, a coleta de preços de um posto faz parte do histórico e fica no PostgreSQL. Já o resultado de uma consulta que o serviço consegue repetir pode ficar temporariamente no Redis.'
    },
    features: [
      { en: 'Separate PostgreSQL databases for individual products', pt: 'Bancos PostgreSQL separados por produto' },
      { en: 'Historical records that survive API updates', pt: 'Registros históricos que permanecem quando a API é atualizada' },
      { en: 'In-memory caching on the Swarm Redis cluster', pt: 'Cache em memória no cluster Redis do Swarm' }
    ],
    useCases: [
      {
        title: { en: 'Yesterday’s price still matters', pt: 'O preço de ontem ainda importa' },
        description: {
          en: 'To detect a price change, Octamap compares the latest observation to the previous one. The history lets the app show when a price was recorded.',
          pt: 'Para saber se o preço mudou, o Octamap precisa comparar a última coleta com a anterior. O histórico permite mostrar quando o valor foi observado.'
        }
      },
      {
        title: { en: 'Two identical queries', pt: 'Duas consultas iguais' },
        description: {
          en: 'If a second query finds a valid result in Redis, the service can return it immediately. When the copy expires, it goes back to the source and recomputes the result.',
          pt: 'Se uma segunda consulta encontra um resultado válido no Redis, o serviço pode devolvê-lo de imediato. Quando a cópia expira, o serviço volta à origem e refaz o cálculo.'
        }
      }
    ]
  }),
  svc({
    id: 'cloudflare-tunnel',
    name: same('Cloudflare Tunnel'),
    color: 'orange',
    icon: 'cube',
    title: {
      en: 'Cloudflare Tunnel — from the internet to the lab',
      pt: 'Cloudflare Tunnel — da internet ao laboratório'
    },
    cardDescription: {
      en: 'The lab opens an outbound connection to Cloudflare. Requests to the apps hosted at home travel through that connection.',
      pt: 'O laboratório abre uma conexão de saída com a Cloudflare. Por ela chegam as requisições aos aplicativos hospedados em casa.'
    },
    description: {
      en: 'How does a public website reach a computer at home? A process called cloudflared maintains a connection from the lab to Cloudflare. When you open a configured address, the request travels back along that path.',
      pt: 'Como um site público chega a um computador em casa? Um processo chamado cloudflared mantém uma conexão do laboratório até a Cloudflare. Quando você abre um dos endereços configurados, a requisição usa esse caminho para entrar na rede.'
    },
    features: [
      { en: 'Connection initiated inside the lab network', pt: 'Conexão iniciada de dentro da rede do laboratório' },
      { en: 'HTTPS on the public address', pt: 'HTTPS no endereço público' },
      { en: 'Forwarding by domain name', pt: 'Encaminhamento por nome de domínio' }
    ],
    useCases: [
      {
        title: { en: 'Publish a service address', pt: 'Publicar o endereço de um serviço' },
        description: {
          en: 'The team maps the domain to an internal destination. Visitors keep using the same address even when the app moves to another machine.',
          pt: 'A equipe associa o domínio ao destino interno. Assim, quem abre o site usa um endereço estável mesmo quando a aplicação muda de máquina.'
        }
      },
      {
        title: { en: 'A healthy container and a failed request', pt: 'O contêiner está saudável e o site falha' },
        description: {
          en: 'If a local check passes but Uptime Kuma reports an external failure, staff check the path from the Cloudflare edge through the tunnel to the service.',
          pt: 'Se o teste local passa e o Uptime Kuma acusa falha externa, a equipe verifica o caminho entre a borda da Cloudflare, o túnel e o serviço.'
        }
      }
    ]
  }),
  svc({
    id: 'proxy-manager',
    name: same('Proxy manager'),
    color: 'gray',
    icon: 'cube',
    title: {
      en: 'Proxy manager — routing inside the network',
      pt: 'Proxy manager — destinos da rede interna'
    },
    cardDescription: {
      en: 'Two sites can share a tunnel. The proxy reads the requested hostname and forwards each call to the right service on Swarm.',
      pt: 'Dois sites podem chegar pelo mesmo túnel. O proxy lê o domínio solicitado para entregar cada chamada ao serviço certo no Swarm.'
    },
    description: {
      en: 'The browser knows a public name. Inside the lab, each service has its own address and port. The reverse proxy maps one to the other so the team can move an app without changing visitors’ links.',
      pt: 'O navegador conhece um nome público. Dentro do laboratório, o serviço tem seu próprio endereço e porta. O proxy reverso liga esses dois endereços para que a equipe possa mover a aplicação sem alterar os links usados por quem visita o site.'
    },
    features: [
      { en: 'Destination selection by hostname', pt: 'Seleção do destino pelo nome do host' },
      { en: 'Mapping domains to internal addresses and ports', pt: 'Mapeamento de domínios para endereços e portas internos' },
      { en: 'HTTP forwarding to the selected service', pt: 'Encaminhamento de pedidos HTTP ao serviço de destino' }
    ],
    useCases: [
      {
        title: { en: 'Move a website', pt: 'Mudar o destino de um site' },
        description: {
          en: 'When an app changes its internal port, the team updates the proxy destination. Visitors’ bookmarks keep pointing to the same domain.',
          pt: 'Ao trocar a porta interna de uma aplicação, a equipe atualiza o destino no proxy. Os favoritos dos visitantes continuam apontando para o domínio de sempre.'
        }
      },
      {
        title: { en: 'Only one domain fails', pt: 'Um domínio falha sozinho' },
        description: {
          en: 'If other sites on the same tunnel still respond, the team can focus on that domain’s rule and the application handling its requests.',
          pt: 'Se outros sites do mesmo túnel continuam respondendo, a equipe pode concentrar a investigação na regra daquele domínio e na aplicação que atende o pedido.'
        }
      }
    ]
  }),
  svc({
    id: 'swarm-monitoring',
    name: same('Swarm monitoring'),
    color: 'red',
    icon: 'chart',
    title: {
      en: 'Swarm monitoring — resource use by host and container',
      pt: 'Swarm monitoring — uso de recursos por nó e contêiner'
    },
    cardDescription: {
      en: 'When a server starts using more memory, the collectors show how much each container contributed to the increase.',
      pt: 'Quando a memória de um servidor começa a subir, os coletores mostram quanto cada contêiner contribuiu para o aumento.'
    },
    description: {
      en: 'One host may run an API, a database and several background tasks. We measure resource use at two levels to answer two questions. How much room is left on the server? Which container changed its behavior?',
      pt: 'A mesma máquina pode executar uma API, um banco e várias tarefas em segundo plano. A equipe mede os recursos em duas escalas para responder a duas perguntas. Quanto ainda cabe no servidor? Qual contêiner mudou de comportamento?'
    },
    features: [
      { en: 'CPU, memory and disk metrics per host from Node Exporter', pt: 'CPU, memória e disco de cada nó pelo Node Exporter' },
      { en: 'Container resource usage from cAdvisor', pt: 'Uso de recursos por contêiner com cAdvisor' },
      { en: 'Prometheus time series for Grafana dashboards', pt: 'Séries históricas no Prometheus para consulta no Grafana' }
    ],
    useCases: [
      {
        title: { en: 'Investigate a CPU spike', pt: 'Investigar um pico de CPU' },
        description: {
          en: 'The team starts with the host chart and compares the containers running at that minute to identify the workload that coincided with the spike.',
          pt: 'A equipe parte do gráfico do nó e compara as curvas dos contêineres ativos naquele minuto. Assim consegue localizar a carga que coincidiu com o pico.'
        }
      },
      {
        title: { en: 'Compare releases', pt: 'Comparar duas versões' },
        description: {
          en: 'The release time in Portainer provides a reference for comparing replica memory before and after the change.',
          pt: 'O horário de uma atualização no Portainer serve de referência para comparar a memória das réplicas antes e depois da mudança.'
        }
      }
    ]
  }),
  svc({
    id: 'geocoder',
    name: same('Geocoder'),
    color: 'emerald',
    icon: 'map',
    title: {
      en: 'Geocoder — from street address to map coordinates',
      pt: 'Geocoder — do endereço ao ponto no mapa'
    },
    cardDescription: {
      en: 'Enter a street and city. The geocoder finds the coordinates BR Atlas and SolarMap use to position the map.',
      pt: 'Digite uma rua e uma cidade. O Geocoder encontra as coordenadas que o BR Atlas e o SolarMap usam para posicionar o mapa.'
    },
    description: {
      en: 'Dozens of towns can have a street with the same name. Including the city helps find the right place. The search returns coordinates so you can check the location before exploring the area or drawing a roof.',
      pt: 'Uma rua pode ter o mesmo nome em dezenas de cidades. Informar o município ajuda a encontrar o lugar certo. A busca devolve coordenadas para que você confira a posição antes de analisar o entorno ou desenhar um telhado.'
    },
    features: [
      { en: 'Text search for a place or street address', pt: 'Busca textual por lugar ou endereço' },
      { en: 'Conversion to latitude and longitude', pt: 'Conversão para latitude e longitude' },
      { en: 'Shared location service for Brenon.Cloud maps', pt: 'Serviço compartilhado pelos mapas da Brenon.Cloud' }
    ],
    useCases: [
      {
        title: { en: 'Explore a neighborhood in BR Atlas', pt: 'Explorar um bairro no BR Atlas' },
        description: {
          en: 'With a point on the map, you can explore the layers available for that location and check each source.',
          pt: 'Com o ponto no mapa, você pode consultar as camadas disponíveis para aquele lugar e verificar a fonte de cada informação.'
        }
      },
      {
        title: { en: 'Find a roof in SolarMap', pt: 'Encontrar a cobertura no SolarMap' },
        description: {
          en: 'Search brings the property into view. You check the position and draw the roof outline for the simulation.',
          pt: 'A busca aproxima a imagem do imóvel. Você confere a posição e desenha o contorno da cobertura que vai entrar na simulação.'
        }
      }
    ]
  }),
  svc({
    id: 'routing-engine',
    name: { en: 'Routing engine', pt: 'Motor de rotas' },
    color: 'orange',
    icon: 'map',
    title: {
      en: 'Routing engine — trips on Brazilian roads',
      pt: 'Motor de rotas — trajetos pelas estradas do Brasil'
    },
    cardDescription: {
      en: 'Which stations are on the way from Blumenau to São Paulo? The routing engine calculates the path Octamap and BR Atlas use for the search.',
      pt: 'Na viagem de Blumenau a São Paulo, quais postos ficam no caminho? O motor calcula o traçado que o Octamap e o BR Atlas usam na busca.'
    },
    description: {
      en: 'A station can sit a few meters from a highway yet require a long detour. To start the search, OSRM uses the OpenStreetMap road network to return the driving path, distance and estimated time behind the wheel.',
      pt: 'Um posto pode estar a poucos metros da rodovia e exigir uma volta de vários quilômetros. Para começar a busca, o motor OSRM usa a malha viária do OpenStreetMap e devolve o traçado pelas estradas, a distância e o tempo estimado ao volante.'
    },
    features: [
      { en: 'Local routing with OSRM and OpenStreetMap data', pt: 'Cálculo local com OSRM e dados do OpenStreetMap' },
      { en: 'Waypoints in the order chosen for the trip', pt: 'Pontos de passagem na ordem escolhida para a viagem' },
      { en: 'Route geometry, distance and estimated driving time', pt: 'Traçado do percurso, distância e duração estimada' }
    ],
    useCases: [
      {
        title: { en: 'Find premium fuel', pt: 'Encontrar gasolina premium' },
        description: {
          en: 'Octamap combines the route with station locations and the selected fuel to reveal long stretches between fuel stops.',
          pt: 'O Octamap cruza o traçado com os postos e o combustível selecionado. Assim fica mais fácil identificar trechos longos entre duas opções de abastecimento.'
        }
      },
      {
        title: { en: 'Compare two stops', pt: 'Comparar duas paradas' },
        description: {
          en: 'In BR Atlas, change a waypoint and recalculate. The difference in distance and time shows the effect of the detour, excluding time spent at the stop.',
          pt: 'No BR Atlas, mude um ponto de passagem e recalcule a rota. A diferença de distância e tempo mostra o efeito do desvio, sem incluir a duração da parada.'
        }
      }
    ]
  }),
  svc({
    id: 'pihole',
    name: same('Pi-hole'),
    color: 'red',
    icon: 'checkmark',
    title: {
      en: 'Pi-hole — DNS inside the lab',
      pt: 'Pi-hole — a consulta DNS dentro do laboratório'
    },
    cardDescription: {
      en: 'Before opening a connection, devices query Pi-hole. It resolves local names and filters advertising and tracking domains.',
      pt: 'Antes de abrir uma conexão, os dispositivos consultam o Pi-hole. Ele resolve nomes da rede e filtra domínios de anúncios e rastreadores.'
    },
    description: {
      en: 'A browser loading a page may also request images, fonts and scripts from several domains. On devices using the lab’s DNS, Pi-hole checks each requested name against its filtering lists.',
      pt: 'Quando um navegador abre uma página, também pode pedir imagens, fontes e scripts de vários domínios. Nos dispositivos que usam o DNS do laboratório, o Pi-hole avalia cada nome consultado e bloqueia os que constam nas listas de filtragem.'
    },
    features: [
      { en: 'Name resolution on the internal network', pt: 'Resolução de nomes na rede interna' },
      { en: 'Domain filtering before a connection', pt: 'Filtragem por domínio antes da conexão' },
      { en: 'Shared rules for devices using this DNS service', pt: 'Regras compartilhadas pelos dispositivos que usam esse DNS' }
    ],
    useCases: [
      {
        title: { en: 'Find a local service', pt: 'Encontrar um serviço interno' },
        description: {
          en: 'A device looks up the name of a lab machine and receives the IP address it needs to connect.',
          pt: 'Um dispositivo consulta o nome de uma máquina do laboratório e recebe o endereço IP necessário para abrir a conexão.'
        }
      },
      {
        title: { en: 'One page, many domains', pt: 'Uma página, vários domínios' },
        description: {
          en: 'The main site can resolve while a tracker is blocked. The decision applies to the entire domain, even when it serves several files.',
          pt: 'A consulta ao site principal pode ser permitida e a de um rastreador bloqueada. A decisão vale para o domínio inteiro, mesmo quando ele serve vários arquivos.'
        }
      }
    ]
  })
]
