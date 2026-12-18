---
title: O console da Brenon Cloud — uma aula prática de system design
description: Por trás de Octamap, BR Atlas, SolarMap, Tiballz e Hermes existe uma plataforma só. Este é o tour pelo console, pela identidade, pela autorização, pela cobrança e pelo loop de entrega, com os diagramas e os padrões de system design que deixam a gente lançar e mudar produto sem derrubar quem está usando.
date: 2026-12-18
author: Brenon Araujo
tags: [brenon-cloud, console, system-design, plataforma, authentik, stripe, docker-swarm, deploy, arquitetura]
cover: /images/blog/console-brenon-cloud-cover.svg
coverFallback: /images/blog/console-brenon-cloud-cover.svg
---

# O console da Brenon Cloud

Nos últimos meses saíram daqui o [Octamap](/blog/octamap-como-nasceu), o [SolarMap e o BR Atlas](/blog/solarmap-e-br-atlas), o Tiballz em 3D e as instâncias Hermes do plano pago. Cada um é um produto diferente, com público diferente. Nenhum deles precisou inventar login, cobrança, permissão ou deploy.

Tudo isso mora numa plataforma só, e a porta de entrada dela é o **console**, em [console.brenon.cloud](https://console.brenon.cloud).

Este post é um tour pelo console e pela estrutura por trás dele. Mas é também uma aula prática de system design: cada parte vem com o diagrama de como funciona e com o padrão que está sendo aplicado ali, num sistema que está no ar e que você pode abrir agora.

---

## O mapa geral

Antes dos detalhes, a foto inteira.

```mermaid
flowchart TB
  U[Pessoa no navegador ou app] --> NET[Site e blog na Netlify]
  U --> CF[Borda da Cloudflare] --> T[Túnel]
  T --> CON
  T --> PRD
  subgraph LAB [Lab em casa]
    CON[Console] --> CTL[Control plane]
    CTL --> DB[(Banco do control plane)]
    CON --> IDP[Authentik]
    PRD[Produtos] --> IDP
    CTL --> IDP
  end
  CTL --> STR[Stripe]
```

Algumas decisões já aparecem aqui:

- **O site da empresa fica fora do lab.** Se o lab cair, o blog e a página de produtos continuam no ar.
- **Nenhuma porta aberta em casa.** Todo tráfego entra pelo túnel da Cloudflare, que é aberto de dentro do lab para fora. Os conectores do túnel rodam em mais de um nó, então o lab não depende de uma máquina só para ser alcançado.
- **Um provedor de identidade para tudo.** Console, control plane e produtos falam com o mesmo Authentik.
- **Dentro do lab, tudo roda em Docker Swarm, em três máquinas.**

> **Lição de system design:** desenhe primeiro as fronteiras. Saber o que fica dentro e o que fica fora do seu sistema (site, borda, pagamento) decide o que cai junto quando algo dá errado.

---

## Para que serve o console

Pense no console da AWS, numa escala de casa. Você entra uma vez e encontra:

- **Os seus serviços.** Cada tile é um serviço que a sua conta pode abrir. Quem é Free vê Draw, Akash Console Air, MinIO, SolarMap, BR Atlas, Tiballz, Profitt e OficinaCloud. Quem assina Basic ou Pro vê também a sua instância Hermes. A equipe vê as ferramentas de operação.
- **A sua conta e o seu plano.** Free, Basic (R$ 29,90/mês) ou Pro (R$ 79,90/mês), com a assinatura gerenciada ali mesmo.
- **O seu Hermes.** No plano pago você ganha uma instância do agente só sua, com disco próprio, e conversa com ela pelo dock do console, por chat ou por terminal.
- **Detalhes de cada serviço**, com o último acesso, favoritos e notificações.

O console é uma **casca**. Ele não guarda dado de produto e não fica no caminho de nenhum produto. Tudo o que vem a seguir decorre disso.

---

## Control plane e data plane

A ideia mais importante que a AWS publica sobre confiabilidade, aplicada aqui.

| | Control plane | Data plane |
|---|---|---|
| O que faz | criar, mudar, apagar, listar | a função do que já existe |
| Exemplos aqui | abrir o console, mudar o catálogo, assinar um plano, criar uma instância Hermes | usar o Octamap, jogar uma partida, conversar com o seu Hermes, abrir o Draw |
| Se cair | "não consigo mudar nada agora" | "o que eu usava parou" |

```mermaid
flowchart LR
  I[Identidade] --> CP["Control plane: console, catálogo, cobrança, deploy"]
  I --> DP["Data plane: Octamap, BR Atlas, SolarMap, Tiballz, Hermes"]
  CP -. configura .-> DP
```

A seta do control plane para o data plane é tracejada de propósito: ele **configura**, mas não fica no caminho de cada requisição. Um produto que já está rodando não pergunta nada ao console para atender você.

Isso é verificável. A plataforma tem um teste de **estabilidade estática**:

```mermaid
sequenceDiagram
  participant Op as Operação
  participant Con as Console
  participant H as Instância Hermes existente
  participant N as Instância nova
  Op->>Con: derruba o console
  Op->>H: saúde e chat
  H-->>Op: continua respondendo
  Op->>N: tenta criar
  N-->>Op: pode falhar, e tudo bem
  Op->>Con: sobe o console de volta
```

Se a instância existente parar quando o console cai, é defeito de desenho, e a gente corrige o desenho.

> **Lição de system design:** separe o caminho que muda o sistema do caminho que entrega o serviço, e dê ao segundo uma meta de disponibilidade maior. Depois prove com um teste que o segundo não depende do primeiro em tempo de execução.

---

## Autenticação: um login para a casa inteira

Existe um provedor de identidade só, o [Authentik](/blog/authentik-sso-on-brenon-cloud). Todos os produtos falam com ele por OpenID Connect. Você cria a conta uma vez, com e-mail ou entrando com Google ou X, e a mesma conta abre o console e os produtos.

O que acontece quando você abre o console:

```mermaid
sequenceDiagram
  participant P as Pessoa
  participant C as Console
  participant A as Authentik
  participant K as Control plane
  P->>C: abre console.brenon.cloud
  C->>A: redireciona para login com PKCE
  A-->>P: tela de login, Google ou X
  P->>A: entra
  A-->>C: código de autorização
  C->>A: troca o código pelo token
  A-->>C: token com os grupos da conta
  C->>K: pede o catálogo
  K-->>C: serviços e quem pode ver cada um
  C-->>P: tiles filtrados pelos seus grupos
```

Duas regras simples completam o quadro:

- **O que é público continua público.** O site, o blog, os jogos e a página de status não pedem login.
- **Ferramenta interna fica atrás de porta.** Os painéis de operação têm um proxy de autenticação na frente. Sem sessão e sem o grupo certo, nem a tela de login do serviço aparece.

O Authentik também segue a regra de control e data plane: se ele ficar fora, logins novos falham, mas quem já está com a sessão aberta continua usando.

> **Lição de system design:** centralize a identidade e distribua a verificação. Cada serviço valida o token sozinho; ninguém guarda senha além do provedor.

---

## Autorização: quem vê e quem entra

Permissão aqui é grupo. Free, Basic e Pro são grupos. Equipe de operação é grupo. Nenhum produto decide sozinho quem pode o quê.

O **control plane** guarda o registro de cada serviço da casa: nome, endereço, descrição em português e inglês, e duas listas que não se confundem:

1. **Quem vê** o tile no console.
2. **Quem consegue entrar** pelo login único.

```mermaid
flowchart TB
  R[Registro do serviço no control plane] --> V[Quem vê]
  R --> E[Quem entra]
  V --> CON[Console mostra ou esconde o tile]
  E --> PUB[Publicar]
  PUB --> AK[Authentik passa a aceitar só esses grupos]
  AK --> GATE{Login no serviço}
  GATE -- grupo certo --> OK[Entra]
  GATE -- grupo errado --> NO[Barrado]
```

A segurança está na segunda lista, não na primeira. Esconder um tile é experiência de uso. Quem barra de verdade é o Authentik, que só deixa autorizar o aplicativo quem está nos grupos publicados. Se alguém digitar o endereço de uma ferramenta interna, o tile escondido não importa: o login recusa.

Três regras sustentam isso:

- **Negado por padrão.** "Qualquer conta" vale para ver um tile, nunca para entrar num serviço.
- **Publicar é convergir.** Ao publicar, o control plane escreve no Authentik a lista inteira de grupos permitidos e remove o que sobrou. Não há permissão esquecida de uma configuração antiga.
- **Fonte única.** O console nunca inventa tile. Se não está no registro, não aparece.

E se o control plane estiver fora? O console tem um catálogo de reserva embutido e continua abrindo, com os serviços conhecidos. Você perde novidades, não o acesso.

> **Lição de system design:** não confunda visibilidade com autorização. A interface esconde; a fronteira barra. E quando a fonte da verdade sai do ar, degrade com elegância em vez de quebrar.

---

## Cobrança: o pagamento só escreve um grupo

A cobrança usa o Stripe, com uma conta separada por produto. O fluxo:

```mermaid
sequenceDiagram
  participant P as Pessoa
  participant C as Console
  participant K as Control plane
  participant S as Stripe
  participant A as Authentik
  P->>C: escolhe Basic ou Pro
  C->>K: pede um checkout
  K->>S: cria a sessão de pagamento
  S-->>P: página de pagamento
  P->>S: paga
  S->>K: evento assinado
  K->>K: confere a assinatura e guarda o plano
  K->>A: coloca a conta nos grupos do plano
  K-->>P: e-mail de boas-vindas
  C->>K: qual é o meu plano
  K-->>C: Basic ativo
  C-->>P: plano novo e o Hermes liberado
```

Detalhes que fazem diferença:

- **Todo evento do Stripe é verificado pela assinatura** antes de qualquer coisa. Evento sem assinatura válida é recusado.
- **O plano é aplicado como estado final, não como incremento.** O control plane calcula os grupos que aquele plano deve ter e deixa a conta exatamente assim. Se o Stripe reenviar o mesmo evento, o resultado é o mesmo. Se a assinatura for cancelada ou mudar de plano, o mesmo cálculo tira os grupos que não valem mais.
- **Falhou, o Stripe tenta de novo.** Se algo der errado no meio, o control plane responde erro e o Stripe reenvia mais tarde.
- **O console lembra o seu plano por 24 horas.** A primeira tela já aparece com o plano certo, sem esperar a rede, e o cache é renovado logo depois de um pagamento.

O pagamento não cria um segundo catálogo, não mexe em produto e não precisa de deploy. Ele só muda a que grupos você pertence. A instância Hermes você cria no próprio console, com o disco do plano.

> **Lição de system design:** trate eventos externos como não confiáveis e repetíveis. Verifique a origem, aplique o estado desejado em vez de somar mudanças, e deixe o remetente tentar de novo.

---

## Como um serviço entra no console

O BR Atlas, o SolarMap e o Tiballz entraram pelo mesmo caminho:

```mermaid
flowchart LR
  subgraph S1 [1. Rodar]
    direction TB
    A[Imagem versionada] --> B[Stack com healthcheck] --> C[Hostname no túnel]
  end
  subgraph S2 [2. Entrar]
    direction TB
    D[Aplicativo no Authentik] --> E[Registro no control plane] --> F[Tile no console]
  end
  subgraph S3 [3. Observar]
    direction TB
    G[Monitor de saúde] --> H[Medição de uso]
  end
  S1 --> S2 --> S3
```

1. **Imagem versionada.** O código vira uma imagem de contêiner no registro do GitHub, com tag de versão.
2. **Stack no cluster.** O serviço sobe como stack no nosso Docker Swarm, com healthcheck.
3. **Endereço público.** Um hostname novo no túnel da Cloudflare.
4. **Login.** Um aplicativo no Authentik, reaproveitando a identidade da casa.
5. **Registro.** Uma entrada no control plane diz quem vê e quem entra. O tile aparece no console na hora, sem deploy do console.
6. **Olhos.** Medição de uso no nosso Umami e um monitor no healthcheck, que avisa se o serviço cair.

> **Lição de system design:** transforme o onboarding em contrato. Quando todo serviço entra pelos mesmos seis passos, a plataforma escala em produtos sem escalar em exceções.

---

## O loop de entrega

Lançar é a parte fácil. Mudar todo dia sem quebrar é o que importa. Este é o loop que toda mudança percorre:

```mermaid
flowchart TB
  subgraph CI [1. Integração]
    direction LR
    A[Branch] --> B[PR com CI e preview] --> C[Revisão e testes] --> D[Merge com Conventional Commits]
  end
  subgraph CD [2. Entrega]
    direction LR
    E[Tag e release] --> F[Build, smoke e varredura] --> G[Imagem no registro] --> H[Webhook no Portainer]
  end
  subgraph RUN [3. Produção]
    direction LR
    I[Swarm troca a versão] --> J{Saudável?}
    J -- sim --> K[No ar]
    J -- não --> L[Rollback automático]
  end
  subgraph OBS [4. Observação]
    direction LR
    M[Monitores de saúde] --> N[Medição de uso] --> O[Alertas]
  end
  CI --> CD --> RUN --> OBS
```

O que cada etapa garante:

- **Preview antes do merge.** Cada PR ganha um ambiente de pré-visualização para olhar a mudança funcionando.
- **Versão nasce do merge.** Título `feat` ou `fix` no padrão Conventional Commits gera tag e release. Ninguém escolhe número de versão na mão.
- **Artefato imutável.** A imagem é construída uma vez, testada e varrida. O que vai para produção é exatamente o que foi testado.
- **Deploy só depois do registro.** O webhook só é chamado quando a imagem já está publicada. O Portainer puxa aquela versão, não "a mais recente".
- **Voltar atrás é fixar a tag anterior** e chamar o mesmo webhook.
- **A infraestrutura também passa pelo loop.** As stacks de apoio, como o túnel e o próprio Authentik, vivem em git; um push na pasta de uma stack dispara o deploy dela.

Dentro do cluster, a troca de versão segue uma máquina de estados simples:

```mermaid
stateDiagram-v2
  [*] --> Rodando: versão atual
  Rodando --> Subindo: nova versão publicada
  Subindo --> Saudável: healthcheck passa
  Subindo --> Revertendo: healthcheck falha
  Saudável --> Rodando: versão antiga sai
  Revertendo --> Rodando: versão antiga volta
```

Onde o serviço permite, o contêiner novo sobe **antes** de o antigo sair, e quem está usando não percebe. Onde não permite, como no próprio console, a troca leva alguns segundos fora do ar. O console é control plane e foi desenhado para poder piscar; os produtos não piscam junto, porque não dependem dele.

O que os monitores e a medição de uso mostram vira a próxima mudança, e o loop recomeça. Fora dele, uma vigilância diária procura vulnerabilidades em tudo o que roda no lab e avisa quando alguma imagem fica para trás.

> **Lição de system design:** a velocidade vem da segurança, não do contrário. Artefato imutável, porta de saúde e rollback automático são o que deixam fazer deploy numa terça à tarde sem medo.

---

## O que a gente não finge

É um lab em casa, com três máquinas, não uma região da AWS. Não há três zonas de disponibilidade no porão, e a gente não desenha como se houvesse. Um defeito de hardware pode derrubar mais coisa do que derrubaria numa nuvem grande.

É também por isso que os padrões acima importam tanto. Num ambiente com pouca redundância física, a disciplina de software é o que limita o estrago:

| Padrão | Onde aparece aqui |
|---|---|
| Separar control plane de data plane | console, catálogo e cobrança fora do caminho dos produtos |
| Estabilidade estática | produto existente não depende do console para rodar |
| Fonte única da verdade | o registro do control plane alimenta console e Authentik |
| Negado por padrão | entrar num serviço exige grupo publicado |
| Visibilidade não é autorização | o console esconde, o Authentik barra |
| Degradação elegante | catálogo de reserva e plano em cache |
| Eventos verificados e estado convergente | webhook do Stripe assinado, plano aplicado como estado final |
| Artefato imutável e versionado | imagem com tag, testada uma vez |
| Deploy com porta de saúde | healthcheck e rollback automático |
| Infraestrutura como código | stacks de apoio em git, deploy no push |
| Fronteiras claras | site fora do lab, borda na Cloudflare, nenhuma porta aberta |

---

## Experimente

1. Crie a sua conta grátis e entre em [console.brenon.cloud](https://console.brenon.cloud).
2. Abra os serviços do plano Free: SolarMap, BR Atlas, Tiballz, Profitt, OficinaCloud, Draw, Akash Console Air.
3. Se quiser o seu próprio agente, assine o Basic ou o Pro e encontre o Hermes no dock.

Na [página inicial](/#products) cada produto e serviço mostra se é público, free tier, Basic e Pro, ou somente interno.

---

## Links

- **[console.brenon.cloud](https://console.brenon.cloud)**: o console.
- **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: a especificação e a arquitetura da plataforma, em aberto.
- **[Authentik na Brenon Cloud](/blog/authentik-sso-on-brenon-cloud)**: como o login único foi montado.
- **[Quanto custa rodar a sua própria cloud](/blog/how-much-to-run-your-own-cloud)**: o hardware e a conta.
