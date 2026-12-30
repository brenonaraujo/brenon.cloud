---
title: Como encontramos mais de 200 problemas de segurança nos nossos serviços e resolvemos a maior parte em até 5 dias, entregando projetos novos com os aprendizados
description: Em dezembro a gente pediu aos nossos times de agentes uma revisão de segurança em quatro projetos. Saíram dezenas de achados, uma issue para cada um, e as correções foram para produção em lotes, em poucos dias. Este post conta como os achados apareceram, como o trabalho foi organizado e o que deu errado no caminho.
date: 2026-12-30
author: Brenon Araujo
tags: [ia, agentic, seguranca, loop-engineering, meta-harness, github, appsec, agentes-autonomos]
cover: /images/blog/seguranca-com-loops-agenticos-cover.svg
coverFallback: /images/blog/seguranca-com-loops-agenticos-cover.svg
---

# Como encontramos mais de 200 problemas de segurança nos nossos serviços e resolvemos a maior parte em até 5 dias, entregando projetos novos com os aprendizados

Em dezembro a gente pediu uma revisão de segurança aos times de agentes de quatro projetos: um sistema de gestão de clínicas, o DevDojo, a home.cloud e a OficinaCloud. Em três deles, os achados viraram issues, as issues viraram correções e as correções foram para produção em até cinco dias. O quarto ainda está no meio do caminho. Um quinto projeto, a Urna, foi reescrito no mesmo mês com a segurança já dentro de cada entrega. Somando os cinco, foram 316 issues em menos de duas semanas, 238 delas já fechadas.

Os "mais de 200" do título são as 217 issues dos quatro projetos revisados. Nem toda issue é uma falha distinta: a conta inclui alertas de imagens de terceiros e o trabalho que a revisão puxou. Dessas 217, 146 estão fechadas, e nenhuma levou mais de cinco dias.

Os loops são os mesmos que a gente descreveu no post do [git-meta-harness](/blog/git-meta-harness). O que mudou foi o tipo de trabalho: em vez de feature, falha. Este post conta como os achados apareceram, como a gente organizou as correções e o que quebrou no processo.

Um aviso antes: aqui não tem passo a passo de exploração, e o que ainda está aberto aparece só pelo nome do tema.

---

## O placar

| Projeto | Período | Achados | Issues | Situação |
|---|---|---|---|---|
| Sistema de clínicas | 7 a 11/12 | 3 altos, 14 médios, 5 baixos | 71 abertas, 71 fechadas, 26 PRs | Em produção |
| DevDojo (engine e plataforma) | 9 a 10/12 | 32: 1 crítico, 5 altos, 11 médios | 9 issues, 7 PRs | Em produção, com riscos aceitos registrados |
| home.cloud | 6 a 11/12 | Proxy de login, CI, console, o próprio harness e 46 alertas da vigilância | 103 abertas, 66 fechadas | Correções em produção; o que segue aberto é quase tudo imagem de terceiros |
| OficinaCloud | desde 13/12 | Em tratamento | 34 abertas | Correções na `main`, publicação em andamento |
| Urna | 12 a 19/12 | Sem relatório: segurança como critério de aceite da v2 | 99 abertas, 92 fechadas, 88 PRs | Em produção |
| **Total** | | | **316 abertas, 238 fechadas** | |

A conta da home.cloud junta dois repositórios: 75 issues num repositório privado de segurança, 46 delas abertas pela vigilância diária, e 28 no repositório público, com títulos neutros, sem citar a falha.

A linha da Urna conta todas as issues da reescrita, e não só as de segurança, porque lá as duas coisas não se separam: o sigilo do voto é critério da mesma issue que entrega o voto em lote.

No DevDojo, da abertura do relatório ao fechamento passaram menos de 11 horas. No sistema de clínicas, que guarda dado de paciente e tem cobrança, foram quatro dias.

---

## Como os achados apareceram

Foram três fontes, e nenhuma delas é um scanner mágico.

### 1. Uma persona de segurança que só lê

Cada time ganhou uma `security-engineer`: uma persona independente, que responde pelo tema e não é subagente do team-manager. Ela recebe um escopo e um contrato de relatório, e o pedido termina em relatório e decisões. Corrigir não faz parte.

O contrato é o que faz o relatório servir para alguma coisa:

