---
title: E quem te avisa se alguma coisa sair do controle? E se eu te disser que, em pleno 2027, você não precisa de IA pra isso?
description: Às 20h59 de um domingo, 12 monitores nossos ficaram vermelhos em dois minutos. Quem percebeu não foi um agente. Foi um contêiner de 256 MB que roda fora da nossa casa, na Akash, pago em AKT, por US$ 1,11 por mês. Aqui está como a gente combina healthcheck, checagem de fora, teste de verdade e sinal de vida para saber que algo quebrou antes de o usuário contar.
date: 2026-08-16
author: Brenon Araujo
tags: [uptime-kuma, akash, akt, monitoring, liveness-probe, healthcheck, console-air, home-cloud]
cover: /images/blog/uptime-kuma-on-akash-cover.svg
coverFallback: /images/blog/uptime-kuma-on-akash-cover.svg
---

# Quem te avisa se alguma coisa sair do controle?

> **Versão 2 deste post, de 23 de dezembro de 2026.** A primeira, de agosto, explicava como subir o Uptime Kuma na Akash. Esta mostra o que ele faz por nós todos os dias, com uma queda real, os tipos de checagem que a gente usa e o custo medido depois de quatro meses.

Domingo, 20 de dezembro, 20h59. A rede da nossa casa partiu em duas. Em dois minutos, 12 monitores ficaram vermelhos:

![Lista de eventos do Uptime Kuma: 12 monitores passam a Off entre 20:59:29 e 21:01:31, todos com erro 502, e os primeiros voltam a partir de 21:01:40](/images/blog/uptime-kuma-on-akash-queda.png)

Repare na última coluna. Todos com o mesmo erro, um atrás do outro. Dez serviços diferentes não quebram juntos por acaso, então o problema estava embaixo deles. Só de ler essa lista dá para saber onde procurar.

Nenhum modelo de linguagem participou disso. Foi um contêiner pequeno que faz a mesma pergunta o dia inteiro e avisa quando a resposta muda.

---

## Por que não IA

A gente vive de agentes. Eles [escrevem, revisam e entregam](/blog/git-meta-harness) boa parte do que está no ar. Mesmo assim, para saber se algo caiu, a gente escolheu a ferramenta mais burra possível, de propósito.

Um vigia precisa de três coisas: ser **barato** o bastante para perguntar a cada minuto, ser **previsível** para que o mesmo erro sempre dê o mesmo aviso, e **não depender** do que ele vigia. Uma regra simples ganha nos três.

A IA pode entrar depois. O aviso sai do Kuma por um webhook, e do outro lado pode haver uma pessoa ou um agente que investiga. Mas perceber é trabalho de regra. Se a detecção depende de interpretação, um dia ela interpreta errado.

---

## O vigia não mora na casa

Se o monitor roda no mesmo lugar que ele observa, os dois caem juntos. Você fica cego justamente na hora em que precisava enxergar.

