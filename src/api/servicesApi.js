import { serviceDiagrams } from './serviceDiagrams.js'
import { moreServices } from './moreServices.js'

/**
 * Services API Client
 * Handles all HTTP requests related to services
 * Following the Repository pattern for data access
 */

export class ServicesApiClient {
  /**
   * Fetch all services
   * @returns {Promise<Service[]>} List of all services
   */
  async getServices() {
    // Using mock data - replace with API call when backend is ready
    return this._getMockServices()
  }

  /**
   * Fetch a single service by ID
   * @param {string} id - Service ID
   * @returns {Promise<Service|null>} Service object or null if not found
   */
  async getServiceById(id) {
    // Using mock data - replace with API call when backend is ready
    const services = this._getMockServices()
    return services.find(s => s.id === id) || null
  }

  /**
   * Mock data service (temporary until API is ready)
   * @private
   * @returns {Service[]} Mock services data
   */
  _getMockServices() {
    return [
      {
        id: 'authentik',
        category: 'platform',
        title: {
          en: 'Authentik — one account across apps',
          pt: 'Authentik — uma conta para vários aplicativos'
        },
        shortName: {
          en: 'Authentik',
          pt: 'Authentik'
        },
        cardDescription: {
          en: 'Sign in to the console and open Draw or OficinaCloud with the same account. Each app checks what you have permission to do.',
          pt: 'Você entra no console e abre o Draw ou o OficinaCloud com a mesma conta. Cada aplicativo verifica as permissões de quem chegou.'
        },
        description: {
          en: 'Once you sign in to Brenon.Cloud, you can open Draw without creating another password. Opening Grafana with that same account requires staff access. Authentik verifies your identity and supplies the information apps use to decide what to allow.',
          pt: 'Quem já entrou na Brenon.Cloud pode abrir o Draw sem criar outra senha. Ao tentar abrir o Grafana, a mesma pessoa precisa ter acesso de equipe. O Authentik confirma a identidade e informa aos aplicativos quais permissões considerar.'
        },
        icon: 'ShieldCheckIcon',
        color: 'blue',
        learnMoreUrl: '/service?service=authentik',
        image: 'https://avatars.githubusercontent.com/u/82976448?v=4',
        features: [
          { en: 'Single sign-on over OpenID Connect', pt: 'Login único pelo protocolo OpenID Connect' },
          { en: 'Access policies for each app and account group', pt: 'Permissões por aplicativo e grupo de contas' },
          { en: 'Direct integration with Grafana and proxy access for Draw and n8n', pt: 'Integração direta com Grafana e por proxy com Draw e n8n' }
        ],
        useCases: [
          {
            title: { en: 'From console to whiteboard', pt: 'Do console para o quadro' },
            description: {
              en: 'When you open Draw, its proxy checks the Authentik session before loading Excalidraw. A Free account is enough to start drawing.',
              pt: 'Ao abrir o Draw, o proxy consulta a sessão do Authentik antes de carregar o Excalidraw. Uma conta Free já permite desenhar.'
            }
          },
          {
            title: { en: 'From the blog to your account', pt: 'Do blog para a área da conta' },
            description: {
              en: 'Anyone can read this site and check service status. The sign-in prompt appears when you open the console or a restricted app.',
              pt: 'Uma pessoa pode ler este site e consultar o status sem entrar. O pedido de login aparece quando ela abre o console ou um aplicativo restrito.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Kong Gateway', 
            description: {
              en: 'Authentication enforcement at API level',
              pt: 'Aplicação de autenticação no nível da API'
            }
          },
          { 
            name: 'Grafana', 
            description: {
              en: 'SSO login for dashboard access',
              pt: 'Login SSO para acesso aos dashboards'
            }
          },
          { 
            name: 'Portainer', 
            description: {
              en: 'Container management authentication',
              pt: 'Autenticação para gerenciamento de contêineres'
            }
          },
          { 
            name: 'n8n', 
            description: {
              en: 'Workflow automation security',
              pt: 'Segurança de automação de workflows'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Open the console', pt: 'Abrir o console' },
            description: {
              en: 'Choose Go to console in the site menu.',
              pt: 'Escolha Acessar console no menu do site.'
            }
          },
          {
            title: { en: 'Sign in', pt: 'Entrar na conta' },
            description: {
              en: 'Authentik verifies your identity and returns you to the console.',
              pt: 'O Authentik confirma sua identidade e devolve a sessão ao console.'
            }
          },
          {
            title: { en: 'Choose an app', pt: 'Escolher um app' },
            description: {
              en: 'Open a service available to your account.',
              pt: 'Abra um dos serviços disponíveis para a sua conta.'
            }
          }
        ],
        gettingStarted: {
          en: 'Staff manage Authentik. To use your account across products, start in the Brenon.Cloud console.',
          pt: 'A administração do Authentik é interna. Para usar a mesma conta nos produtos, comece pelo console da Brenon.Cloud.'
        },
        demoUrl: 'https://auth.brenon.cloud'
      },
      {
        id: 'kong',
        category: 'platform',
        title: {
          en: 'Kong — routing API requests',
          pt: 'Kong — o caminho das chamadas de API'
        },
        shortName: {
          en: 'Kong',
          pt: 'Kong'
        },
        cardDescription: {
          en: 'Transcription requests go to BRNN AI. S3 operations go to MinIO. Kong matches the route and applies the rules for that API.',
          pt: 'Um pedido de transcrição vai para a BRNN AI. Uma operação S3 vai para o MinIO. O Kong identifica a rota e aplica as regras da API.'
        },
        description: {
          en: 'An app sends audio to api.brenon.cloud/brnnai. How does the request reach the speech service? Kong reads the path, applies the request limit and forwards the call. BRNN AI checks the app’s key before using a GPU.',
          pt: 'Um aplicativo envia áudio para api.brenon.cloud/brnnai. Como a chamada chega ao serviço de voz? O Kong lê o caminho, aplica o limite de requisições e encaminha o pedido. A BRNN AI confere a chave do aplicativo antes de usar a GPU.'
        },
        icon: 'ServerIcon',
        color: 'green',
        learnMoreUrl: '/service?service=kong',
        image: 'https://images.seeklogo.com/logo-png/39/2/kong-logo-png_seeklogo-394595.png',
        features: [
          { en: 'Service selection by hostname and request path', pt: 'Seleção de serviço pelo domínio e caminho da requisição' },
          { en: 'Request limits and cross-origin rules (CORS)', pt: 'Limites de chamadas e regras de acesso entre origens (CORS)' },
          { en: 'Route and plugin configuration through Konga', pt: 'Configuração de rotas e plugins pelo Konga' }
        ],
        useCases: [
          {
            title: { en: 'Two audio operations', pt: 'Duas operações de áudio' },
            description: {
              en: 'Transcription and speech synthesis share the BRNN AI route. Inside the product, Whisper receives audio and Chatterbox receives text.',
              pt: 'Transcrição e síntese de voz chegam pela rota da BRNN AI. Dentro do produto, o Whisper recebe áudio e o Chatterbox recebe texto.'
            }
          },
          {
            title: { en: 'An S3 client requests a file', pt: 'Um cliente S3 pede um arquivo' },
            description: {
              en: 'Kong routes the operation to MinIO. The app uses the S3 protocol to retrieve the object without opening a browser session.',
              pt: 'O Kong encaminha a operação para o MinIO. O aplicativo usa o protocolo S3 e consegue ler o objeto sem abrir uma sessão no painel web.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Authentik SSO', 
            description: {
              en: 'Integrate with identity provider for auth',
              pt: 'Integrar com provedor de identidade para autenticação'
            }
          },
          { 
            name: 'Grafana Metrics', 
            description: {
              en: 'Monitor API performance and usage',
              pt: 'Monitorar performance e uso da API'
            }
          },
          { 
            name: 'Docker Services', 
            description: {
              en: 'Route to containerized applications',
              pt: 'Rotear para aplicações containerizadas'
            }
          },
          { 
            name: 'Uptime Monitoring', 
            description: {
              en: 'Health checks and status monitoring',
              pt: 'Verificações de saúde e monitoramento de status'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Identify the route', pt: 'Identificar a rota' },
            description: {
              en: 'BRNN AI audio requests use the /brnnai prefix.',
              pt: 'Na BRNN AI, as chamadas de áudio usam o prefixo /brnnai.'
            }
          },
          {
            title: { en: 'Send the request', pt: 'Enviar o pedido' },
            description: {
              en: 'The gateway selects the service and applies the route rules.',
              pt: 'O gateway seleciona o serviço e aplica as regras da rota.'
            }
          },
          {
            title: { en: 'Read the response', pt: 'Ler a resposta' },
            description: {
              en: 'The result comes back through the same public address.',
              pt: 'O resultado volta pelo mesmo endereço público.'
            }
          }
        ],
        gettingStarted: {
          en: 'Staff manage the gateway. App developers use the address and credentials of the API they need.',
          pt: 'A equipe configura o gateway. Quem integra um aplicativo usa o endereço e as credenciais da API escolhida.'
        },
        demoUrl: 'https://api.brenon.cloud'
      },
      {
        id: 'docker',
        category: 'platform',
        title: {
          en: 'Docker Swarm — the three Brenon.Cloud servers',
          pt: 'Docker Swarm — os três servidores da Brenon.Cloud'
        },
        shortName: {
          en: 'Docker',
          pt: 'Docker'
        },
        cardDescription: {
          en: 'Swarm schedules containers across three servers and replaces replicas as a new version rolls out.',
          pt: 'O Swarm distribui os contêineres por três servidores e substitui as réplicas à medida que uma nova versão entra no ar.'
        },
        description: {
          en: 'What happens if an API container stops? Swarm compares the running tasks with the service definition. If a replica is missing, it looks for a node with the resources to start a replacement.',
          pt: 'O que acontece se o contêiner de uma API parar? O Swarm compara o que está rodando com a configuração do serviço. Se faltar uma réplica, ele procura um nó com os recursos necessários para iniciar outra.'
        },
        icon: 'CubeIcon',
        color: 'cyan',
        learnMoreUrl: '/service?service=docker',
        image: 'https://cdn4.iconfinder.com/data/icons/logos-and-brands/512/97_Docker_logo_logos-512.png',
        features: [
          { en: 'One manager and two workers', pt: 'Um nó gerenciador e dois nós de trabalho' },
          { en: 'Placement based on CPU, memory and service requirements', pt: 'Distribuição por limites de CPU, memória e requisitos do serviço' },
          { en: 'Rolling updates across replicas', pt: 'Atualização gradual das réplicas' },
          { en: 'Health checks and restart policies', pt: 'Verificações de saúde e políticas de reinício' }
        ],
        useCases: [
          {
            title: { en: 'An API and a database in one stack', pt: 'Uma API e um banco na mesma stack' },
            description: {
              en: 'The API can add replicas to handle more requests. The database needs access to the volume holding its records. Each service has its own placement rules.',
              pt: 'A API pode ganhar réplicas para atender mais chamadas. O banco precisa reencontrar o volume que guarda os registros. A configuração de cada serviço leva essa diferença em conta.'
            }
          },
          {
            title: { en: 'The process is healthy but the site is down', pt: 'O processo responde, mas o site caiu' },
            description: {
              en: 'The internal check can pass while the tunnel is down. That is why Uptime Kuma also checks the public address from outside the network.',
              pt: 'A verificação interna pode passar mesmo com o túnel indisponível. Por isso o Uptime Kuma também acessa o endereço público de fora da rede.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Portainer UI', 
            description: {
              en: 'Visual management of containers and stacks',
              pt: 'Gerenciamento visual de contêineres e stacks'
            }
          },
          { 
            name: 'Kong Routing', 
            description: {
              en: 'Automatic service discovery and routing',
              pt: 'Descoberta automática de serviços e roteamento'
            }
          },
          { 
            name: 'Grafana Monitoring', 
            description: {
              en: 'Container metrics and performance data',
              pt: 'Métricas de contêineres e dados de performance'
            }
          },
          { 
            name: 'Authentik Security', 
            description: {
              en: 'Secure container access and authentication',
              pt: 'Acesso seguro a contêineres e autenticação'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Define the stack', pt: 'Definir a stack' },
            description: {
              en: 'Specify each service’s images, networks and volumes.',
              pt: 'Especifique imagens, redes e volumes de cada serviço.'
            }
          },
          {
            title: { en: 'Schedule tasks', pt: 'Distribuir as tarefas' },
            description: {
              en: 'The manager selects nodes that meet the requirements.',
              pt: 'O gerenciador escolhe os nós que atendem aos requisitos.'
            }
          },
          {
            title: { en: 'Check the replicas', pt: 'Conferir as réplicas' },
            description: {
              en: 'Compare the number of running tasks with the requested count.',
              pt: 'Compare as tarefas em execução com a quantidade solicitada.'
            }
          }
        ],
        gettingStarted: {
          en: 'The team defines the application in a Compose file and follows its progress in Portainer.',
          pt: 'A equipe descreve a aplicação em um arquivo Compose e acompanha a execução pelo Portainer.'
        },
        demoUrl: 'https://portainer.brenon.cloud'
      },
      {
        id: 'uptime-kuma',
        category: 'platform',
        title: {
          en: 'Uptime Kuma — checking Brenon.Cloud from outside',
          pt: 'Uptime Kuma — a Brenon.Cloud vista de fora'
        },
        shortName: {
          en: 'Uptime Kuma',
          pt: 'Uptime Kuma'
        },
        cardDescription: {
          en: 'Even if the lab loses its connection, the monitor on Akash keeps checking Octamap sign-in and BR Atlas route calculations.',
          pt: 'Mesmo quando a internet de casa cai, o monitor na Akash continua testando o login do Octamap e o cálculo de rotas do BR Atlas.'
        },
        description: {
          en: 'One Sunday, twelve monitors turned red in two minutes. A failure had split the home network. Uptime Kuma could still send the alert because it ran elsewhere, on a different connection and power supply.',
          pt: 'Em um domingo, doze monitores ficaram vermelhos em dois minutos. Uma falha dividiu a rede de casa. O Uptime Kuma avisou porque rodava em outro lugar, com outra conexão e outra fonte de energia.'
        },
        icon: 'ChartBarIcon',
        color: 'green',
        learnMoreUrl: '/service?service=uptime-kuma',
        image: 'https://uptimekuma.org/wp-content/uploads/2025/01/Uptime-Kuma-Logo.png',
        features: [
          { en: 'External website and API checks', pt: 'Checagens externas de páginas e APIs' },
          { en: 'Checks on specific fields in an API response', pt: 'Validação de campos na resposta de uma requisição' },
          { en: 'Alerts when a background task stops sending heartbeats', pt: 'Aviso quando uma tarefa deixa de enviar sinais de vida' },
          { en: 'Public status page with availability history', pt: 'Página pública com o histórico de disponibilidade' }
        ],
        useCases: [
          {
            title: { en: 'A route has to reach its destination', pt: 'Uma rota precisa chegar ao destino' },
            description: {
              en: 'Every minute, the monitor asks BR Atlas for a route between two known points. The response must confirm that Octamap and its routing engine could calculate the trip.',
              pt: 'A cada minuto, o monitor pede ao BR Atlas uma rota entre dois pontos conhecidos. Para passar, a resposta precisa confirmar que o Octamap e o motor de rotas conseguiram calcular o percurso.'
            }
          },
          {
            title: { en: 'When the test host goes quiet', pt: 'O silêncio da máquina de testes' },
            description: {
              en: 'The host running our tests sends a heartbeat every 30 seconds. If it loses power, the missing heartbeat triggers the alert.',
              pt: 'A máquina que executa os testes envia um sinal a cada 30 segundos. Se ela perder energia, o próprio atraso do próximo sinal dispara o aviso.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Kong Gateway', 
            description: {
              en: 'Monitor API gateway health and performance',
              pt: 'Monitorar saúde e performance do gateway de API'
            }
          },
          { 
            name: 'Docker Services', 
            description: {
              en: 'Track container and application uptime',
              pt: 'Rastrear tempo de atividade de contêineres e aplicações'
            }
          },
          { 
            name: 'Grafana Alerts', 
            description: {
              en: 'Visualize monitoring data in dashboards',
              pt: 'Visualizar dados de monitoramento em dashboards'
            }
          },
          { 
            name: 'n8n Automation', 
            description: {
              en: 'Trigger workflows based on service status',
              pt: 'Acionar workflows baseados no status do serviço'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Check status', pt: 'Consultar o status' },
            description: {
              en: 'Open Status in the site menu.',
              pt: 'Abra Status no menu do site.'
            }
          },
          {
            title: { en: 'Find the service', pt: 'Localizar o serviço' },
            description: {
              en: 'Find the product you were using.',
              pt: 'Procure o produto que você estava usando.'
            }
          },
          {
            title: { en: 'Compare times', pt: 'Comparar horários' },
            description: {
              en: 'See if the incident matches the time you experienced the issue.',
              pt: 'Veja se o incidente coincide com o horário da falha.'
            }
          }
        ],
        gettingStarted: {
          en: 'The status page is public. Staff maintain checks and alert rules in the internal dashboard.',
          pt: 'A página de status é pública. A equipe mantém os testes e as regras de alerta no painel interno.'
        },
        demoUrl: 'https://uptime.brenon.cloud'
      },
      {
        id: 'grafana',
        category: 'platform',
        title: {
          en: 'Grafana — what changed in the cluster',
          pt: 'Grafana — o que mudou no cluster'
        },
        shortName: {
          en: 'Grafana',
          pt: 'Grafana'
        },
        cardDescription: {
          en: 'Did a test run slow down the site? In Grafana, we compare CPU usage, disk writes and response times over the same period.',
          pt: 'Uma rodada de testes deixou o site mais lento? No Grafana, a equipe compara uso de CPU, escrita no disco e tempo de resposta no mesmo horário.'
        },
        description: {
          en: 'When we moved our GitHub test runs into the lab, we wanted to know how they would affect products sharing the machine. In Grafana we put test activity alongside database latency and application response times.',
          pt: 'Quando trouxemos os testes do GitHub para casa, surgiu uma dúvida. O que aconteceria com os produtos enquanto os testes usassem a mesma máquina? No Grafana, colocamos o consumo dos testes ao lado da latência do banco e do tempo de resposta da aplicação.'
        },
        icon: 'ChartLineIcon',
        color: 'orange',
        learnMoreUrl: '/service?service=grafana',
        image: 'https://images.icon-icons.com/2699/PNG/512/grafana_logo_icon_171048.png',
        features: [
          { en: 'CPU, memory and disk dashboards per host', pt: 'Painéis de CPU, memória e disco por máquina' },
          { en: 'Container resource usage over time', pt: 'Consumo de recursos por contêiner ao longo do tempo' },
          { en: 'Continuous integration activity, failures and runner utilization', pt: 'Execuções, falhas e ocupação dos testes de integração contínua' },
          { en: 'Alert rules connected to n8n workflows', pt: 'Regras de alerta ligadas a fluxos do n8n' }
        ],
        useCases: [
          {
            title: { en: '50% CPU and a 1 ms response', pt: 'CPU em 50% e a Urna respondendo em 1 ms' },
            description: {
              en: 'During a low-traffic run, CPU use reached 50%. Database disk writes took 1–3 ms and the Urna app still responded in 1 ms. Peak traffic is the next comparison.',
              pt: 'Em uma rodada com pouco tráfego, a CPU chegou à metade da capacidade. A escrita no disco do banco levou de 1 a 3 ms e a Urna continuou respondendo em 1 ms. O próximo teste é comparar um horário de pico.'
            }
          },
          {
            title: { en: 'Which container grew?', pt: 'Qual contêiner cresceu?' },
            description: {
              en: 'One chart shows memory across the whole host. Viewing the same time window by container reveals which service accounts for the increase.',
              pt: 'Um gráfico mostra a memória da máquina inteira. Ao abrir a mesma janela por contêiner, a equipe identifica qual serviço explica o aumento.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Kong Metrics', 
            description: {
              en: 'Visualize API gateway performance and usage',
              pt: 'Visualizar performance e uso do gateway de API'
            }
          },
          { 
            name: 'Docker Stats', 
            description: {
              en: 'Monitor container resources and health',
              pt: 'Monitorar recursos e saúde de contêineres'
            }
          },
          { 
            name: 'Uptime Data', 
            description: {
              en: 'Display service uptime and response times',
              pt: 'Exibir tempo de atividade e tempos de resposta dos serviços'
            }
          },
          { 
            name: 'Authentik SSO', 
            description: {
              en: 'Secure dashboard access with single sign-on',
              pt: 'Acesso seguro ao dashboard com single sign-on'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Set the time window', pt: 'Marcar o horário' },
            description: {
              en: 'Include a few minutes before and after the alert.',
              pt: 'Inclua alguns minutos antes e depois do alerta.'
            }
          },
          {
            title: { en: 'Compare nodes', pt: 'Comparar os nós' },
            description: {
              en: 'Check whether the spike affected one machine or the entire cluster.',
              pt: 'Confira se o pico apareceu em uma máquina ou no cluster todo.'
            }
          },
          {
            title: { en: 'Find the task', pt: 'Localizar a tarefa' },
            description: {
              en: 'Compare the chart with replica logs in Portainer.',
              pt: 'Cruze o gráfico com os logs da réplica no Portainer.'
            }
          }
        ],
        gettingStarted: {
          en: 'The dashboards are internal. This is how we investigate an alert.',
          pt: 'Os painéis são internos. Esta é a sequência que usamos para investigar um alerta.'
        },
        demoUrl: 'https://grafana.brenon.cloud'
      },
      {
        id: 'n8n',
        category: 'platform',
        title: {
          en: 'n8n — event-driven workflows',
          pt: 'n8n — automação por eventos'
        },
        shortName: {
          en: 'n8n',
          pt: 'n8n'
        },
        cardDescription: {
          en: 'A Grafana alert or a WhatsApp message can start an n8n workflow. Each workflow determines the next action and whom to notify.',
          pt: 'Um alerta do Grafana ou uma mensagem de WhatsApp pode iniciar um fluxo no n8n. Cada fluxo decide o que fazer e quem avisar.'
        },
        description: {
          en: 'How does a technical alert become a useful notification? In n8n, we select fields such as service, time and status and define what to do with each event. The execution history shows how far the message got.',
          pt: 'Como transformar um alerta técnico em um aviso útil? No n8n, a equipe escolhe os dados que importam, como serviço, horário e estado, e define a ação para cada evento. O histórico da execução mostra até onde a mensagem chegou.'
        },
        icon: 'CogIcon',
        color: 'blue',
        learnMoreUrl: '/service?service=n8n',
        image: 'https://brandlogos.net/wp-content/uploads/2025/05/n8n_icon-logo_brandlogos.net_3mw34-512x270.png',
        features: [
          { en: 'Scheduled and HTTP triggers', pt: 'Início por horário ou por chamada HTTP' },
          { en: 'Conditional branches based on event data', pt: 'Filtros e caminhos diferentes conforme o conteúdo do evento' },
          { en: 'API requests and execution history', pt: 'Chamadas a APIs e histórico de cada execução' }
        ],
        useCases: [
          {
            title: { en: 'A service comes back online', pt: 'Um serviço voltou ao ar' },
            description: {
              en: 'A workflow can use the Grafana status to tell an outage from a recovery and prepare a different message for each.',
              pt: 'O fluxo pode usar o estado recebido do Grafana para distinguir o início de uma falha do aviso de recuperação e preparar mensagens diferentes.'
            }
          },
          {
            title: { en: 'A reply on WhatsApp', pt: 'Uma resposta pelo WhatsApp' },
            description: {
              en: 'Evolution API delivers the event through a webhook. A workflow can select the fields a product needs and pass them to its API.',
              pt: 'A Evolution API entrega o evento por webhook. O fluxo pode selecionar os campos de que o produto precisa e repassá-los à API correspondente.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Uptime Alerts', 
            description: {
              en: 'Trigger workflows when services go down',
              pt: 'Acionar workflows quando serviços ficam fora do ar'
            }
          },
          { 
            name: 'Grafana Webhooks', 
            description: {
              en: 'Process monitoring alerts and metrics',
              pt: 'Processar alertas de monitoramento e métricas'
            }
          },
          { 
            name: 'Kong API Calls', 
            description: {
              en: 'Automate API interactions and data flows',
              pt: 'Automatizar interações de API e fluxos de dados'
            }
          },
          { 
            name: 'Authentik Users', 
            description: {
              en: 'Manage user provisioning and access',
              pt: 'Gerenciar provisionamento e acesso de usuários'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Choose the event', pt: 'Escolher o evento' },
            description: {
              en: 'Identify what should trigger the workflow.',
              pt: 'Identifique o que deve iniciar o fluxo.'
            }
          },
          {
            title: { en: 'Set the condition', pt: 'Definir a condição' },
            description: {
              en: 'Separate events that require different actions.',
              pt: 'Separe os eventos que exigem ações diferentes.'
            }
          },
          {
            title: { en: 'Verify delivery', pt: 'Verificar a entrega' },
            description: {
              en: 'Check the API response in the latest run.',
              pt: 'Confira a resposta da API na última execução.'
            }
          }
        ],
        gettingStarted: {
          en: 'Staff access the editor. An external system can start a workflow through its designated webhook.',
          pt: 'O editor é restrito à equipe. Um sistema externo pode iniciar um fluxo pelo webhook configurado para ele.'
        },
        demoUrl: 'https://n8n.brenon.cloud'
      },
      {
        id: 'portainer',
        category: 'platform',
        title: {
          en: 'Portainer — Swarm deployments and operations',
          pt: 'Portainer — publicação e operação do Swarm'
        },
        shortName: {
          en: 'Portainer',
          pt: 'Portainer'
        },
        cardDescription: {
          en: 'Which version is live? In Portainer, the team checks each service’s image, follows the rollout and reads logs from individual replicas.',
          pt: 'Que versão está no ar? No Portainer, a equipe confere a imagem de cada serviço, acompanha a atualização e lê os logs das réplicas.'
        },
        description: {
          en: 'GitHub Actions has finished building the image. Is the release live yet? We use Portainer to compare the version specified in the stack with the one each replica runs. If a task stops during the rollout, the dashboard tells us which machine to investigate.',
          pt: 'O GitHub Actions terminou de gerar a imagem. Já dá para usar a nova versão? No Portainer, a gente compara a versão pedida na stack com a que cada réplica executa. Se uma delas parou no meio da atualização, o painel mostra em qual máquina procurar a causa.'
        },
        icon: 'ServerIcon',
        color: 'purple',
        learnMoreUrl: '/service?service=portainer',
        image: 'https://www.portainer.io/hubfs/Brand%20Assets/Logos/Portainer%20Logo%20Solid%20All%20-%20Blue%20no%20padding.svg',
        features: [
          { en: 'Compose stacks with versioned images', pt: 'Stacks definidas em Compose, com imagens identificadas por versão' },
          { en: 'Desired and running replica counts', pt: 'Estado desejado e número de réplicas em execução' },
          { en: 'Task history and per-container logs', pt: 'Histórico de tarefas e logs por contêiner' },
          { en: 'Networks and volumes attached to each service', pt: 'Redes e volumes vinculados a cada serviço' }
        ],
        useCases: [
          {
            title: { en: 'An Octamap release', pt: 'Uma versão nova do Octamap' },
            description: {
              en: 'When the API image changes, we watch each replica roll over. A route check in BR Atlas confirms that the release can still calculate a trip.',
              pt: 'Ao trocar a imagem da API, a equipe acompanha a substituição das réplicas. O teste de rota no BR Atlas confirma se a versão publicada responde a uma viagem de verdade.'
            }
          },
          {
            title: { en: 'A replica keeps restarting', pt: 'Uma réplica insiste em reiniciar' },
            description: {
              en: 'Task history identifies the node where the failure happened. We match the log timestamps to memory and disk activity on that node in Grafana.',
              pt: 'O histórico mostra em qual nó a tarefa falhou. A equipe compara o horário dos logs com os gráficos de memória e disco daquele nó no Grafana.'
            }
          }
        ],
        integrations: [
          { 
            name: 'Docker Swarm', 
            description: {
              en: 'Direct management of the container orchestration',
              pt: 'Gerenciamento direto da orquestração de contêineres'
            }
          },
          { 
            name: 'Kong Services', 
            description: {
              en: 'Deploy API gateway configurations',
              pt: 'Implantar configurações de gateway de API'
            }
          },
          { 
            name: 'Grafana Monitoring', 
            description: {
              en: 'Container metrics collection and display',
              pt: 'Coleta e exibição de métricas de contêineres'
            }
          },
          { 
            name: 'Authentik Access', 
            description: {
              en: 'Secure container management with SSO',
              pt: 'Gerenciamento seguro de contêineres com SSO'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Check the version', pt: 'Conferir a versão' },
            description: {
              en: 'Compare the stack image with the version built by GitHub Actions.',
              pt: 'Compare a imagem da stack com a versão gerada pelo GitHub Actions.'
            }
          },
          {
            title: { en: 'Watch the tasks', pt: 'Acompanhar as tarefas' },
            description: {
              en: 'Check how many replicas started and which nodes run them.',
              pt: 'Confira quantas réplicas entraram em execução e em quais nós.'
            }
          },
          {
            title: { en: 'Check the product', pt: 'Validar o produto' },
            description: {
              en: 'Test the changed feature through the public address.',
              pt: 'Teste a função que mudou pelo endereço usado pelo público.'
            }
          }
        ],
        gettingStarted: {
          en: 'The administration panel is for staff. Here is how we follow a release.',
          pt: 'O painel de administração é interno. A equipe acompanha uma publicação em três passos.'
        },
        demoUrl: 'https://portainer.brenon.cloud'
      },
      {
        id: 'minio',
        category: 'platform',
        title: {
          en: 'MinIO — file storage through the S3 API',
          pt: 'MinIO — arquivos pela API S3'
        },
        shortName: {
          en: 'MinIO',
          pt: 'MinIO'
        },
        cardDescription: {
          en: 'An app stores and retrieves files over S3. In the MinIO console, you can find the same object using its bucket name and key.',
          pt: 'Um app grava e lê arquivos pela API S3. Pelo console do MinIO, você pode localizar o mesmo objeto pelo nome do bucket e pela chave.'
        },
        description: {
          en: 'Suppose an app generates a PDF report. To retrieve it after an update, the app needs to know where it was saved. In MinIO, that address consists of a bucket name and an object key such as reports/january.pdf.',
          pt: 'Imagine que uma aplicação gerou um relatório em PDF. Para recuperá-lo depois de uma atualização, ela precisa saber onde o guardou. No MinIO, esse endereço é o nome do bucket e a chave do arquivo, como relatorios/janeiro.pdf.'
        },
        icon: 'cloudstorage',
        color: 'red',
        learnMoreUrl: '/service?service=minio',
        image: 'https://static.cdnlogo.com/logos/m/74/minio_thumb.png',
        features: [
          { en: 'Files organized into buckets and identified by key', pt: 'Arquivos organizados em buckets e identificados por chave' },
          { en: 'Reads and writes through S3-compatible clients', pt: 'Leitura e gravação com clientes compatíveis com S3' },
          { en: 'Web console for browsing objects available to your account', pt: 'Console web para consultar os objetos permitidos à conta' }
        ],
        useCases: [
          {
            title: { en: 'Find an export', pt: 'Encontrar um arquivo exportado' },
            description: {
              en: 'A key such as reports/january.pdf identifies a file within its bucket. A different bucket can use that same key for another file.',
              pt: 'Uma chave como relatorios/janeiro.pdf identifica o arquivo dentro do bucket. Outro bucket pode usar a mesma chave para um arquivo diferente.'
            }
          },
          {
            title: { en: 'Update the application', pt: 'Atualizar a aplicação' },
            description: {
              en: 'After the container that produced the report is replaced, the new version can read it at the same S3 address if it has permission.',
              pt: 'Ao substituir o contêiner que gerou o relatório, a nova versão pode buscar o arquivo no mesmo endereço S3, desde que tenha permissão de leitura.'
            }
          }
        ],
        integrations: [
          { 
            name: 'n8n Workflows', 
            description: {
              en: 'Automated file processing and data pipelines',
              pt: 'Processamento automatizado de arquivos e pipelines de dados'
            }
          },
          { 
            name: 'Authentik SSO', 
            description: {
              en: 'Secure access control and user authentication',
              pt: 'Controle de acesso seguro e autenticação de usuários'
            }
          },
          { 
            name: 'Kong Gateway', 
            description: {
              en: 'API gateway for secure file access',
              pt: 'Gateway de API para acesso seguro a arquivos'
            }
          },
          { 
            name: 'Grafana Monitoring', 
            description: {
              en: 'Storage metrics and performance monitoring',
              pt: 'Métricas de armazenamento e monitoramento de performance'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Open MinIO', pt: 'Abrir o MinIO' },
            description: {
              en: 'Sign in through the Brenon.Cloud console.',
              pt: 'Entre pelo console da Brenon.Cloud.'
            }
          },
          {
            title: { en: 'Choose a bucket', pt: 'Escolher o bucket' },
            description: {
              en: 'Select a bucket your account can access.',
              pt: 'Selecione um dos buckets que a sua conta pode consultar.'
            }
          },
          {
            title: { en: 'Find the object', pt: 'Localizar o objeto' },
            description: {
              en: 'Use the key to identify the file.',
              pt: 'Use a chave para identificar o arquivo desejado.'
            }
          }
        ],
        gettingStarted: {
          en: 'The console shows objects available to your account. An S3 integration uses its own credentials.',
          pt: 'O console mostra os objetos disponíveis para a sua conta. Uma integração S3 usa credenciais próprias.'
        },
        demoUrl: 'https://minio-console.brenon.cloud'
      },
      {
        id: 'console-air',
        category: 'platform',
        title: {
          en: 'Console Air — running containers on Akash',
          pt: 'Console Air — contêineres na rede Akash'
        },
        shortName: {
          en: 'Console Air',
          pt: 'Console Air'
        },
        cardDescription: {
          en: 'Choose an Akash provider, deploy a container and read its logs. The Free plan includes console access. Compute is billed separately.',
          pt: 'Escolha um provedor na Akash, publique um contêiner e acompanhe os logs. O plano Free dá acesso ao painel. A execução tem custo próprio.'
        },
        description: {
          en: 'If the lab loses power, who tells us the services went down? That is why our Uptime Kuma runs on Akash. Console Air lets you choose a provider outside your network to run a container too.',
          pt: 'Se a energia do laboratório acabar, quem avisa que os serviços caíram? É por isso que nosso Uptime Kuma roda na Akash. Com o Console Air, você também pode escolher um provedor fora da sua rede para executar um contêiner.'
        },
        icon: 'bolt',
        color: 'red',
        learnMoreUrl: '/service?service=console-air',
        image: 'https://avatars.githubusercontent.com/u/41277739?v=4',
        features: [
          { en: 'Image, CPU, memory and storage requirements in SDL', pt: 'Especificação da imagem, da CPU, da memória e do disco em SDL' },
          { en: 'Comparison of provider bids', pt: 'Comparação de ofertas dos provedores da rede' },
          { en: 'Wallet signatures and lease tracking', pt: 'Assinatura de transações pela carteira e acompanhamento do contrato' },
          { en: 'Logs and shell access for the running container', pt: 'Logs e terminal do contêiner em execução' }
        ],
        useCases: [
          {
            title: { en: 'Monitor from another network', pt: 'Monitorar de outra rede' },
            description: {
              en: 'If the Brenon.Cloud tunnel goes down, the monitor on Akash can still record the failure and alert the team.',
              pt: 'Se o túnel da Brenon.Cloud ficar indisponível, o monitor na Akash ainda consegue registrar a falha e avisar a equipe.'
            }
          },
          {
            title: { en: 'Inspect the first run', pt: 'Conferir a primeira execução' },
            description: {
              en: 'Once the provider starts the container, its logs show whether the app loaded its configuration and began serving requests.',
              pt: 'Depois que o provedor inicia o contêiner, os logs mostram se a aplicação conseguiu carregar a configuração e começar a atender pedidos.'
            }
          }
        ],
        integrations: [
          {
            name: 'Keplr Wallet',
            description: {
              en: 'Self-custodial signing for every on-chain action',
              pt: 'Assinatura self-custodial para toda ação on-chain'
            }
          },
          {
            name: 'Akash Network',
            description: {
              en: 'Direct connection to providers, escrow and SDL lifecycle',
              pt: 'Conexão direta com providers, escrow e ciclo de vida do SDL'
            }
          },
          {
            name: 'Kong Gateway',
            description: {
              en: 'TLS termination and rate limiting in front of the app',
              pt: 'Terminação TLS e rate limiting na frente do app'
            }
          },
          {
            name: 'Uptime Kuma',
            description: {
              en: 'Availability monitoring for the public endpoint',
              pt: 'Monitoramento de disponibilidade do endpoint público'
            }
          }
        ],
        quickStart: [
          {
            title: { en: 'Sign in to Console Air', pt: 'Entrar no Console Air' },
            description: {
              en: 'Open the service from your Brenon.Cloud console.',
              pt: 'Abra o serviço no console da Brenon.Cloud.'
            }
          },
          {
            title: { en: 'Connect your wallet', pt: 'Conectar a carteira' },
            description: {
              en: 'Use Keplr or another compatible Cosmos wallet.',
              pt: 'Use a Keplr ou outra carteira Cosmos compatível.'
            }
          },
          {
            title: { en: 'Compare bids', pt: 'Comparar as ofertas' },
            description: {
              en: 'Review the resources and provider cost before confirming a lease.',
              pt: 'Confira os recursos e o custo do provedor antes de confirmar o contrato.'
            }
          }
        ],
        gettingStarted: {
          en: 'You need a Brenon.Cloud account to open the console. Your wallet signs Akash transactions and you pay separately for leased resources.',
          pt: 'Você precisa de uma conta Brenon.Cloud para abrir o painel. A carteira assina as operações na Akash e os recursos contratados são pagos separadamente.'
        },
        demoUrl: 'https://akash.brenon.cloud'
      },
      {
        id: 'bratlas',
        category: 'product',
        title: {
          en: 'BR Atlas: Brazil’s public data on one map',
          pt: 'BR Atlas: os dados públicos do Brasil num mapa só'
        },
        shortName: {
          en: 'BR Atlas',
          pt: 'BR Atlas'
        },
        description: {
          en: 'Ask about a place and see on the map what the public data says about it: services, leisure, mobility, floods, sun, and climate. Every answer shows its source and its limits.',
          pt: 'Pergunte sobre um lugar e veja no mapa o que os dados públicos dizem dele: serviços, lazer, mobilidade, cheias, sol e clima. Cada resposta mostra a fonte e os limites.'
        },
        icon: 'map',
        color: 'emerald',
        learnMoreUrl: '/service?service=bratlas',
        hostname: 'bratlas.com.br',
        features: [
          { en: 'One map that brings together public data you can place on a point', pt: 'Um mapa que junta os dados públicos que dá para pôr num ponto' },
          { en: 'Ask in plain words: “Is it worth buying here?”, “Has it ever flooded?”', pt: 'Pergunte do seu jeito: “vale comprar aqui?”, “já alagou?”' },
          { en: 'Every answer cites the source and says what the data does not cover', pt: 'Cada resposta cita a fonte e diz o que o dado não cobre' },
          { en: 'Free layers and examples, no account needed', pt: 'Camadas e exemplos grátis, sem conta' },
          { en: 'Two free credits on sign-up for your own analyses', pt: 'Dois créditos grátis ao criar a conta para as suas análises' },
          { en: 'Hands roofs over to SolarMap and routes over to Octamap', pt: 'Passa o telhado para o SolarMap e a rota para o Octamap' }
        ],
        useCases: [
          {
            title: { en: 'Before buying or renting', pt: 'Antes de comprar ou alugar' },
            description: {
              en: 'Check what is around the address, how it moves, and what the record says about floods before the visit, not after the contract.',
              pt: 'Veja o que há em volta do endereço, como se chega e o que o histórico diz de cheias antes da visita, não depois do contrato.'
            }
          },
          {
            title: { en: 'Living without a car', pt: 'Viver sem carro' },
            description: {
              en: 'Schools, hospitals, pharmacies, markets, and transit around the point, with distances.',
              pt: 'Escolas, hospitais, farmácias, mercados e transporte em volta do ponto, com as distâncias.'
            }
          },
          {
            title: { en: 'Is solar worth it here?', pt: 'Vale pôr painel solar aqui?' },
            description: {
              en: 'Draw the roof, see the sun the place gets, and carry on the plan in SolarMap.',
              pt: 'Desenhe o telhado, veja o sol que o lugar recebe e continue o plano no SolarMap.'
            }
          }
        ],
        integrations: [
          { name: 'SolarMap', description: { en: 'Roof outline goes straight to the solar planner', pt: 'O contorno do telhado vai direto para o planejador solar' } },
          { name: 'Octamap', description: { en: 'Road routes and fuel stations along the way', pt: 'Rotas pela estrada e postos no caminho' } },
          { name: 'Brenon Cloud account', description: { en: 'Same sign-in as the rest of the house', pt: 'O mesmo login do resto da casa' } }
        ],
        quickStart: [
          { title: { en: 'Open the map', pt: 'Abrir o mapa' }, description: { en: 'Visit bratlas.com.br, no account needed', pt: 'Acesse bratlas.com.br, sem conta' } },
          { title: { en: 'Pick a place', pt: 'Escolher um lugar' }, description: { en: 'Search an address or tap the map', pt: 'Busque um endereço ou toque no mapa' } },
          { title: { en: 'Ask', pt: 'Perguntar' }, description: { en: 'Try a free example or use your two credits', pt: 'Teste um exemplo grátis ou use seus dois créditos' } }
        ],
        gettingStarted: {
          en: 'BR Atlas is where we gather every piece of public data, or data shared with us, that can be placed on the map. <a href="https://bratlas.com.br" class="text-emerald-400 hover:underline" target="_blank" rel="noopener noreferrer">Open the map</a> or read <a href="/blog/solarmap-e-br-atlas" class="text-emerald-400 hover:underline">how it came out of SolarMap</a>.',
          pt: 'O BR Atlas é onde juntamos todo dado público, ou compartilhado com a gente, que dá para pôr no mapa. <a href="https://bratlas.com.br" class="text-emerald-400 hover:underline" target="_blank" rel="noopener noreferrer">Abra o mapa</a> ou leia <a href="/blog/solarmap-e-br-atlas" class="text-emerald-400 hover:underline">como ele nasceu do SolarMap</a>.'
        },
        demoUrl: 'https://bratlas.com.br'
      },
      {
        id: 'octamap',
        category: 'product',
        title: {
          en: 'Octamap: fuel station reputation on a map',
          pt: 'Octamap: a reputação dos postos no mapa'
        },
        shortName: {
          en: 'Octamap',
          pt: 'Octamap'
        },
        description: {
          en: 'A fuel station map that puts the official ANP quality samples, the latest price collection, and the Google rating on the same card. Filter by fuel, premium brand, or octane.',
          pt: 'Mapa de postos que junta na mesma ficha a amostra oficial de qualidade da ANP, o preço da última coleta e a nota do Google. Filtre por combustível, premium de marca ou octanagem.'
        },
        icon: 'fuel',
        color: 'orange',
        learnMoreUrl: '/service?service=octamap',
        image: 'https://octamap.app/favicon.ico',
        hostname: 'octamap.app',
        features: [
          { en: 'ANP quality samples, price, and Google rating on one card', pt: 'Amostra da ANP, preço e nota do Google na mesma ficha' },
          { en: 'Filter by fuel, premium brand (Podium, Ipimax Pro, V-Power Racing), and octane', pt: 'Filtro por combustível, premium de marca (Podium, Ipimax Pro, V-Power Racing) e octanagem' },
          { en: 'Routes tab: stations and tolls along the trip', pt: 'Aba Rotas: postos e pedágios no caminho da viagem' },
          { en: 'Alerts when a favorite station changes price or runs out', pt: 'Avisos quando o posto favorito muda o preço ou fica sem o combustível' },
          { en: 'iOS, Android, and web; the map opens without an account', pt: 'iOS, Android e web; o mapa abre sem conta' },
          { en: 'Independent app, every number labeled with its source', pt: 'App independente, cada número rotulado com a origem' }
        ],
        useCases: [
          {
            title: { en: 'Where is the premium fuel?', pt: 'Onde tem a premium?' },
            description: {
              en: 'Find which stations actually sell the high-octane fuel your car asks for before leaving home.',
              pt: 'Descubra quais postos vendem de fato a gasolina de alta octanagem que o seu carro pede antes de sair de casa.'
            }
          },
          {
            title: { en: 'Road trips', pt: 'Viagens' },
            description: {
              en: 'Plan the stops by where the fuel you want is, with tolls and fuel cost for the whole route.',
              pt: 'Planeje as paradas pelos postos que têm o combustível que você quer, com pedágio e custo de combustível da viagem.'
            }
          }
        ],
        integrations: [
          { name: 'ANP open data', description: { en: 'Quality monitoring program and price collection', pt: 'Programa de monitoramento da qualidade e coleta de preços' } },
          { name: 'Brenon Cloud lab', description: { en: 'API and route engine run on our own cluster', pt: 'A API e o motor de rotas rodam no nosso cluster' } },
          { name: 'BR Atlas', description: { en: 'Trip and station layers reused in the Atlas', pt: 'Rotas e postos reaproveitados no Atlas' } }
        ],
        quickStart: [
          { title: { en: 'Download', pt: 'Baixar' }, description: { en: 'App Store, Google Play, or octamap.app/app', pt: 'App Store, Google Play ou octamap.app/app' } },
          { title: { en: 'Filter', pt: 'Filtrar' }, description: { en: 'Pick the fuel you want', pt: 'Escolha o combustível que você quer' } },
          { title: { en: 'Open the card', pt: 'Abrir a ficha' }, description: { en: 'See samples, price, and rating side by side', pt: 'Veja amostra, preço e nota lado a lado' } }
        ],
        gettingStarted: {
          en: 'Octamap is free on <a href="https://apps.apple.com/app/id6828242352" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">App Store</a>, <a href="https://play.google.com/store/apps/details?id=app.octamap.android" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">Google Play</a>, and the web at <a href="https://octamap.app" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">octamap.app</a>. Read <a href="/blog/octamap-como-nasceu" class="text-orange-400 hover:underline">how it was born</a>.',
          pt: 'O Octamap é grátis na <a href="https://apps.apple.com/app/id6828242352" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">App Store</a>, no <a href="https://play.google.com/store/apps/details?id=app.octamap.android" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">Google Play</a> e na web em <a href="https://octamap.app" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">octamap.app</a>. Leia <a href="/blog/octamap-como-nasceu" class="text-orange-400 hover:underline">como ele nasceu</a>.'
        },
        demoUrl: 'https://octamap.app'
      },
      {
        id: 'solarmap',
        category: 'product',
        title: {
          en: 'SolarMap: Brazil’s solar atlas and roof planner',
          pt: 'SolarMap: atlas solar do Brasil e projeto de telhado'
        },
        shortName: {
          en: 'SolarMap',
          pt: 'SolarMap'
        },
        description: {
          en: 'Check the solar irradiation anywhere in Brazil, draw your roof on the satellite image, and estimate generation, costs, and payback. Free PDF report.',
          pt: 'Consulte a irradiação solar em qualquer ponto do Brasil, desenhe o telhado na imagem de satélite e estime geração, custos e retorno. Relatório em PDF grátis.'
        },
        icon: 'sun',
        color: 'yellow',
        learnMoreUrl: '/service?service=solarmap',
        hostname: 'solarmap.brenon.cloud',
        features: [
          { en: 'Irradiation map of Brazil over satellite imagery', pt: 'Mapa de irradiação do Brasil sobre imagem de satélite' },
          { en: 'Draw one or more roof areas of the same property', pt: 'Desenhe uma ou mais áreas de telhado da mesma propriedade' },
          { en: 'Consumption from your bills or by appliance', pt: 'Consumo pelas contas de luz ou por aparelho' },
          { en: 'Grid-tied and off-grid scenarios', pt: 'Cenários conectados à rede ou isolados' },
          { en: 'Free 8-page PDF with monthly generation and maintenance plan', pt: 'PDF grátis de oito páginas com geração mensal e plano de manutenção' },
          { en: 'Projects saved in your Brenon Cloud account', pt: 'Projetos salvos na sua conta Brenon Cloud' }
        ],
        useCases: [
          {
            title: { en: 'Before calling an installer', pt: 'Antes de chamar o instalador' },
            description: {
              en: 'Arrive at the quote knowing how much your roof can generate and what a fair payback looks like.',
              pt: 'Chegue ao orçamento sabendo quanto o seu telhado gera e qual é um retorno razoável.'
            }
          },
          {
            title: { en: 'Compare scenarios', pt: 'Comparar cenários' },
            description: {
              en: 'Save a copy and change panels, losses, or tariff to see what moves the result.',
              pt: 'Salve uma cópia e troque painéis, perdas ou tarifa para ver o que mexe no resultado.'
            }
          }
        ],
        integrations: [
          { name: 'BR Atlas', description: { en: 'Roofs drawn in the Atlas open here', pt: 'Telhados desenhados no Atlas abrem aqui' } },
          { name: 'Brenon Cloud account', description: { en: 'Google or e-mail sign-in, same identity as the house', pt: 'Login com Google ou e-mail, a mesma identidade da casa' } }
        ],
        quickStart: [
          { title: { en: 'Sign in', pt: 'Entrar' }, description: { en: 'Google or e-mail', pt: 'Google ou e-mail' } },
          { title: { en: 'Draw the roof', pt: 'Desenhar o telhado' }, description: { en: 'Mark the corners on the satellite image', pt: 'Marque os cantos na imagem de satélite' } },
          { title: { en: 'Get the PDF', pt: 'Gerar o PDF' }, description: { en: 'Generation, costs, and maintenance', pt: 'Geração, custos e manutenção' } }
        ],
        gettingStarted: {
          en: 'SolarMap is free with a Brenon Cloud account. <a href="https://solarmap.brenon.cloud" class="text-yellow-400 hover:underline" target="_blank" rel="noopener noreferrer">Simulate your roof</a> or read <a href="/blog/solarmap-e-br-atlas" class="text-yellow-400 hover:underline">the story behind it</a>.',
          pt: 'O SolarMap é grátis com uma conta Brenon Cloud. <a href="https://solarmap.brenon.cloud" class="text-yellow-400 hover:underline" target="_blank" rel="noopener noreferrer">Simule o seu telhado</a> ou leia <a href="/blog/solarmap-e-br-atlas" class="text-yellow-400 hover:underline">a história por trás dele</a>.'
        },
        demoUrl: 'https://solarmap.brenon.cloud'
      },
      {
        id: 'tiballz',
        category: 'product',
        title: {
          en: 'Tiballz: 3D Ki battle royale in the browser',
          pt: 'Tiballz: battle royale de Ki em 3D no navegador'
        },
        shortName: {
          en: 'Tiballz',
          pt: 'Tiballz'
        },
        description: {
          en: 'Free 3D battle royale in the browser: 5-minute matches, five classes, flight, transformations, and the 7 Star Spheres. An authoritative online server, real players first and bots filling the arena.',
          pt: 'Battle royale 3D grátis no navegador: partidas de 5 minutos, cinco classes, voo, transformações e as 7 Esferas Estelares. Servidor online autoritativo, jogadores reais primeiro e bots completando a arena.'
        },
        icon: 'game',
        color: 'purple',
        learnMoreUrl: '/service?service=tiballz',
        hostname: 'tiballz.com',
        features: [
          { en: 'Authoritative game server: the server decides every hit, the client only draws', pt: 'Servidor de jogo autoritativo: o servidor decide cada golpe, o cliente só desenha' },
          { en: 'Matchmaking queue, solo, duo, or squad', pt: 'Fila de partidas, solo, dupla ou esquadrão' },
          { en: 'Career, ranks, and leaderboard saved per account', pt: 'Carreira, patentes e ranking salvos por conta' },
          { en: 'Economy and live tuning through its own control plane', pt: 'Economia e ajustes ao vivo pelo próprio control plane' },
          { en: 'Play as a guest, keep the progress when you sign up', pt: 'Jogue como convidado e mantenha o progresso ao criar a conta' },
          { en: 'No download: runs in the browser', pt: 'Sem baixar nada: roda no navegador' }
        ],
        useCases: [
          {
            title: { en: 'More than a browser game', pt: 'Mais que um joguinho de navegador' },
            description: {
              en: 'Real-time multiplayer over WebSocket, server-side simulation, anti-cheat by design, telemetry, and balancing tools running on the same cluster as our products.',
              pt: 'Multiplayer em tempo real por WebSocket, simulação no servidor, trapaça barrada por desenho, telemetria e ferramentas de balanceamento rodando no mesmo cluster dos nossos produtos.'
            }
          },
          {
            title: { en: 'Quick match after work', pt: 'Partida rápida depois do trabalho' },
            description: {
              en: 'Five minutes, a full arena, and your rank moving.',
              pt: 'Cinco minutos, arena cheia e a sua patente subindo.'
            }
          }
        ],
        integrations: [
          { name: 'Brenon Cloud account', description: { en: 'Same sign-in as the house, plus Google', pt: 'O mesmo login da casa, mais Google' } },
          { name: 'Docker Swarm', description: { en: 'Game server and control plane on the GPU node', pt: 'Servidor do jogo e control plane no nó com GPU' } },
          { name: 'Analytics', description: { en: 'Funnel and telemetry on our own Umami', pt: 'Funil e telemetria no nosso Umami' } }
        ],
        quickStart: [
          { title: { en: 'Open', pt: 'Abrir' }, description: { en: 'Visit tiballz.com on a computer', pt: 'Acesse tiballz.com no computador' } },
          { title: { en: 'Create your fighter', pt: 'Criar o guerreiro' }, description: { en: 'Pick a class and a look', pt: 'Escolha classe e visual' } },
          { title: { en: 'Queue', pt: 'Entrar na fila' }, description: { en: 'The match starts within seconds', pt: 'A partida começa em segundos' } }
        ],
        gettingStarted: {
          en: 'Tiballz is in open Alpha: free, in the browser, no download. <a href="https://tiballz.com" class="text-purple-400 hover:underline" target="_blank" rel="noopener noreferrer">Join a match</a>.',
          pt: 'O Tiballz está em Alpha aberto: grátis, no navegador, sem baixar nada. <a href="https://tiballz.com" class="text-purple-400 hover:underline" target="_blank" rel="noopener noreferrer">Entre numa partida</a>.'
        },
        demoUrl: 'https://tiballz.com'
      },
      {
        id: 'brnn-ai',
        category: 'product',
        title: {
          en: 'BRNN AI — Developer AI APIs',
          pt: 'BRNN AI — APIs de IA para devs'
        },
        shortName: {
          en: 'BRNN AI',
          pt: 'BRNN AI'
        },
        description: {
          en: 'Transcribe recordings with Whisper or turn text into speech with Chatterbox. Try both audio APIs in the BRNN AI sandbox.',
          pt: 'Transcreva gravações com o Whisper ou transforme texto em voz com o Chatterbox. Teste as duas APIs de áudio no ambiente da BRNN AI.'
        },
        icon: 'bolt',
        color: 'purple',
        learnMoreUrl: '/service?service=brnn-ai',
        image: 'https://ai.brenon.cloud/favicon.ico',
        hostname: 'ai.brenon.cloud',
        features: [
          { en: 'Speech-to-Text API live (Whisper STT)', pt: 'API de Speech-to-Text no ar (Whisper STT)' },
          { en: '15 free STT minutes/month, no card required', pt: '15 minutos grátis de STT/mês, sem cartão' },
          { en: 'API keys + sandbox for quick trials', pt: 'API keys + sandbox para testes rápidos' },
          { en: 'Speech synthesis with Chatterbox', pt: 'Síntese de voz com o Chatterbox' },
          { en: 'Built for developers, simple onboarding', pt: 'Feito para desenvolvedores, onboarding simples' },
          { en: 'Hosted on the Brenon.Cloud Swarm', pt: 'Hospedado no Swarm do Brenon.Cloud' }
        ],
        useCases: [
          {
            title: { en: 'Add voice input to your product', pt: 'Adicionar voz ao seu produto' },
            description: {
              en: 'Drop Whisper STT into apps, bots, and agent pipelines with a simple API key — start free and grow as usage grows.',
              pt: 'Encaixe Whisper STT em apps, bots e pipelines de agentes com uma API key simples — comece grátis e cresça conforme o uso.'
            }
          },
          {
            title: { en: 'Agent and automation pipelines', pt: 'Pipelines de agentes e automação' },
            description: {
              en: 'Feed live transcripts into n8n, Hermes agents, or your own backend without wiring a full ML stack yourself.',
              pt: 'Alimente transcripts ao vivo no n8n, agentes Hermes ou no seu backend sem montar um stack ML inteiro sozinho.'
            }
          }
        ],
        integrations: [
          { name: 'Docker Swarm', description: { en: 'Runs as a stack on the home cluster', pt: 'Roda como stack no cluster home' } },
          { name: 'Cloudflare', description: { en: 'Public edge at ai.brenon.cloud', pt: 'Borda pública em ai.brenon.cloud' } },
          { name: 'API keys', description: { en: 'Developer self-serve access', pt: 'Acesso self-serve para devs' } }
        ],
        quickStart: [
          { title: { en: 'Open BRNN AI', pt: 'Abrir BRNN AI' }, description: { en: 'Visit ai.brenon.cloud', pt: 'Acesse ai.brenon.cloud' } },
          { title: { en: 'Create an account', pt: 'Criar conta' }, description: { en: 'Sign up and generate an API key', pt: 'Cadastre-se e gere uma API key' } },
          { title: { en: 'Try the STT sandbox', pt: 'Testar o sandbox STT' }, description: { en: 'Upload a short clip and transcribe', pt: 'Envie um áudio curto e transcreva' } }
        ],
        gettingStarted: {
          en: 'Create an API key to try transcription or speech synthesis. <a href="https://ai.brenon.cloud" class="text-purple-400 hover:underline" target="_blank" rel="noopener noreferrer">Start free at ai.brenon.cloud</a>.',
          pt: 'Crie uma chave de API para testar a transcrição ou a síntese de voz. <a href="https://ai.brenon.cloud" class="text-purple-400 hover:underline" target="_blank" rel="noopener noreferrer">Comece grátis em ai.brenon.cloud</a>.'
        },
        demoUrl: 'https://ai.brenon.cloud'
      },
      {
        id: 'oficina-cloud',
        category: 'product',
        title: {
          en: 'OficinaCloud — SaaS for auto repair shops',
          pt: 'OficinaCloud — SaaS para oficinas mecânicas'
        },
        shortName: {
          en: 'OficinaCloud',
          pt: 'OficinaCloud'
        },
        description: {
          en: 'A simple multi-tenant SaaS for small and mid-size auto repair shops: customers, vehicles, service orders, and stock in one place — built to replace spreadsheets and WhatsApp chaos. Sign in with your Brenon.Cloud account.',
          pt: 'SaaS multi-tenant simples para oficinas de pequeno e médio porte: clientes, veículos, ordens de serviço e estoque num só lugar — feito para substituir planilha e bagunça no WhatsApp. Entre com sua conta Brenon.Cloud.'
        },
        icon: 'settings',
        color: 'orange',
        learnMoreUrl: '/service?service=oficina-cloud',
        image: 'https://oficina.brenon.cloud/favicon.ico',
        hostname: 'oficina.brenon.cloud',
        features: [
          { en: 'Customers, vehicles, and service orders', pt: 'Clientes, veículos e ordens de serviço' },
          { en: 'Inventory / stock management', pt: 'Gestão de estoque' },
          { en: 'Multi-tenant workshops (create your shop free)', pt: 'Oficinas multi-tenant (crie a sua grátis)' },
          { en: 'Open beta with forever trial plan', pt: 'Beta aberto com plano trial para sempre' },
          { en: 'Built for small/medium shops, not enterprise bloat', pt: 'Feito para PME, sem peso de enterprise' },
          { en: 'Hosted on Brenon.Cloud + Cloudflare', pt: 'Hospedado no Brenon.Cloud + Cloudflare' }
        ],
        useCases: [
          {
            title: { en: 'Replace the spreadsheet workshop', pt: 'Substituir a oficina na planilha' },
            description: {
              en: 'Track every service order, vehicle history, and stock movement without juggling notebooks, WhatsApp groups, and Excel files.',
              pt: 'Acompanhe cada OS, histórico de veículo e movimentação de estoque sem malabarismo entre caderninho, WhatsApp e Excel.'
            }
          },
          {
            title: { en: 'Multi-tenant SaaS on home cloud', pt: 'SaaS multi-tenant na home cloud' },
            description: {
              en: 'Each workshop is isolated in a multi-tenant model running on the same Swarm that powers the rest of Brenon.Cloud.',
              pt: 'Cada oficina fica isolada no modelo multi-tenant, rodando no mesmo Swarm que sustenta o resto do Brenon.Cloud.'
            }
          }
        ],
        integrations: [
          { name: 'Docker Swarm', description: { en: 'Production stacks on the home cluster', pt: 'Stacks de produção no cluster home' } },
          { name: 'Cloudflare', description: { en: 'TLS and edge at oficina.brenon.cloud', pt: 'TLS e borda em oficina.brenon.cloud' } }
        ],
        quickStart: [
          { title: { en: 'Open OficinaCloud', pt: 'Abrir OficinaCloud' }, description: { en: 'Visit oficina.brenon.cloud', pt: 'Acesse oficina.brenon.cloud' } },
          { title: { en: 'Create your shop', pt: 'Criar sua oficina' }, description: { en: 'Free with your Brenon.Cloud account, no credit card', pt: 'Grátis com sua conta Brenon.Cloud, sem cartão' } },
          { title: { en: 'Add first OS', pt: 'Abrir primeira OS' }, description: { en: 'Register a vehicle and open a service order', pt: 'Cadastre um veículo e abra uma OS' } }
        ],
        gettingStarted: {
          en: 'OficinaCloud is our SaaS for auto repair shops — customers, vehicles, service orders, and stock. <a href="https://oficina.brenon.cloud" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">Create your shop free</a>.',
          pt: 'OficinaCloud é nosso SaaS para oficinas mecânicas — clientes, veículos, OS e estoque. <a href="https://oficina.brenon.cloud" class="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">Crie sua oficina grátis</a>.'
        },
        demoUrl: 'https://oficina.brenon.cloud'
      },
      {
        id: 'devdojo-mentoring',
        category: 'product',
        title: {
          en: 'DevDojo Mentoring',
          pt: 'Mentoria DevDojo'
        },
        shortName: {
          en: 'DevDojo Mentoring',
          pt: 'Mentoria DevDojo'
        },
        description: {
          en: 'Gamified technical mentoring for developers — cohorts with schedule, code review, and recognition, connected to GitHub and the DevDojo Discord community.',
          pt: 'Mentoria técnica gamificada para devs — turmas com cronograma, revisão de código e reconhecimento, conectada ao GitHub e à comunidade DevDojo no Discord.'
        },
        icon: 'checkmark',
        color: 'blue',
        learnMoreUrl: '/service?service=devdojo-mentoring',
        image: 'https://mentoria.devdojo.academy/favicon.ico',
        hostname: 'mentoria.devdojo.academy',
        features: [
          { en: 'Cohorts with clear schedules', pt: 'Turmas com cronograma claro' },
          { en: 'Code review and technical guidance', pt: 'Code review e acompanhamento técnico' },
          { en: 'GitHub-connected progress', pt: 'Progresso conectado ao GitHub' },
          { en: 'Discord community integration', pt: 'Integração com a comunidade no Discord' },
          { en: 'Gamified recognition along the path', pt: 'Reconhecimento gamificado no caminho' },
          { en: 'Tracks like Jr → Spec (backend, cloud, AI)', pt: 'Trilhas como Jr → Spec (backend, cloud, IA)' }
        ],
        useCases: [
          {
            title: { en: 'Structured growth for junior/mid devs', pt: 'Crescimento estruturado para Jr/Pleno' },
            description: {
              en: 'Follow a mentored cohort instead of studying alone — real reviews, deadlines, and a community that keeps you accountable.',
              pt: 'Siga uma turma mentoreada em vez de estudar sozinho — reviews reais, prazos e uma comunidade que cobra (no bom sentido).'
            }
          },
          {
            title: { en: 'GitHub-native mentoring loop', pt: 'Loop de mentoria nativo no GitHub' },
            description: {
              en: 'Progress ties back to real repositories and PRs, not just slides — the same craft you use at work.',
              pt: 'O progresso volta para repositórios e PRs de verdade, não só slides — o mesmo ofício do dia a dia.'
            }
          }
        ],
        integrations: [
          { name: 'GitHub OAuth', description: { en: 'Sign-in and progress linked to GitHub', pt: 'Login e progresso ligados ao GitHub' } },
          { name: 'Discord', description: { en: 'DevDojo community channel', pt: 'Canal da comunidade DevDojo' } },
          { name: 'Cloudflare', description: { en: 'Public site at mentoria.devdojo.academy', pt: 'Site público em mentoria.devdojo.academy' } }
        ],
        quickStart: [
          { title: { en: 'Open Mentoring', pt: 'Abrir Mentoria' }, description: { en: 'Visit mentoria.devdojo.academy', pt: 'Acesse mentoria.devdojo.academy' } },
          { title: { en: 'Sign in with GitHub', pt: 'Entrar com GitHub' }, description: { en: 'Connect your developer identity', pt: 'Conecte sua identidade de dev' } },
          { title: { en: 'Join an open cohort', pt: 'Entrar numa turma aberta' }, description: { en: 'Pick a track and start the cycle', pt: 'Escolha a trilha e comece o ciclo' } }
        ],
        gettingStarted: {
          en: 'DevDojo Mentoring is gamified technical mentoring with real cohorts. <a href="https://mentoria.devdojo.academy" class="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">See open classes</a>.',
          pt: 'A Mentoria DevDojo é mentoria técnica gamificada com turmas reais. <a href="https://mentoria.devdojo.academy" class="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">Veja turmas abertas</a>.'
        },
        demoUrl: 'https://mentoria.devdojo.academy'
      },
      {
        id: 'clinicsy',
        category: 'product',
        title: {
          en: 'Clinicsy — practice management off spreadsheets',
          pt: 'Clinicsy — fim das planilhas para home care, consultório e clínica'
        },
        shortName: {
          en: 'Clinicsy',
          pt: 'Clinicsy'
        },
        description: {
          en: 'Live multi-tenant SaaS to get home care, consultórios, and clinics off spreadsheets: smart scheduling, WhatsApp, AI-assisted clinical notes (audio, text, images), finance and sales. Fair pricing that grows with you — 14-day free trial.',
          pt: 'SaaS multi-tenant ao vivo para home care, consultório e clínica saírem da planilha: agendamento inteligente, WhatsApp, evolução com IA (áudio, texto e imagens), financeiro e vendas. Preço justo que cresce com você — 14 dias grátis.'
        },
        icon: 'chart',
        color: 'cyan',
        learnMoreUrl: '/service?service=clinicsy',
        image: 'https://clinicsy.app/favicon.ico',
        hostname: 'clinicsy.app',
        features: [
          { en: 'Smart scheduling with Google Maps travel time', pt: 'Agendamento inteligente com deslocamento no Google Maps' },
          { en: 'Public booking link for patients', pt: 'Agendamento online público para o paciente' },
          { en: 'WhatsApp reminders and confirmations', pt: 'WhatsApp para lembretes e confirmações' },
          { en: 'Clinical notes via audio, text, and images with AI', pt: 'Evolução por áudio, texto e imagens com IA' },
          { en: 'Custom anamnesis and patient dossier', pt: 'Anamnese personalizável e dossiê do paciente' },
          { en: 'Products, session packs, finance, and reports', pt: 'Produtos, pacotes de sessões, financeiro e relatórios' },
          { en: 'Multi-user permissions and per-clinic branding', pt: 'Multi-usuários, permissões e marca por clínica' },
          { en: 'LGPD isolation per clinic · 14-day free trial', pt: 'Isolamento LGPD por clínica · 14 dias grátis' }
        ],
        useCases: [
          {
            title: { en: 'Get the practice off spreadsheets', pt: 'Tirar a clínica da planilha' },
            description: {
              en: 'Agenda, finance, and clinical record in one flow — Maps, WhatsApp, and AI — instead of Excel, personal chat, and paper notes.',
              pt: 'Agenda, financeiro e prontuário no mesmo fluxo — Maps, WhatsApp e IA — em vez de Excel, WhatsApp pessoal e caderno.'
            }
          },
          {
            title: { en: 'Home care, consultório, and clinic', pt: 'Home care, consultório e clínica' },
            description: {
              en: 'The same product covers city-running home care, a single consultório, and a multi-user clinic — price listed from R$ 29.90 to R$ 50.00.',
              pt: 'O mesmo produto atende quem roda a cidade, o consultório e a clínica multi-usuário — preço listado de R$ 29,90 a R$ 50,00.'
            }
          }
        ],
        integrations: [
          { name: 'Google Maps', description: { en: 'Travel-time aware home-care scheduling', pt: 'Deslocamento no agendamento de home care' } },
          { name: 'WhatsApp', description: { en: 'Reminders and appointment confirmations', pt: 'Lembretes e confirmações de consulta' } },
          { name: 'Stripe', description: { en: 'Public trial and subscription billing', pt: 'Trial público e assinatura' } },
          { name: 'Cloudflare / Netlify', description: { en: 'Public edge at clinicsy.app', pt: 'Borda pública em clinicsy.app' } }
        ],
        quickStart: [
          { title: { en: 'Open Clinicsy', pt: 'Abrir Clinicsy' }, description: { en: 'Visit clinicsy.app', pt: 'Acesse clinicsy.app' } },
          { title: { en: 'Start the 14-day trial', pt: 'Começar os 14 dias grátis' }, description: { en: 'Create the clinic — no card required to look around', pt: 'Crie a clínica — sem cartão só para conhecer' } },
          { title: { en: 'Book the first visit', pt: 'Marcar o primeiro atendimento' }, description: { en: 'Add a patient and open the agenda', pt: 'Cadastre um paciente e abra a agenda' } }
        ],
        gettingStarted: {
          en: 'Clinicsy is our live SaaS for home care, consultórios, and clinics — get off spreadsheets. <a href="https://clinicsy.app" class="text-cyan-400 hover:underline" target="_blank" rel="noopener noreferrer">Start 14 days free at clinicsy.app</a>.',
          pt: 'Clinicsy é o nosso SaaS ao vivo para home care, consultório e clínica — sair da planilha. <a href="https://clinicsy.app" class="text-cyan-400 hover:underline" target="_blank" rel="noopener noreferrer">Comece 14 dias grátis em clinicsy.app</a>.'
        },
        demoUrl: 'https://clinicsy.app'
      },
      {
        id: 'vserver',
        category: 'product',
        title: {
          en: 'VServer — operate GPU machines',
          pt: 'VServer — operar máquinas com GPU'
        },
        shortName: {
          en: 'VServer',
          pt: 'VServer'
        },
        description: {
          en: 'Dashboard we built to operate GPU-oriented machines — local AI models or crypto mining — with real-time server monitoring at vserver.brenon.cloud.',
          pt: 'Dashboard que construímos para operar máquinas voltadas a GPU — modelos de IA local ou mineração de criptomoedas — com monitoramento em tempo real em vserver.brenon.cloud.'
        },
        icon: 'cube',
        color: 'red',
        learnMoreUrl: '/service?service=vserver',
        hostname: 'vserver.brenon.cloud',
        features: [
          { en: 'Real-time server monitoring dashboard', pt: 'Dashboard de monitoramento de servidor em tempo real' },
          { en: 'Operate machines aimed at GPU workloads', pt: 'Operar máquinas voltadas a workload em GPU' },
          { en: 'Local AI model workloads', pt: 'Workloads de modelos de IA local' },
          { en: 'Crypto mining workloads', pt: 'Workloads de mineração de criptomoedas' },
          { en: 'Public health API (v2)', pt: 'API pública de health (v2)' },
          { en: 'Authenticated metrics endpoint', pt: 'Endpoint de métricas autenticado' }
        ],
        useCases: [
          {
            title: { en: 'Run local AI on our GPUs', pt: 'Rodar IA local nas nossas GPUs' },
            description: {
              en: 'Use VServer to keep GPU boxes healthy while they serve local models — the same class of machines that already run STT/TTS stacks on the home lab.',
              pt: 'Use o VServer para manter as caixas de GPU saudáveis enquanto servem modelos locais — a mesma classe de máquina que já roda stacks de STT/TTS no lab.'
            }
          },
          {
            title: { en: 'Operate mining / GPU compute', pt: 'Operar mineração / compute de GPU' },
            description: {
              en: 'The same console is how we operate machines dedicated to GPU compute, including crypto mining, without treating them as just another Swarm service card.',
              pt: 'O mesmo console é como operamos máquinas dedicadas a compute de GPU, inclusive mineração, sem tratá-las só como mais um card de serviço Swarm.'
            }
          }
        ],
        integrations: [
          { name: 'GPU hosts', description: { en: 'NVIDIA RTX 3080 and RTX 5080 in the lab', pt: 'NVIDIA RTX 3080 e RTX 5080 no lab' } },
          { name: 'Health API', description: { en: 'Public /api/health on vserver.brenon.cloud', pt: '/api/health público em vserver.brenon.cloud' } },
          { name: 'Cloudflare', description: { en: 'Public edge at vserver.brenon.cloud', pt: 'Borda pública em vserver.brenon.cloud' } }
        ],
        quickStart: [
          { title: { en: 'Open VServer', pt: 'Abrir VServer' }, description: { en: 'Visit vserver.brenon.cloud', pt: 'Acesse vserver.brenon.cloud' } },
          { title: { en: 'Sign in', pt: 'Entrar' }, description: { en: 'The dashboard is gated; metrics need a token', pt: 'O dashboard é autenticado; métricas pedem token' } },
          { title: { en: 'Watch the host', pt: 'Acompanhar o host' }, description: { en: 'Use it to operate GPU AI or mining boxes', pt: 'Use para operar caixas de IA ou mineração' } }
        ],
        gettingStarted: {
          en: 'VServer is our console for GPU-oriented machines — local AI or mining — with live monitoring. <a href="https://vserver.brenon.cloud" class="text-red-400 hover:underline" target="_blank" rel="noopener noreferrer">Open vserver.brenon.cloud</a>.',
          pt: 'VServer é o nosso console para máquinas voltadas a GPU — IA local ou mineração — com monitoramento ao vivo. <a href="https://vserver.brenon.cloud" class="text-red-400 hover:underline" target="_blank" rel="noopener noreferrer">Abra vserver.brenon.cloud</a>.'
        },
        demoUrl: 'https://vserver.brenon.cloud'
      },
      {
        id: 'profitt',
        category: 'product',
        title: {
          en: 'Profitt — your net worth in one ledger',
          pt: 'Profitt — seu patrimônio num só livro-razão'
        },
        shortName: {
          en: 'Profitt',
          pt: 'Profitt'
        },
        description: {
          en: 'The net-worth ledger we built and operate at profitt.brenon.cloud: stocks, funds, crypto and fixed income with daily quotes, performance, balance sheet, CSV import and AI insights. Sign in with your Brenon.Cloud account.',
          pt: 'O livro-razão do patrimônio que construímos e operamos em profitt.brenon.cloud: ações, fundos, cripto e renda fixa com cotação diária, performance, balanço, importação por CSV e insights de IA. Entre com sua conta Brenon.Cloud.'
        },
        icon: 'chart',
        color: 'green',
        learnMoreUrl: '/service?service=profitt',
        hostname: 'profitt.brenon.cloud',
        features: [
          { en: 'One ledger for stocks, funds, crypto and fixed income', pt: 'Um livro-razão para ações, fundos, cripto e renda fixa' },
          { en: 'Daily closing quotes and a one-year price history', pt: 'Cotação de fechamento diária e histórico de um ano' },
          { en: 'Dashboard with net worth, allocation, top movers and income', pt: 'Painel com patrimônio, alocação, maiores altas/baixas e proventos' },
          { en: 'Performance over time and per position', pt: 'Performance no tempo e por posição' },
          { en: 'Balance sheet: assets against liabilities', pt: 'Balanço patrimonial: ativos contra dívidas' },
          { en: 'AI insights on the portfolio', pt: 'Insights de IA sobre a carteira' },
          { en: 'CSV import and quick text entry (e.g. “Comprei 0.5 BTC”)', pt: 'Importação por CSV e entrada rápida por texto (ex.: “Comprei 0.5 BTC”)' },
          { en: 'Display in BRL, USD or EUR · compound-interest calculator', pt: 'Exibição em BRL, USD ou EUR · calculadora de juros compostos' }
        ],
        useCases: [
          {
            title: { en: 'One book for stocks, crypto, and funds', pt: 'Uma carteira para ações, cripto e fundos' },
            description: {
              en: 'See total value, allocation, top movers, and results instead of spreading the same positions across broker apps and spreadsheets.',
              pt: 'Veja valor total, alocação, maiores altas/baixas e resultado em vez de espalhar as mesmas posições entre corretoras e planilhas.'
            }
          },
          {
            title: { en: 'Know what you actually own', pt: 'Saber o que você realmente tem' },
            description: {
              en: 'Set liabilities against assets in the balance sheet, follow dividends month by month, and ask the AI for a reading of the portfolio.',
              pt: 'Ponha as dívidas ao lado dos ativos no balanço, acompanhe os proventos mês a mês e peça à IA uma leitura da carteira.'
            }
          }
        ],
        integrations: [
          { name: 'Authentik', description: { en: 'Sign in with your Brenon.Cloud account', pt: 'Entrar com sua conta Brenon.Cloud' } },
          { name: 'Market data', description: { en: 'Daily closing quotes and exchange rates', pt: 'Cotações de fechamento e câmbio diários' } },
          { name: 'Docker Swarm', description: { en: 'Go API, Nuxt web app and PostgreSQL on the home Swarm', pt: 'API em Go, web em Nuxt e PostgreSQL no Swarm home' } }
        ],
        quickStart: [
          { title: { en: 'Open Profitt', pt: 'Abrir o Profitt' }, description: { en: 'Visit profitt.brenon.cloud', pt: 'Acesse profitt.brenon.cloud' } },
          { title: { en: 'Sign in with Brenon.Cloud', pt: 'Entrar com Brenon.Cloud' }, description: { en: 'The same account as the console', pt: 'A mesma conta do console' } },
          { title: { en: 'Add the first position', pt: 'Adicionar a primeira posição' }, description: { en: 'Type it, describe the trade, or import a CSV', pt: 'Cadastre, descreva a operação ou importe um CSV' } }
        ],
        gettingStarted: {
          en: 'Profitt is the net-worth ledger we built and operate — positions with daily quotes, performance, balance sheet and AI insights. <a href="https://profitt.brenon.cloud" class="text-green-400 hover:underline" target="_blank" rel="noopener noreferrer">Open Profitt</a>.',
          pt: 'Profitt é o livro-razão do patrimônio que construímos e operamos — posições com cotação diária, performance, balanço e insights de IA. <a href="https://profitt.brenon.cloud" class="text-green-400 hover:underline" target="_blank" rel="noopener noreferrer">Abra o Profitt</a>.'
        },
        demoUrl: 'https://profitt.brenon.cloud'
      },
      {
        id: 'analytics',
        category: 'platform',
        title: {
          en: 'Analytics — page views and referrals in Umami',
          pt: 'Analytics — visitas e origens no Umami'
        },
        shortName: {
          en: 'Analytics',
          pt: 'Analytics'
        },
        cardDescription: {
          en: 'Which articles still draw readers after launch? Umami shows page views and traffic sources on our own dashboard.',
          pt: 'Quais artigos continuam recebendo visitas depois do lançamento? O Umami mostra páginas e origens de tráfego no nosso próprio painel.'
        },
        description: {
          en: 'A reader finding an old article through search tells us which topics still matter. Each product has its own space in Umami, so we can compare periods without mixing blog readers with app visitors.',
          pt: 'Quando alguém encontra um artigo antigo pela busca, a visita ajuda a mostrar quais assuntos continuam úteis. Cada produto tem seu espaço no Umami, para que a equipe possa comparar períodos sem misturar o público do blog com o de um aplicativo.'
        },
        icon: 'chart',
        color: 'purple',
        learnMoreUrl: '/service?service=analytics',
        image: 'https://avatars.githubusercontent.com/u/105618662?v=4',
        hostname: 'analytics.brenon.cloud',
        features: [
          { en: 'Page views by path, period and referrer', pt: 'Visualizações por página, período e origem' },
          { en: 'Separate sites for each product in one Umami instance', pt: 'Sites separados por produto na mesma instância do Umami' },
          { en: 'Cookie-free tracking that respects Do Not Track on this site', pt: 'Medição sem cookies e com suporte a Do Not Track neste site' }
        ],
        useCases: [
          {
            title: { en: 'A visit to the blog', pt: 'Uma visita ao blog' },
            description: {
              en: 'When a blog link contains campaign parameters, this site sends only the page path to Umami. The article can be identified by that path.',
              pt: 'Se um link do blog incluir parâmetros de campanha, o site envia ao Umami apenas o caminho da página. O título do artigo pode ser identificado pelo endereço.'
            }
          },
          {
            title: { en: 'Where did readers come from?', pt: 'De onde vieram os leitores?' },
            description: {
              en: 'The dashboard compares referrals from search and other websites when the browser provides that information.',
              pt: 'O painel permite comparar acessos vindos de buscas e de outros sites quando o navegador informa a origem.'
            }
          }
        ],
        integrations: [
          { name: 'Authentik', description: { en: 'SSO gate for the dashboard', pt: 'Portão SSO do painel' } },
          { name: 'Profitt', description: { en: 'First product measured', pt: 'Primeiro produto medido' } },
          { name: 'Docker Swarm', description: { en: 'Umami and PostgreSQL stack', pt: 'Stack Umami e PostgreSQL' } },
          { name: 'Cloudflare', description: { en: 'Edge at analytics.brenon.cloud', pt: 'Borda em analytics.brenon.cloud' } }
        ],
        quickStart: [
          {
            title: { en: 'Choose a site', pt: 'Escolher o site' },
            description: {
              en: 'Select the product to analyze.',
              pt: 'Selecione o produto que deseja analisar.'
            }
          },
          {
            title: { en: 'Set a date range', pt: 'Definir o período' },
            description: {
              en: 'Compare launch week with the following weeks.',
              pt: 'Compare a semana de lançamento com as semanas seguintes.'
            }
          },
          {
            title: { en: 'Review sources', pt: 'Examinar as origens' },
            description: {
              en: 'Check which pages drew traffic from each source.',
              pt: 'Confira quais páginas receberam visitas de cada origem.'
            }
          }
        ],
        gettingStarted: {
          en: 'Staff use the internal Umami dashboard to read reports.',
          pt: 'A equipe consulta os relatórios pelo painel interno do Umami.'
        },
        demoUrl: 'https://analytics.brenon.cloud'
      },
      {
        id: 'draw',
        category: 'platform',
        title: {
          en: 'Draw — an Excalidraw whiteboard',
          pt: 'Draw — quadro de desenho com Excalidraw'
        },
        shortName: {
          en: 'Draw',
          pt: 'Draw'
        },
        cardDescription: {
          en: 'Sketch a request path, mark the point of failure and export the diagram for your team. A Free account opens Draw.',
          pt: 'Desenhe o caminho de uma requisição, marque onde ela falhou e exporte o esquema para a equipe. O Draw abre com a conta Free.'
        },
        description: {
          en: 'A request left the app and never reached the database. Where do you look? In Draw you can sketch the browser, Kong, the API and the database on one board and mark the last step that responded.',
          pt: 'Uma chamada saiu do aplicativo e nunca chegou ao banco. Onde procurar? No Draw, você pode colocar o navegador, o Kong, a API e o banco no mesmo quadro e marcar o último trecho que respondeu.'
        },
        icon: 'workflow',
        color: 'cyan',
        learnMoreUrl: '/service?service=draw',
        image: 'https://draw.brenon.cloud/favicon.ico',
        hostname: 'draw.brenon.cloud',
        features: [
          { en: 'Shapes, arrows, text and freehand drawing', pt: 'Formas, setas, texto e desenho à mão livre' },
          { en: 'Browser whiteboard with Brenon.Cloud sign-in', pt: 'Quadro no navegador com a conta Brenon.Cloud' },
          { en: 'PNG and SVG export', pt: 'Exportação em PNG e SVG' }
        ],
        useCases: [
          {
            title: { en: 'Architecture review', pt: 'Revisão de arquitetura' },
            description: {
              en: 'Sketch deployments above the user request path. That makes it easier to explain why Portainer handles releases while Kong serves requests.',
              pt: 'Desenhe o fluxo de publicação acima do tráfego de usuários. Fica mais fácil explicar por que o Portainer participa da atualização e o Kong atende as chamadas.'
            }
          },
          {
            title: { en: 'A lesson on queues', pt: 'Uma aula sobre filas' },
            description: {
              en: 'In a mentoring session, draw one card per job. Move cards between the queue and execution slots to show what happens when all slots are busy.',
              pt: 'Na mentoria, represente cada tarefa com um cartão. Mova os cartões entre a fila e os espaços de execução para mostrar o que acontece quando todas as vagas estão ocupadas.'
            }
          }
        ],
        integrations: [
          { name: 'Authentik', description: { en: 'SSO for any logged-in Brenon.Cloud account', pt: 'SSO para qualquer conta logada no Brenon.Cloud' } },
          { name: 'Docker Swarm', description: { en: 'Containerized Excalidraw stack', pt: 'Stack Excalidraw containerizada' } },
          { name: 'Cloudflare', description: { en: 'Edge at draw.brenon.cloud', pt: 'Borda em draw.brenon.cloud' } }
        ],
        quickStart: [
          {
            title: { en: 'Open the board', pt: 'Abrir o quadro' },
            description: {
              en: 'Choose Draw in the console.',
              pt: 'Escolha Draw no console.'
            }
          },
          {
            title: { en: 'Sketch a flow', pt: 'Traçar o fluxo' },
            description: {
              en: 'Draw a box for each service and label the arrows with what they carry.',
              pt: 'Use uma caixa por serviço e escreva nas setas o que circula entre eles.'
            }
          },
          {
            title: { en: 'Export the drawing', pt: 'Exportar o desenho' },
            description: {
              en: 'Choose PNG for a message or SVG for documentation.',
              pt: 'Escolha PNG para uma mensagem ou SVG para a documentação.'
            }
          }
        ],
        gettingStarted: {
          en: 'Draw is available on every Brenon.Cloud plan, including Free.',
          pt: 'Você pode abrir o Draw em qualquer plano da Brenon.Cloud, inclusive o Free.'
        },
        demoUrl: 'https://draw.brenon.cloud'
      },
      ...moreServices
    ].map(service => ({ ...service, ...serviceDiagrams[service.id] }))
  }
}

// Export singleton instance
export const servicesApi = new ServicesApiClient()