- diz o commit analisado, o que foi coberto e o que ficou de fora;
- cada achado tem identificador, gravidade, impacto para quem usa, evidência, recomendação e esforço;
- cada achado diz se foi **testado** (em emulador ou bancada local) ou só **lido** no código;
- nada é feito contra produção, e nenhum segredo é lido.

A separação entre "testado" e "lido" parece detalhe e mudou a ordem do trabalho. No sistema de clínicas, a primeira coisa que a revisão encontrou foi que a suíte de testes das regras do banco não carregava as regras: no emulador, 66 de 88 testes falharam. Esse achado, que era médio, foi o primeiro da fila. Sem ele, ninguém conseguiria provar que as correções seguintes funcionavam.

### 2. Bancada local com valor canário

No engine do DevDojo, o achado crítico era um aluno conseguir ler a chave que assina a conversa entre a plataforma e o runtime: o arquivo de compose enviado por ele era interpolado com o ambiente do worker, e o valor voltava nos logs do relatório. A persona confirmou isso sem tocar em produção, com uma variável canário num compose local.

Na home.cloud, uma falha conhecida do proxy de login (CVE-2026-40575) foi achada por dois agentes, de forma independente. A bancada local mostrou uma coisa que a leitura do aviso não mostrava: só atualizar a versão, mantendo a mesma configuração, continuava vulnerável.

### 3. Uma vigilância diária que não usa IA

Para versões e imagens, a gente montou uma verificação diária em um repositório privado: Trivy nas imagens, avisos de cada produto e a lista de falhas exploradas (KEV), comparados com o inventário que vem do Portainer. É um script. Agente nenhum decide o que é falha.

O primeiro ensaio abriria 96 issues de uma vez. Antes de ligar a escrita, a regra mudou para uma issue por produto e uma por imagem, e a primeira execução real abriu 40. Um detalhe que a gente recomenda copiar: quando uma fonte está fora do ar ou uma imagem não pôde ser lida, o resumo diz **verificação incompleta** em vez de ficar verde.

---

## Do relatório à produção

```mermaid
flowchart LR
  R[Relatório] --> D{Decisão do dono<br/>por achado}
  D -->|corrigir| I[Uma issue<br/>por achado]
  D -->|aceitar| RA[Risco aceito<br/>registrado]
  I --> DOD[DoD do arquiteto]
  DOD --> L[Lote com ordem]
  L --> IMP[Implementador]
  IMP --> QA[QA em outra sessão]
  QA --> SEC[Parecer de segurança<br/>no commit exato]
  SEC --> M[Merge]
  M --> P[Produção conferida<br/>e logs por 30 min]
```

### Cada achado tem um dono e uma decisão

Para cada achado, o humano escolhe uma de três coisas: corrigir, aceitar o risco ou adiar. O que vai ser corrigido ganha issue própria. O que é aceito também fica escrito. No DevDojo, isso virou uma issue só de riscos aceitos, com oito linhas, cada uma com o motivo e o que reduziria o risco.

### Lotes pensados pelo arquivo, não pela gravidade

O arquiteto do time montou os lotes olhando quais issues mexem nos mesmos arquivos. Três correções que alteram as regras do banco vão em série. Uma que não divide arquivo com ninguém pode andar ao lado. A atualização do framework vai sozinha, para dar para voltar atrás sem levar junto correção de dado de paciente.

A gravidade entra depois, com a persona de segurança, que pode reordenar. Ela mudou quatro coisas no plano do sistema de clínicas, e a principal foi esta: se o lote de plataforma travar, o lote que protege dado de paciente não espera.

Também há dependências entre correções. O webhook do WhatsApp estava sendo recusado por engano, e o segredo dele ia no endereço. Liberar o webhook antes de tirar o segredo do endereço aumentaria a exposição, então as duas correções ficaram na mesma issue.

### Um implementador por vez

Para trabalho de segurança, a gente desligou o paralelismo. Cada lote é uma branch local, com um commit por issue e um implementador de cada vez. Só depois da conferência sai um push, um PR e um merge. É mais lento do que espalhar dez agentes, e é isso que permite saber qual mudança quebrou o quê.

### Quem escreve não aprova

O QA roda tudo de novo em outra sessão, numa worktree limpa. A forma mais útil que ele achou de conferir um teste novo foi desfazer a correção localmente e ver o teste falhar. Se o teste continua verde sem a correção, ele não prova nada.

O parecer da segurança vale para um **commit exato**. Um commit novo pede conferência nova, e o merge é feito travado naquele hash.

