---
title: Por que paramos de usar só os runners do GitHub e agora rodamos em casa?
description: Nosso fluxo agêntico abriu 292 PRs e mergeou 267 em 23 dias de dezembro, e o CI do harness roda a cada push. A conta acompanhou: os 3.000 minutos do plano acabaram no dia 15, vieram US$ 32 de cobrança extra e o orçamento parou as entregas duas vezes. Em um dia a gente levou os testes de 13 repositórios para a nossa máquina e deixou o GitHub como reserva. Aqui estão os números, os prints e o que quebrou no caminho.
date: 2026-12-23
author: Brenon Araujo
tags: [brenon-cloud, ci-cd, github-actions, self-hosted-runners, git-meta-harness, loop-engineering, agentic, docker, podman, grafana]
cover: /images/blog/runners-na-brenon-cloud-cover.svg
coverFallback: /images/blog/runners-na-brenon-cloud-cover.svg
---

# O CI veio para casa

No dia 22 de dezembro as entregas dos nossos agentes pararam. O código estava pronto. Quem parou foi o GitHub Actions, porque o orçamento do mês tinha acabado. A gente aumentou o limite, e no dia seguinte ele acabou de novo.

Foi aí que a pergunta mudou. Se a [Brenon Cloud](https://brenon.cloud) já roda os nossos produtos, por que ela não roda também o caminho até eles?

Hoje ela roda. Este post conta por que a gente trouxe os runners para casa, como eles funcionam, quanto custava, o que quebrou no caminho e por que o GitHub continua no desenho, agora como reserva.

---

## O gargalo é quem verifica

No [Loop Engineering](/blog/agentic-loop-engineering) e no [git-meta-harness](/blog/git-meta-harness) a gente repete uma frase: num fluxo agêntico, o gargalo é quem verifica. O agente escreve rápido. O que dá para confiar é o que passou nos sensores, e quase todo sensor roda no CI.

Agora multiplique. Em dezembro havia agentes trabalhando ao mesmo tempo na Urna e no Profitt, que rodam com o git-meta-harness, e também no OficinaCloud, no BR Atlas e em outros projetos. Cada fatia vira uma branch, cada branch vira um PR, e cada correção que o QA pede vira mais uma rodada.

![Agentes de quatro projetos abrem PRs, os jobs entram numa fila só e três vagas de trabalho atendem](/images/blog/runners-na-brenon-cloud-fila.svg)

Os números do mês, até o dia 23:

| | Dezembro de 2026 |
|---|---|
| PRs abertos, somando todos os repositórios | 292 |
| PRs mergeados | 267 |
| PRs mergeados só na Urna | 89 |
| Rodadas de CI só na Urna | mais de 1.200 |

A Urna começou a contar no dia 12. Uma pessoa não entrega 89 PRs em menos de duas semanas num projeto só. Um loop abre. O preço por minuto do CI foi pensado para o ritmo de gente, e o nosso deixou de ser esse.

---

## A conta

![Uso do GitHub Actions em dezembro: a curva fica perto de zero até o dia 8 e passa de 55 dólares no dia 23](/images/blog/runners-na-brenon-cloud-github-uso.png)

O plano do GitHub que a gente assina inclui 3.000 minutos por mês. O gráfico mostra o uso total, com a parte gratuita junto. Os minutos incluídos acabaram no dia 15. Dali em diante, cada minuto custa US$ 0,006, e o mês já somava **US$ 32 de cobrança extra**. No ritmo das duas últimas semanas, um mês cheio passaria de US$ 75.

Não é uma fortuna. O problema é o formato do gasto: quanto melhor o loop funciona, mais ele custa. E, quando o limite chega, todos os projetos param juntos.

Olhando de perto, apareceu mais uma coisa: **cerca de 35% do que a gente pagava era arredondamento**. O GitHub cobra cada job em minutos inteiros, e quase dois terços dos nossos terminam em menos de um minuto. Quem divide bem o CI em jobs pequenos, como manda a boa prática, paga por isso.

Do outro lado estava uma máquina que já fica ligada o dia inteiro, com 12 threads, 64 GB de RAM e a CPU quase sempre perto de 5%. O custo dela a gente já contou em [quanto custa operar a própria cloud](/blog/how-much-to-run-your-own-cloud).

---

## O desenho

O GitHub continua sendo a memória do loop. As issues, os PRs, os checks e o histórico não saíram de lá. O que mudou de endereço foi só a execução.

```mermaid
flowchart LR
  AG[Loops de agentes] -->|abrem PR| GH[GitHub: código, issues e checks]
  GH --> V{Variável do repositório}
  V -->|lab| RUN[Runner na Brenon Cloud]
  V -->|vazia| HOS[Runner do GitHub]
  RUN -->|verde ou vermelho| GH
  HOS -->|verde ou vermelho| GH
  GH -->|resultado| AG
```

Para o agente, nada mudou. Ele abre o PR, espera os checks e lê o resultado no mesmo lugar de antes.

### Uma linha por job

A troca inteira, em cada workflow, é esta:

```yaml
runs-on: ${{ vars.CI_RUNNER || 'ubuntu-latest' }}
```

Com a variável preenchida, o job roda em casa. Sem ela, roda no GitHub. Voltar atrás não pede commit, PR nem revisão: é apagar uma variável.

### Um contêiner por job

Trazer CI para casa é convidar código para rodar dentro da sua rede. E boa parte desse código foi escrita por agentes, com dependências que ninguém leu linha por linha. O isolamento veio antes de tudo.

![O contêiner do job alcança a internet, o GitHub e os registros de pacotes, mas não a rede da casa, os serviços internos, o Docker da máquina nem os discos e GPUs](/images/blog/runners-na-brenon-cloud-isolamento.svg)

- **Descartável.** O contêiner nasce para um job só e some quando ele termina. O registro no GitHub também vale uma vez.
- **Sem root na máquina.** Ele roda em Podman sem privilégio, com um Docker próprio lá dentro. O Docker que serve a produção não aparece para ele.
- **Fora da rede de casa.** A regra que bloqueia a rede fica do lado de fora do contêiner, então o job não tem como tirá-la. Se a regra cair, a vaga para de aceitar trabalho.
- **Só repositório privado.** Em repositório público, um desconhecido pode abrir um PR e rodar código na sua máquina. Esses ficaram no GitHub, onde o Actions é de graça.

### Muitas vagas, três trabalhando

Cada repositório tem as suas vagas, 21 ao todo. Ociosa, uma vaga ocupa uns 70 MB. Mas só **três jobs trabalham ao mesmo tempo**, somando todos os projetos, cada um com 2 CPUs. O resto espera a vez.

O CI também tem prioridade menor que os produtos. Se a Urna precisar da máquina, o teste espera.

---

## Rodando de verdade

Este é o CI do Profitt, com 13 jobs, rodando inteiro em casa:

![Página do GitHub Actions com os 13 jobs do Profitt verdes e duração total de 7 minutos e 9 segundos](/images/blog/runners-na-brenon-cloud-github-rodada.png)

E este é o log do GitHub contando onde o job rodou. O runner é nosso, e a última linha é a fila avisando que a espera foi de 0 segundo:

![Log do job mostrando o nome do runner da casa, as CPUs que ele recebeu e a espera de zero segundo](/images/blog/runners-na-brenon-cloud-github-log.png)

Ficou mais lento? Depende do job:

| Job | GitHub | Brenon Cloud |
|---|---|---|
| Urna: testes da API | 11min51 | 12min10 |
| Urna: imagem e varredura | 2min38 | 3min28 |
| OficinaCloud: backend | 4min46 | 2min51 |
| OficinaCloud: frontend | 4min54 | 5min13 |
| Profitt: testes do backend | 12min02 | 5min01 |

Job por job, a maioria fica perto ou ganha. Na rodada completa a história muda: o GitHub abre dez máquinas de uma vez, e a gente tem três vagas. O CI completo do OficinaCloud levou 8min31 em casa, disputando vaga com outra rodada, contra algo entre 4 e 7 minutos lá. Para um loop que trabalha a noite toda, é uma troca que vale.

---

## O que quebrou no caminho

A migração levou uma tarde e uma noite. Quatro coisas ensinaram mais que o resto:

| O que aconteceu | O que era | O que ficou |
|---|---|---|
| O melhor disco livre era o errado | É o disco do banco da Urna, e ele trava quando contêineres são criados | O CI usa outro disco. O histórico das issues já tinha essa resposta |
| Teste sensível a tempo falhou só em casa | O contêiner tinha cota de 2 CPUs, mas enxergava 12, e abria trabalho para 12 | Cada job fica preso às suas 2 CPUs |
| O lint reprovou código que passava no GitHub | A pasta de trabalho tinha outro caminho, e o cache guardava o caminho antigo | O mesmo caminho do GitHub |
| Um projeto pedia o `docker compose`, outro pedia o Chrome | A máquina do GitHub vem com muita coisa instalada que ninguém percebe que usa | A imagem do runner ganhou essas peças, e um teste próprio |

O primeiro item merece atenção. O aviso sobre o disco estava escrito em issues que outro agente tinha fechado dias antes. Memória em arquivo e em issue serve para isso: o próximo a chegar não repete o erro.

---

## O GitHub como reserva

A gente não cancelou nada. O plano pago do GitHub continua, por **US$ 4 por mês**, e agora tem outro papel: é a redundância.

- **Se a máquina de casa cair**, a variável sai e os testes voltam para o GitHub, com os 3.000 minutos do mês esperando.
- **Publicação e deploy continuam lá.** São os jobs que carregam segredos, e eles não precisam passar pela nossa máquina. Devem caber nos minutos incluídos.
- **Repositório público continua lá**, de graça.

É a mesma ideia do [console](/blog/console-brenon-cloud): saber o que cai junto com o quê. Antes, o fim do orçamento parava todos os projetos. Agora a casa e o GitHub cobrem um ao outro.

> **Lição de system design:** redundância boa é a que você consegue ligar sem pensar. Se a volta depende de um PR, ela não vai existir na hora em que você precisar.

---

## Dá para ver

Automação que ninguém enxerga quebra em silêncio. O CI ganhou um painel próprio no Grafana:

![Painel do CI no Grafana, com vagas no ar, jobs trabalhando, falhas, economia, uso de CPU e memória e a linha do tempo de cada vaga](/images/blog/runners-na-brenon-cloud-grafana.png)

Os blocos azuis são jobs de verdade, do OficinaCloud e depois do Profitt. O traço vermelho sozinho é uma vaga que a gente desligou de propósito, para ver se o painel acusava.

Outra faixa responde à pergunta que mais importa para quem hospeda produto no mesmo lugar: o CI está atrapalhando?

![CPU da máquina chegando a 50% durante o CI, escrita no disco do banco entre 1 e 3 milissegundos e resposta da Urna estável em 1 milissegundo](/images/blog/runners-na-brenon-cloud-grafana-impacto.png)

Até aqui, não. A CPU sobe até a metade, a escrita no disco do banco fica entre 1 e 3 ms e a resposta da Urna não se mexe. O tráfego dela nessa hora era baixo, então a resposta de verdade vem com o próximo pico.

E, como painel só avisa quem está olhando, três alertas saem de casa:

![Lista de eventos do Uptime Kuma com os três monitores do CI e o alarme de teste](/images/blog/runners-na-brenon-cloud-kuma.png)

O detalhe é onde o Uptime Kuma mora: [na Akash](/blog/uptime-kuma-on-akash), fora da nossa casa. A máquina manda um sinal a cada 30 segundos. Se a casa inteira apagar, o sinal para e o aviso chega mesmo assim. O alarme vermelho no print foi um teste.

---

## O placar do primeiro dia

Na foto do painel, tirada na noite do primeiro dia:

| | |
|---|---|
| Jobs rodados em casa | 120 |
| Com sucesso | 114 |
| Com falha | 6: quatro por ajuste nosso na migração e duas em teste de código |
| Espera média na fila | 37 segundos |
| O que o GitHub teria cobrado | US$ 1,48 |

A economia ainda é pequena, porque são poucas horas de uso. O que mudou de verdade foi a relação entre custo e ritmo: mais um loop rodando agora custa espera na fila, e não mais uma linha na fatura.

## O que ainda é frágil

- **É uma máquina só.** A reserva existe, mas trocar para ela ainda é manual.
- **Contêiner isola menos que máquina virtual.** Para código nosso em repositório privado, a gente aceita. Para código de desconhecido, não aceitaria.
- **Três vagas têm limite.** Se a fila crescer, o painel vai mostrar e a gente decide com número.
- **O GitHub pode mudar a regra.** Ele chegou a [anunciar uma cobrança por minuto para runner próprio](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/) e adiou.

---

## Vale para você?

Se você tem um projeto e poucos PRs por semana, não. Os minutos incluídos sobram, e a máquina do GitHub é melhor cuidada que a sua.

Passa a valer quando três coisas acontecem juntas: loops entregando em paralelo, repositórios privados e uma máquina que já está ligada. Aí o CI deixa de ser um serviço que você compra por minuto e vira mais uma peça da sua plataforma.

O loop já escrevia, revisava e publicava. Agora ele também verifica em casa.
