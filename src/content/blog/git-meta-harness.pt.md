---
title: git-meta-harness — Do Loop Engineering a um Time que Entrega
description: O git-meta-harness junta o que a gente aprendeu com SDD, SPDD e loop engineering num framework que monta, sob demanda, um harness de entrega para cada projeto. Agentes de discovery e de delivery, GitHub como memória, e um ciclo real contado da spec ao release, com o que quebrou no caminho.
date: 2026-08-27
author: Brenon Araujo
tags: [ai, agentic, sdd, spdd, loop-engineering, meta-harness, hermes, github, autonomous-agents]
cover: /images/blog/git-meta-harness-cover.svg
coverFallback: /images/blog/git-meta-harness-cover.svg
---

# git-meta-harness — Do Loop Engineering a um Time que Entrega

> **Versão 2 deste post, de 22 de dezembro de 2026.** O texto passou por uma revisão completa: foi reescrito do começo ao fim para explicar melhor o conceito, e agora inclui a v1.16 do framework e os projetos que nasceram depois da primeira versão, de agosto.

O **git-meta-harness** junta o que a gente aprendeu até hoje com SDD, SPDD e loop engineering num framework só. Você entrega uma spec, ou um repositório que já existe, e ele monta ali dentro um **harness de entrega** feito para aquele projeto: agentes de discovery que decidem o que construir, agentes de delivery que constroem e verificam, e o GitHub guardando cada passo. Esse time roda o ciclo inteiro, da ideia ao release, e recomeça.

No post de [Loop Engineering Agentico](/blog/agentic-loop-engineering) a gente mostrou o loop funcionando. Só que ele tinha sido montado à mão. No projeto seguinte, era tudo de novo: escolher a stack, escrever os papéis, ligar a CI, inventar labels, explicar para o agente que teste verde não é release. O git-meta-harness existe para que montar o loop seja um comando.

Este post explica como ele funciona e depois acompanha um projeto real, o Canteiro, da spec até a última fase fechada, incluindo o que deu errado.

---

## Três palavras antes de começar

- **Harness** é tudo o que fica em volta do modelo para o trabalho sair direito: papéis, contexto, ferramentas, verificações e a regra de quando parar.
- **Loop** é o harness em movimento: descobrir, planejar, executar, verificar, publicar, repetir.
- **Meta-harness** é o que fabrica harnesses. Você descreve o projeto e ele monta o harness daquele projeto.

```mermaid
flowchart LR
  IN[Spec ou repositório existente] --> MH[git-meta-harness]
  MH --> A[Harness do Mandaí]
  MH --> B[Harness do Canteiro]
  MH --> C[Harness da Clinicsy]
  A --> LA((loop))
  B --> LB((loop))
  C --> LC((loop))
```

O framework é um só. Cada projeto recebe um harness diferente, e cada harness roda o seu próprio loop.

---

## O que cada técnica deixou

SDD, SPDD e loop engineering costumam aparecer como alternativas. Na prática, cada uma resolveu um pedaço e deixou outro em aberto:

| Técnica | O que a gente aprendeu | O que ficava em aberto | Onde isso vive no git-meta-harness |
|---|---|---|---|
| **SDD** | A spec é o contrato. O agente preenche ambiguidade com invenção. | Quem escreve a spec, e o que acontece depois do código | `docs/SPEC.md` é a entrada de tudo |
| **SPDD** | Um produto precisa de uma cadeia: problema, critérios de aceite, arquitetura, fatias. Cada fase pede um especialista. | Documento bom não garante entrega | Agentes de **discovery**, escrevendo nas issues |
| **Loop engineering** | O gargalo é quem verifica. Repetir com boa verificação vale mais que acertar de primeira. | O loop era montado à mão em cada projeto | Agentes de **delivery**, sensores e o ciclo automático |

Encaixadas, elas formam uma linha contínua. SDD dá a entrada, SPDD dá o discovery, loop engineering dá o delivery e o caminho de volta. O git-meta-harness é esse encaixe escrito em arquivos, versionado em git e pronto para ser instanciado.

---

## Como um harness nasce

```bash
gmh seed meu-app --spec ./SPEC.md --github voce/meu-app
```

Esse comando deixa o repositório com um time pronto para trabalhar:

1. a spec em `docs/SPEC.md`;
2. a pasta `harness/`, com papéis, fluxo, regras e verificações;
3. um **especialista de domínio criado para aquele produto**, a partir da spec;
4. a CI adequada à stack;
5. as labels e a issue inicial no GitHub;
6. o loop agendado, que acorda o time sozinho.