### Produção também é conferida

Antes de cada merge fica anotado o deploy para o qual voltar e os gatilhos que fariam voltar. Depois, alguém confere as páginas, os cabeçalhos e meia hora de logs, e registra a contagem na issue. Quando a correção inclui trocar uma chave, a troca é parte da entrega: no DevDojo, a chave entre plataforma e runtime foi trocada em produção junto com o hotfix.

No DevDojo, a ordem foi hotfix, leva 1 e leva 2. O crítico e os altos saíram primeiro, sozinhos, e o resto veio em duas entregas.

---

## Uma issue do começo ao fim

Os números do placar dizem pouco sem ver uma issue por dentro. Esta é a lista do sistema de clínicas filtrada pela etiqueta de segurança, com o relatório no topo e uma issue por achado logo abaixo. A coluna da direita é o número de comentários, quase todos dos agentes.

![Lista de issues fechadas do sistema de clínicas com a etiqueta security: o relatório da revisão e os achados A1, A2, A3, M1, M3 e A5, cada um com 12 a 31 comentários](/images/blog/seguranca-com-loops-agenticos-lista.png)

A gente escolheu o achado A2 para abrir. Era uma falha de permissão: faltava separar o que um administrador podia fazer com o dono da clínica, e o dono podia perder o controle dela. A issue não descreve como explorar. Ela traz o impacto, a recomendação e os critérios de aceite.

![Issue 100 do sistema de clínicas: contexto, impacto, recomendação e seis critérios de aceite, entre eles "nenhuma ação deixa a clínica sem um owner ativo"](/images/blog/seguranca-com-loops-agenticos-issue.png)

Ela levou 37 horas e 39 minutos da abertura ao fechamento, com 31 comentários. O trabalho de verdade coube em dois blocos, de 21 e de 76 minutos. O resto foi espera na fila do lote e a publicação na manhã seguinte.

| Quando | Quem | O que aconteceu |
|---|---|---|
| 7/12, 20h08 | Gerente | Abre a issue e chama o arquiteto |
| 20h20 a 20h29 | Domínio, arquiteto e segurança | Regras de negócio, DoD, revisão do DoD e dois ajustes. Pronta em 21 minutos |
| 8/12, 20h59 | Gerente | Chega a vez dela no lote e o implementador é chamado |
| 21h16 | Implementador | Entrega, 17 minutos depois |
| 21h26 | Segurança | Revisa o commit |
| 21h28 | QA | Devolve: em 29 rodadas do teste de concorrência, 3 responderam erro 500 no lugar da recusa |
| 21h37 | Arquiteto | Prova a causa, numa repetição de leitura da biblioteca do banco, e ajusta o DoD |
| 21h58 | Implementador | Entrega a correção |
| 22h06 e 22h15 | Segurança e QA | Aprovam no mesmo commit: 28 rodadas, nenhuma falha |
| 9/12, 9h13 | Gerente | Em produção, no lote 1, com 30 minutos de logs sem erro |

A devolução do QA é a parte que mais importa. O teste passava quando rodava sozinho, e só falhava com quatro cópias ao mesmo tempo. Um revisor com pressa teria aprovado.

![Comentário do QA devolvendo a entrega: 3 falhas em 20 rodadas com quatro cópias ao mesmo tempo, e a tabela de comandos comparando os dois commits, com os hashes borrados](/images/blog/seguranca-com-loops-agenticos-qa-devolvido.png)

Dos 31 comentários, 12 são do gerente, 6 do arquiteto, 5 da segurança, 4 da especialista de domínio, 2 do implementador e 2 do QA. Nenhum é nosso. A nossa parte foi aprovar a correção lá no relatório e dar o OK da publicação.

---

## A urna: quando a segurança já vem no critério de aceite

Na Urna não houve relatório de achados. Entre 12 e 19 de dezembro ela foi reescrita para a v2, com 99 issues e 88 PRs, e a segurança entrou de outro jeito: como critério de aceite de cada entrega, com prova exigida no PR.