Por isso o nosso [Uptime Kuma](https://uptime.brenon.cloud) roda na [Akash](https://akash.network), em outro prédio, com outra luz e outra internet. Naquele domingo ele continuou de pé, olhando de fora para uma casa que não respondia.

```mermaid
flowchart LR
  K[Uptime Kuma na Akash] -->|pergunta pela internet| E[Borda da Cloudflare]
  E --> P[Produtos na Brenon Cloud]
  M[Máquina do CI] -->|sinal de vida| K
  K -->|mudou de estado| W[Webhook de aviso]
  W --> G[Pessoa ou agente]
```

Ele faz o mesmo caminho que o usuário faz: DNS, borda, túnel, serviço. Se qualquer pedaço falhar, ele vê a mesma tela de erro que o usuário veria.

---

## Quatro perguntas diferentes

"Está no ar?" parece uma pergunta só. São quatro, e cada uma pega um tipo de problema que as outras deixam passar.

![Quatro camadas: o processo está vivo, dá para chegar nele, ele faz o que promete, e o que roda sozinho ainda roda](/images/blog/uptime-kuma-on-akash-camadas.svg)

### 1. O processo está vivo?

É o *liveness probe*. O orquestrador bate numa rota como `/healthz` dentro do contêiner e, se não ouvir resposta, troca o contêiner. Isso roda dentro de casa, no Docker Swarm, e resolve sozinho boa parte dos travamentos.

Ele tem um ponto cego: o Swarm só sabe do contêiner. Se o túnel cair, o processo continua respondendo "estou vivo" para ninguém.

### 2. Dá para chegar nele?

Essa é a checagem de fora. O Kuma abre o endereço público e espera um 200. Em alguns casos ele também procura uma palavra na resposta, porque página de erro bonita também devolve 200.

Foi essa camada que ficou vermelha no dia 20.

### 3. Ele faz o que promete?

Um serviço pode responder 200 e não servir para nada. Então os monitores marcados como **críticos** fazem o trabalho de verdade. O do BR Atlas calcula uma rota de carro entre dois pontos públicos e confere se a resposta diz `ok`:

![Monitor do cálculo de rota do BR Atlas: consulta JSON no campo status, valor esperado ok, verificado a cada 60 segundos, com 99,9% em 30 dias](/images/blog/uptime-kuma-on-akash-rota.png)

Para isso dar certo, precisam funcionar juntos o site, a API do Atlas e o motor de rotas, que pertence a outro produto. Uma pergunta só testa a corrente inteira. No Octamap a ideia é a mesma: um monitor passa pelo caminho do login, através do site.

### 4. O que roda sozinho ainda roda?

Backup, tarefa agendada e fila não têm endereço para o Kuma visitar. Aí a direção se inverte: é a tarefa que manda um **sinal de vida**, e o Kuma reclama quando o sinal para.

É assim que a gente vigia os [runners do CI que rodam em casa](/blog/runners-na-brenon-cloud). A máquina manda um sinal a cada 30 segundos. Se um runner cair, o sinal chega dizendo o que houve. Se a máquina inteira apagar, não chega nada, e o silêncio vira o aviso.

| Pergunta | Quem pergunta | O que ela pega | O que ela não vê |
|---|---|---|---|
| Está vivo? | o Swarm, por dentro | processo travado | rede, túnel, DNS |
| Dá para chegar? | o Kuma, por fora | queda de rede, certificado, borda | resposta errada com código 200 |
| Faz o que promete? | o Kuma, por fora | dependência quebrada, dado ruim | o que ninguém escreveu no teste |
| Ainda roda? | a própria tarefa | agendamento parado, máquina desligada | resultado errado com sinal certo |

E antes de tudo isso vêm os testes do CI. Eles provam que o código funciona **antes** de publicar. As sondas provam que ele continua funcionando **depois**, com rede, disco e vizinho de verdade. Um não substitui o outro.

> **Lição de system design:** dê uma ação diferente a cada sonda. Liveness reinicia, checagem de fora avisa. Se a sonda que reinicia também testar o banco, um banco lento derruba todos os serviços de uma vez.

---

## A lição que custou uma semana

Em dezembro, a API de um dos nossos produtos ficou uma semana fora do ar e ninguém soube.

O healthcheck funcionou: viu o problema e mandou o contêiner encerrar. Ele encerrou direitinho, com código de sucesso. A regra dizia "reinicie em caso de falha", e sucesso não é falha. O orquestrador deu o assunto por encerrado.

O Kuma também não tinha culpa. Ninguém tinha criado um monitor para aquela API.

Saíram dali três regras que valem para tudo que a gente publica:

1. **Serviço que não pode parar reinicia sempre**, não só em caso de falha.
2. **Produto novo só está pronto quando tem monitor.** Entra na mesma lista de testes e deploy.
3. **Monitor crítico testa a função**, não a página inicial.

---

## Quanto custa

![Console da Akash: contêiner com 0,5 CPU, 256 MB e 2,15 GB de disco, custo de US$ 1,11 por mês, US$ 4,89 gastos até agora e saldo para mais cinco meses](/images/blog/uptime-kuma-on-akash-custo.png)

**US$ 1,11 por mês.** Em pouco mais de quatro meses, o contêiner consumiu US$ 4,89 no total, e hoje ele cuida de 28 monitores, a maioria checada a cada minuto.

A Akash é um [marketplace de computação](/blog/akash-network-cloud-marketplace). Você descreve o contêiner, os provedores da rede dão lances e você escolhe um. Sem cadastro e sem cartão: a gente paga com **AKT**, o token da rede.

Dentro da plataforma, o AKT vira **ACT**, um crédito de computação lastreado em dólar. Você queima AKT, recebe ACT e abastece o deploy. Como o preço fica em dólar, a conta do mês não balança com a cotação do token. O que sobrar de ACT volta a ser AKT.

Na hora de escolher, a gente não pegou o lance mais barato. Pegou um provedor **auditado**, com 99,99% de disponibilidade nos sete dias anteriores. Economizar centavos no vigia não faz sentido.

---

## Para subir o seu

O deploy é um YAML chamado SDL, parecido com um `docker-compose`. Este é o nosso:

```yaml
version: "2.0"
services:
  service-1:
    image: louislam/uptime-kuma:nightly2
    expose:
      - port: 3001
        as: 80
        to:
          - global: true
    params:
      storage:
        data:
          mount: /mnt/data
          readOnly: false
profiles:
  compute:
    service-1:
      resources:
        cpu:
          units: 0.5
        memory:
          size: 256Mb
        storage:
          - size: 1Gi
          - name: data
            size: 1Gi
            attributes:
              persistent: true
              class: beta3
  placement:
    dcloud:
      pricing:
        service-1:
          denom: uact
          amount: 100000
deployment:
  service-1:
    dcloud:
      profile: service-1
      count: 1
```

Dois cuidados que a gente aprendeu errando:

- **256 MB é o mínimo.** Com menos que isso, o Kuma cai.
- **Disco persistente é obrigatório.** Sem o volume, cada reinício apaga monitores e histórico.

O caminho completo, da carteira ao lance, está em [Console Air na Brenon.Cloud](/blog/console-air-on-brenon-cloud).

---

## Por onde começar

Se você tem um produto no ar e nenhum aviso, comece por um monitor só, hoje: o que testa a função que faz o usuário voltar. Coloque ele fora da sua infraestrutura e confira se o aviso chega, derrubando algo de propósito.

IA é ótima para descobrir **por que** quebrou. Para saber **que** quebrou, um contêiner de um dólar resolve.

---

## Links

- **[Status público da Brenon Cloud](https://uptime.brenon.cloud/status/services)**: o que o Kuma está vendo agora.
- **[Por que rodamos o CI em casa](/blog/runners-na-brenon-cloud)**: os runners que mandam sinal de vida.
- **[O console da Brenon Cloud](/blog/console-brenon-cloud)**: como a plataforma é dividida para nem tudo cair junto.
- **[Akash Network: o Airbnb da computação](/blog/akash-network-cloud-marketplace)**: leilão, SDL e o marketplace.
- **[Uptime Kuma](https://github.com/louislam/uptime-kuma)**: o projeto, de código aberto.