A partir daí, a conversa que criou o projeto acabou. O trabalho segue pelas issues.

### O que é fixo e o que muda

O processo é sempre o mesmo: uma issue, uma branch, um PR, verificação antes do merge e decisão registrada. O resto se adapta ao projeto, e é isso que "sob demanda" quer dizer aqui. Quatro harnesses que saíram do mesmo framework:

| | [Mandaí](https://github.com/brenonaraujo/mandai-v2) | [Canteiro](https://github.com/brenonaraujo/canteiro) | [home.cloud](https://github.com/brenonaraujo/home.cloud) | [Clinicsy](https://clinicsy.app) |
|---|---|---|---|---|
| **Produto** | compra coletiva | aluguel de ferramentas e máquinas | a plataforma da nossa cloud | gestão de clínicas |
| **Ponto de partida** | repositório vazio | repositório vazio | spec e arquitetura | produto no ar, com clientes |
| **Especialista** | compra coletiva de bairro | aluguel entre pessoas | plataforma e console | rotina de clínica e LGPD |
| **Stack** | Go e Nuxt | Go e Nuxt | Vue e Go | Next.js e Firebase |
| **Onde os agentes rodam** | Hermes | Hermes | Hermes | Claude Code |
| **Quem libera o merge** | uma pessoa | o QA, por decisão do dono | uma pessoa | uma pessoa, PR por PR |

A Clinicsy guarda dado de saúde, então o time dela ganhou um papel que o framework não traz: segurança. O Canteiro era um laboratório, então o dono abriu mão de aprovar cada merge. São decisões do projeto, escritas em `harness/PROJECT.md`, que vence o padrão do framework quando os dois divergem.

---

## Discovery e delivery

O time tem duas metades e um coordenador. O `team-manager` lê o estado do projeto, decide o próximo passo e chama quem precisa entrar. Ele não escreve código.

```mermaid
flowchart TB
  IN[Spec, ideia ou código existente] --> TM[team-manager]
  TM --> DISC
  subgraph DISC [Discovery: o que construir]
    direction LR
    DE[domain-expert do projeto] --> SA[solutions-architect]
  end
  DISC -->|issue pronta para construir| DELI
  subgraph DELI [Delivery: construir e provar]
    direction LR
    B[backend e frontend] --> QA[quality-assurance]
    QA --> OPS[devops]
  end
  DELI --> REL[Release]
  DELI --> NOVA[O que faltou vira issue nova e volta ao team-manager]
```

**Discovery** transforma intenção em trabalho executável:

- O `domain-expert` escreve o comportamento esperado, os critérios de aceite e os casos de borda, na língua do negócio. Não escolhe tela nem tabela.
- O `solutions-architect` define o que "pronto" significa tecnicamente, os riscos e as decisões de arquitetura.

Se o projeto já existe e não tem spec, o discovery começa antes: o time lê o código e o histórico e escreve a spec, marcando cada afirmação como **confirmada**, **inferida** ou **lacuna**. Uma pessoa resolve as dúvidas antes de qualquer feature.

**Delivery** transforma a issue pronta em software no ar:

- `backend-engineer` e `frontend-engineer` implementam e abrem o PR.
- `quality-assurance` tenta reprovar. Sobe o sistema e testa o comportamento, sem confiar no relato de quem construiu.
- `devops-engineer` cuida do pipeline e da infraestrutura.

Nem toda issue passa por todo mundo. O tipo dela define o caminho:

| Tipo da issue | Caminho |
|---|---|
| Feature | domain-expert → architect → builder → QA |
| Técnica ou dívida | architect → builder → QA |
| Infraestrutura | architect → devops → QA |
| Bug | domain-expert ou architect, conforme a causa → builder → QA |

---

## O loop, de ponta a ponta

Toda feature percorre os mesmos estados, e cada estado é uma label no GitHub:

```mermaid
stateDiagram-v2
  [*] --> triage
  triage --> refined: critérios de aceite
  refined --> ready: definição de pronto
  ready --> in_progress: branch criada
  in_progress --> in_review: PR aberto
  in_review --> qa: sensores verdes
  in_review --> in_progress: reprovado
  qa --> done: validado e mergeado
  qa --> in_progress: recusado
  done --> [*]
```

O GitHub é a memória do time. A issue guarda o contexto e as decisões, a label diz em que ponto o trabalho está, o PR é a entrega e o Actions roda as verificações. Se um agente morrer no meio, o próximo lê a issue e continua. Nada depende do histórico de um chat.

**O que faz o loop girar.** No Hermes, um agendamento acorda o `team-manager` a cada dois minutos. Ele lê issues e PRs, move o que pode ser movido, chama o próximo agente e sai. Um segundo agendamento, a cada cinco minutos, confere se o primeiro continua vivo. No Claude Code o contrato é o mesmo, mas o framework ainda não instala esse despertador.

**O que faz o loop parar.** São 15 sensores: lint, vulnerabilidade, testes, contrato de API, imagem, carga e outros. Alguns vigiam o próprio processo. O sensor 13, por exemplo, impede que uma feature comece a ser construída sem critérios de aceite e definição de pronto registrados na issue. Uma issue só fecha com os sensores obrigatórios verdes e a aprovação de quem o projeto definiu.

---

## Um ciclo inteiro: o Canteiro

O [Canteiro](https://github.com/brenonaraujo/canteiro) é um marketplace de aluguel de ferramentas e máquinas entre pessoas, com reserva, pagamento, caução e cobrança de avaria. O repositório é público, então dá para conferir tudo o que vem a seguir.

| Tempo | O que aconteceu |
|---|---|
| 0 | [Issue #1](https://github.com/brenonaraujo/canteiro/issues/1) aberta com a spec |
| 8 min | o `domain-expert-canteiro` publica o refinamento |
| 17 min | o `solutions-architect` publica a definição de pronto |
| 22 min | o `team-manager` abre sete fases, da fundação à avaliação |
| 13 h | primeira fase mergeada |
| 48 h | reserva e pagamento mergeados |
| menos de 60 h | as sete fases fechadas |

### O PR verde que não funcionava

A parte mais interessante está na [issue #5](https://github.com/brenonaraujo/canteiro/issues/5), de reserva e pagamento.

O builder avisou que estava pronto. O `team-manager` conferiu e o lint estava vermelho, então devolveu. O builder corrigiu e a CI ficou toda verde. Aí o QA subiu o sistema e chamou as rotas novas: **erro 500 ou 404 em todas**. O código existia e passava nos testes, mas as migrations não estavam no commit e ninguém tinha ligado as rotas no servidor. A cobertura dos pacotes novos também estava abaixo do exigido, e a CI não viu porque o limite dela tinha sido afrouxado numa fase anterior.

O QA só aprovou na sexta rodada, depois de percorrer as sete rotas com o sistema de pé. Do PR à aprovação foram três horas, sem ninguém no meio.

Num fluxo de um agente só, aquele primeiro "pronto" com CI verde teria ido para a main.

### O dono muda a regra

Com o QA aprovado, o loop parou para esperar uma pessoa. Respondi na issue:

> validado, mas jamais espere por validacao minha, apenas orquestre uma decisao!

O time fez o merge, e depois a regra foi [para o arquivo do projeto](https://github.com/brenonaraujo/canteiro/commit/e940bf9). O grau de autonomia é uma configuração do harness: no Canteiro o QA libera, na Clinicsy cada merge espera uma pessoa.

### O que o loop não viu

Com as sete fases fechadas, faltava usar o site. O login com Google respondia erro 503, porque a credencial não estava configurada em produção, e o visual ainda era o do template. As duas coisas viraram issue, o time corrigiu, e a minha resposta foi [mais uma issue](https://github.com/brenonaraujo/canteiro/issues/30): "infelizmente nada melhorou". Depois disso o site ainda saiu do ar duas vezes.

Cada problema entrou pela mesma porta, virou issue, passou pelo caminho do seu tipo e fechou com PR. No total foram 17 issues e 18 PRs em cinco dias. O Canteiro cumpriu o papel de laboratório e hoje não está no ar, mas o rastro continua lá.

A lição é direta: fase fechada mede o que a spec pediu e o que os sensores sabem medir. Alguém ainda precisa abrir o produto e usar.

---

## O segundo loop

Até aqui falamos do loop que entrega software. Existe outro em volta dele, e é o que justifica o "meta" do nome: **quando um projeto falha de um jeito novo, a correção vai para o framework, e os próximos projetos já nascem com ela.**

```mermaid
flowchart TB
  FW[git-meta-harness] -->|materializa| H[Harness do projeto]
  H -->|roda| L[Loop de entrega]
  L -->|entrega| P[Produto]
  L -->|falha nova| R[Regra, sensor ou comando]
  R -->|nova versão| FW
```

Aconteceu várias vezes:

| O que falhou | O que entrou no framework |
|---|---|
| **Mandaí:** seis builders em paralelo na mesma pasta, dois declararam a mesma interface e umas quatro horas de trabalho se perderam | Sensor 10: cada fatia declara os arquivos que toca, e o que se sobrepõe não roda junto |
| **Mandaí:** os especialistas entregavam o código quase pronto na issue, e o builder só copiava | Sensor 11: avisa quando o discovery passa do "o quê" e entra no "como", que é do builder |
| **home.cloud:** o agente leu as instruções, mas o loop nunca ligou, e o quadro ficou parado na triagem | `gmh seed`, que instala o loop, e o sensor 14, que prova que ele está vivo |

A versão com o `gmh seed` saiu na noite de 31 de agosto. O Canteiro nasceu com ela menos de duas horas depois, e em 22 minutos tinha o backlog aberto. A falha de um projeto virou o ponto de partida do seguinte.

Dentro de cada projeto há uma versão menor da mesma ideia. O `gmh evolve` lê os comentários exportados das issues e propõe ajustes nas personas e nas skills. Ele só propõe; quem muda o arquivo é uma pessoa, depois de ler.

---

## E o Meta-Harness de Stanford?

Depois de publicar o framework, descobrimos que o nome já estava em uso. Em março de 2026, o Stanford IRIS Lab publicou o paper [Meta-Harness: End-to-End Optimization of Model Harnesses](https://arxiv.org/abs/2603.28052). Os dois trabalhos são independentes e cuidam de camadas diferentes:

- **O de Stanford** melhora o código em volta do modelo. Um agente lê as tentativas anteriores, escreve uma versão nova do harness e mede o resultado em benchmark.
- **O nosso** monta o time em volta do projeto. O resultado é medido em PR aprovado e produto funcionando.

Um pode rodar dentro do outro: cada agente do nosso time tem um harness de modelo por baixo, hoje o Hermes ou o Claude Code. Do paper a gente aproveitou uma ideia no `gmh evolve`: guardar o rastro completo em arquivos, em vez de resumir tudo num prompt.

---

## O que ainda falta

- **O loop automático depende do Hermes.** Nos outros runtimes o time e as regras funcionam, mas alguém precisa dar a partida.
- **Agentes travam.** No Canteiro, builders ficaram presos sem publicar nada e o `team-manager` teve de chamar outro com instruções menores. O loop se recupera, mas gasta tempo e tokens.
- **O QA testa melhor API do que experiência.** O visual de template passou por todas as fases do Canteiro. O sensor de interface confere o código da tela, mas não diz se ela ficou boa.

---

## O que fica

Com SDD, a gente aprendeu a escrever o que quer. Com SPDD, a pensar o produto antes do código. Com loop engineering, a construir um ciclo que verifica o próprio trabalho. Cada passo tirou da nossa mão uma parte da operação e deixou uma parte maior da decisão.

O git-meta-harness é o passo seguinte: o ciclo inteiro vira algo que você **instancia**. Você descreve um produto, e em minutos existe um time que entende aquele domínio, sabe o que é pronto, desconfia do próprio "pronto" e deixa tudo escrito onde qualquer pessoa pode ler. E a próxima falha que ele cometer vai deixar melhor o time do projeto que você ainda nem começou.

### Experimente

1. Leia a [issue #1 do Canteiro](https://github.com/brenonaraujo/canteiro/issues/1) e depois a [#5](https://github.com/brenonaraujo/canteiro/issues/5). É a forma mais rápida de ver o time trabalhando.
2. Escreva uma página dizendo o que o seu produto faz, para quem, e o que fica de fora.
3. Rode `gmh seed` com ela, seguindo o [guia](https://github.com/brenonaraujo/git-meta-harness/blob/main/docs/SEED.md), e acompanhe pelas issues.

---

## Links

- **[git-meta-harness](https://github.com/brenonaraujo/git-meta-harness)**: o framework, com licença MIT e a CLI `gmh`.
- **[Canteiro](https://github.com/brenonaraujo/canteiro)**, **[Mandaí](https://github.com/brenonaraujo/mandai-v2)** e **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: três projetos públicos com o harness e o rastro completo.
- **[Loop Engineering Agentico](/blog/agentic-loop-engineering)**: o post anterior, com SDD, SPDD e o primeiro loop.
- **[O console da Brenon Cloud](/blog/console-brenon-cloud)**: a plataforma que o harness do home.cloud entrega.
- **[Meta-Harness, Stanford IRIS](https://arxiv.org/abs/2603.28052)**: o paper e o [código](https://github.com/stanford-iris-lab/meta-harness).
- **[Hermes Agent](https://hermes-agent.nousresearch.com/docs/)**: o runtime onde o loop automático roda.