| Entrega | O que o critério exigia | Como foi provado |
|---|---|---|
| Voto em lote | Sigilo por construção, mesmo com lote de um voto | Desenho aprovado antes de qualquer código |
| Resultado oculto | Nenhum canal entrega parcial: resposta, tamanho, cabeçalho, tempo, cópia, métrica, painel ou log | Testes de vazamento que bloqueiam o merge |
| Escala automática | Acesso só ao número de réplicas do próprio serviço | Prova no lab da recusa de criar serviço, ler segredo e mexer em outra stack |
| Painéis e avisos | Nenhum rótulo de conta, sessão, IP ou opção | Guarda automática, conferida com 49 mutações que precisam reprovar |
| Modo produção | IP real do eleitor aceito só pelo túnel | Uma prova positiva e uma negativa, anexadas |

Além disso, cada PR da API roda verificação de vulnerabilidades do Go e Trivy na imagem.

Um exemplo é a issue dos painéis e avisos. Ela ficou aberta 4 horas e 56 minutos, com 47 comentários, um PR e cinco rodadas de QA. Na primeira, o QA reprovou porque um dos avisos nunca dispararia e a guarda de sigilo deixava passar um caso. O implementador corrigiu, o QA rodou de novo, e assim até a quinta rodada.

![Veredito do QA na quinta rodada da issue de painéis e avisos da Urna: aprovado, gate de sigilo verde, e logo abaixo o merge que fecha a issue, com os hashes borrados](/images/blog/seguranca-com-loops-agenticos-urna-aprovado.png)

A diferença para os outros projetos é de custo. No sistema de clínicas a gente pagou a revisão depois, com 71 issues. Na Urna o especialista de domínio e o arquiteto escreveram o requisito de sigilo antes, e o loop só fechava a issue com a prova. É o mesmo time de agentes, e sai bem mais barato.

---

## Os números do loop

Tudo abaixo foi medido nas próprias issues e PRs, pela API do GitHub.

| Projeto | Issues fechadas | Mediana até fechar | Da primeira aberta à última fechada | PRs mergeados | Comentários nas issues |
|---|---|---|---|---|---|
| Sistema de clínicas | 71 de 71 | 37 h | 3,7 dias | 26 | 880 |
| DevDojo | 8 de 9 | 7 h | 11 horas | 7 | 10 |
| home.cloud | 66 de 103 | 6 h | 9,8 dias | 52 | 979 |
| OficinaCloud | 1 de 34 | não se aplica | em andamento | 29 | 128 |
| Urna | 92 de 99 | 3 h | 7 dias | 88 | 1.771 |
| **Total** | **238 de 316** | **11 h** | | **202** | **3.768** |

Das 238 issues fechadas, 36 fecharam em menos de uma hora, 155 em menos de um dia e 201 em menos de dois. A mais demorada levou 4,8 dias.

**Quantos PRs por issue.** Depende de como o projeto agrupa. No sistema de clínicas as 71 issues saíram em 26 PRs de lote, com 529 commits, e cada issue cita um PR na mediana e quatro no máximo. Na Urna é quase um para um: 88 PRs, 76 deles ligados direto à issue que fecham, com 730 commits.

**Quantas idas e voltas.** No sistema de clínicas o QA deu 58 aprovações e 7 devoluções, em 6 issues. Na Urna foram 104 relatórios de QA em 63 issues, e 24 delas precisaram de duas rodadas ou mais. O recorde foi seis.

**Quem fala no loop.** Os comentários se dividem assim:

| Papel | Comentários | Parte do total |
|---|---|---|
| Gerente do time | cerca de 1.200 | 32% |
| Implementadores | cerca de 750 | 20% |
| QA | cerca de 720 | 19% |
| Segurança | cerca de 410 | 11% |
| Arquiteto | cerca de 330 | 9% |
| Vigilância diária, sem IA | 95 | 3% |
| Especialista de domínio | cerca de 90 | 2% |
| Auditor e outros | cerca de 170 | 4% |

O gerente fala mais porque é ele quem passa o bastão: cada entrega, devolução e merge tem um comentário dele dizendo quem pega a seguir. E a proporção muda com o tipo de trabalho. No sistema de clínicas a segurança escreveu mais que o dobro do implementador, 154 comentários contra 67, porque revisou cada DoD antes do código e cada commit depois.

---

## O que só o humano faz

Os agentes não ficaram com tudo, e a lista do que continua nosso é curta:

- decidir o destino de cada achado;
- regras de negócio, como "um trial por clínica" ou quem pode corrigir a evolução de um paciente;
- trocar segredos, mexer em Cloudflare, Portainer e provedor de identidade;
- qualquer mensagem para clientes.

Uma coisa que a gente não esperava: a especialista de domínio do time derrubou uma proposta técnica com um argumento de ética profissional. O arquiteto sugeriu que dono e admin pudessem corrigir o texto da evolução de outro profissional, guardando a versão anterior. Ela respondeu que admin costuma ser a recepção, e que um registro clínico não pode passar a ter palavras que o profissional não escreveu. Ficou assim: só o autor corrige, os outros acrescentam complemento assinado.

---

## O que deu errado

**O harness era um dos achados.** Na home.cloud, a revisão mostrou que o desenho do loop antigo aceitava issue de qualquer autor e previa merge automático. Um texto de terceiro poderia virar instrução. O loop estava parado, e a correção criou uma fronteira de confiança: só o dono é fonte de instrução, e texto de terceiros é dado. Quem coloca agentes para ler issues precisa olhar isso antes de qualquer outra coisa.

**Issue demais.** O sistema de clínicas passou de 60 issues em três dias. A regra então virou: nenhuma issue nova até a fila diminuir, e achado novo entra como comentário numa issue que já existe.

**Cansaço de aprovação.** Como merge, publicação de regras e deploy pediam OK caso a caso, teve uma noite em que o time parou para perguntar de novo algo que já estava autorizado, e a resposta do humano veio atravessada. O conserto foi o agente escrever na issue como entendeu a autorização e, principalmente, o que **não** entendeu como autorizado. Uma autorização com limites escritos vale por várias perguntas.

**As travas atrapalharam, e ainda bem.** O QA não conseguiu abrir o deploy de prévia porque a trava do time recusava chamadas para fora da máquina. Outro agente foi impedido de mudar a proteção de branch pela API. Nos dois casos, o agente parou, escreveu "não conferido" e passou a tarefa para um humano. A gente prefere um parecer com buraco declarado a um agente que contorna a própria trava.

**Uma validação que ninguém tinha feito.** Com dois lotes aprovados por testes, QA e segurança, a pergunta foi: alguém conferiu se isso quebra a rotina de quem usa? Ninguém tinha. O merge esperou a especialista de domínio reler os dois lotes pela ótica do dono, do admin, da recepção e do paciente. Hoje esse passo faz parte do lote.

**Um merge que venceu a corrida.** Um PR de outra frente entrou na `main` 44 minutos antes do merge marcado e abriu conflito em quatro arquivos. O lote foi atualizado, e QA e segurança conferiram só a diferença, de novo no commit exato.

---

## O que ainda está aberto

- A OficinaCloud tem as correções na `main`, mas a publicação depende de um épico de deploy que ainda está andando. Por isso ela não aparece em detalhe aqui.
- Na home.cloud, 37 issues seguem abertas. Delas, 29 são da vigilância diária, apontando imagens de terceiros com falhas conhecidas, que a gente atualiza por ordem de risco.
- Na plataforma do DevDojo e no console da home.cloud, a política de conteúdo completa (CSP) entrou em modo de relatório e só passa a bloquear depois de um período de avisos limpos. No sistema de clínicas ela já bloqueia.
- Os riscos aceitos do DevDojo têm correção de infraestrutura pela frente, como tirar o Docker do worker de submissões de dentro do nó.

---

## O que a gente leva

1. **Relatório primeiro, correção depois.** Pedir "ache e corrija" mistura dois trabalhos e esconde a decisão.
2. **Marcar o que foi testado e o que foi só lido.** É o que diz quanto confiar em cada achado.
3. **Consertar primeiro o que permite provar.** O teste que não testava era o achado mais importante do sistema de clínicas.
4. **Uma issue por achado, um lote por conjunto de arquivos, um implementador por vez.**
5. **Aprovação presa ao commit.** Quem escreve não aprova, e commit novo pede conferência nova.
6. **Risco aceito é escrito.** Com o motivo e o que o reduziria.
7. **Vigilância de versões é script.** O agente entra depois, para analisar e corrigir.
8. **O harness faz parte do escopo.** Se agentes leem texto de fora, isso é superfície de ataque.
9. **Mais barato é escrever a segurança no critério de aceite.** Na Urna não houve mutirão porque a prova já era condição de fechar a issue.

Segurança nunca fica pronta. O que mudou para a gente em dezembro foi o tempo entre saber e consertar: o que antes era uma lista esperando uma semana livre passou a ser uma fila que anda sozinha, com a gente decidindo nos pontos certos.
