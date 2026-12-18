---
title: O console da Brenon Cloud — como lançamos produtos rápido, seguro e sem derrubar o que já está no ar
description: Por trás de Octamap, BR Atlas, SolarMap, Tiballz e Hermes existe uma plataforma só. Este é o tour pelo console, pela identidade, pela autorização, pela cobrança e pelo caminho de deploy que deixam a gente lançar e mudar produto sem parar quem está usando.
date: 2026-12-18
author: Brenon Araujo
tags: [brenon-cloud, console, plataforma, authentik, stripe, docker-swarm, deploy, arquitetura]
cover: /images/blog/console-brenon-cloud-cover.svg
coverFallback: /images/blog/console-brenon-cloud-cover.svg
---

# O console da Brenon Cloud

Nos últimos meses saíram daqui o [Octamap](/blog/octamap-como-nasceu), o [SolarMap e o BR Atlas](/blog/solarmap-e-br-atlas), o Tiballz em 3D e as instâncias Hermes do plano pago. Cada um é um produto diferente, com público diferente. Mas nenhum deles precisou inventar login, cobrança, permissão ou deploy.

Tudo isso mora numa plataforma só. A porta de entrada dela é o **console**, em [console.brenon.cloud](https://console.brenon.cloud). Este post conta como ele foi construído, para que serve e qual é a estrutura por trás que deixa a gente lançar produto e mudar produto rápido, com segurança e sem tirar do ar quem já está usando.

---

## Para que serve o console

Pense no console da AWS, numa escala de casa. Você entra uma vez e encontra:

- **Os seus serviços.** Cada tile é um serviço que a sua conta pode abrir. Quem é Free vê Draw, Akash Console Air, MinIO, SolarMap, BR Atlas, Tiballz, Profitt e OficinaCloud. Quem assina Basic ou Pro vê também a sua instância Hermes. A equipe vê as ferramentas de operação.
- **A sua conta e o seu plano.** Free, Basic (R$ 29,90/mês) ou Pro (R$ 79,90/mês), com a assinatura gerenciada ali mesmo.
- **O seu Hermes.** No plano pago você ganha uma instância do agente só sua, com disco próprio, e conversa com ela pelo dock do console, por chat ou por terminal.
- **Detalhes de cada serviço**, com o último acesso, favoritos e notificações.

O console é uma casca. Ele não guarda os dados dos produtos e não fica no caminho deles. Essa decisão é o centro de tudo o que vem a seguir.

---

## A regra que manda em tudo: control plane e data plane

A gente copiou da AWS a ideia mais importante que ela publica sobre confiabilidade.

| | Control plane | Data plane |
|---|---|---|
| O que faz | criar, mudar, apagar, listar | a função do que já existe |
| Exemplos aqui | abrir o console, mudar o catálogo, assinar um plano, criar uma instância Hermes | usar o Octamap, jogar uma partida, conversar com o seu Hermes, abrir o Draw |
| Se cair | "não consigo mudar nada agora" | "o que eu usava parou" |

O control plane pode piscar. O data plane não pode cair por causa dele.

Isso não fica só no papel. Existe um teste que a plataforma tem que passar: derrubar o console e conferir que uma instância Hermes que já existia continua respondendo. Criar uma instância nova pode falhar nesse intervalo, e tudo bem. Se a instância antiga parar, é defeito de desenho e a gente corrige o desenho.

```mermaid
flowchart LR
  I[Identidade] --> CP["Control plane: console, catálogo, cobrança, deploy"]
  I --> DP["Data plane: Octamap, BR Atlas, SolarMap, Tiballz, Hermes"]
  CP -. configura .-> DP
```

É por isso que dá para mexer no console, no catálogo ou na cobrança numa terça à tarde sem medo: quem está no meio de uma partida ou de uma análise não percebe.

---

## Autenticação: um login para a casa inteira

Existe um provedor de identidade só, o [Authentik](/blog/authentik-sso-on-brenon-cloud). Todos os produtos falam com ele por OpenID Connect. Você cria a conta uma vez, com e-mail ou entrando com Google ou X, e a mesma conta abre o console, o SolarMap, o BR Atlas e o Tiballz.

Duas regras simples:

- **O que é público continua público.** O site, o blog, os jogos e a página de status não pedem login. Porta é para console, não para ler um post.
- **Ferramenta interna fica atrás de porta.** Os painéis de operação têm um proxy de autenticação na frente. Sem sessão e sem o grupo certo, nem a tela de login do serviço aparece.

O Authentik também segue a regra de control e data plane: se ele ficar fora, logins novos falham, mas quem já está com a sessão aberta continua usando.

---

## Autorização: quem vê e quem entra

Permissão aqui é grupo. Free, Basic e Pro são grupos. Equipe de operação é grupo. Nenhum produto decide sozinho quem pode o quê.

Quem amarra isso é o **control plane**, um serviço nosso que guarda o registro de cada serviço da casa: nome, endereço, descrição em português e inglês, e duas listas separadas:

1. **Quem vê** o tile no console.
2. **Quem consegue entrar** pelo login único.

As duas são independentes de propósito. Um tile pode aparecer para todo mundo e o serviço ainda exigir um plano, ou o contrário. Quando a equipe publica uma mudança, o control plane escreve no Authentik quais grupos podem autorizar aquele aplicativo, e remove o que sobrou. A regra é negar por padrão: "qualquer conta" só vale para ver o tile, nunca para entrar num serviço.

O console nunca inventa tile. Se não está no registro, não aparece.

---

## Cobrança: o pagamento só escreve um grupo

A cobrança usa o Stripe, com uma conta separada por produto. O fluxo é curto de propósito:

1. Você escolhe Basic ou Pro no console e paga no checkout do Stripe.
2. O Stripe avisa o control plane.
3. O control plane coloca a sua conta nos grupos do plano e manda o e-mail de boas-vindas.
4. Na próxima vez que o console carrega, o plano novo já aparece. Você escolhe o nome da sua instância Hermes e ela é criada ali, com o disco do plano.

O pagamento não cria um segundo catálogo, não mexe em produto e não precisa de deploy. Ele só muda a que grupos você pertence. Todo o resto da plataforma já sabe o que fazer com isso.

---

## Como um produto novo entra na plataforma

O BR Atlas, o SolarMap e o Tiballz entraram pelo mesmo caminho:

1. **Imagem versionada.** O código vira uma imagem de contêiner no registro do GitHub, com tag de versão.
2. **Stack no cluster.** O serviço sobe como stack no nosso Docker Swarm, com healthcheck.
3. **Endereço público.** Um hostname novo no túnel da Cloudflare. Nenhuma porta aberta em casa.
4. **Login.** Um aplicativo no Authentik, reaproveitando a identidade da casa.
5. **Registro.** Uma entrada no control plane diz quem vê e quem entra. O tile aparece no console na hora.
6. **Olhos.** Medição de uso no nosso Umami e um monitor no healthcheck, que avisa se o serviço cair.

Nada disso é um projeto novo a cada produto. É uma lista de passos que se repete, e é por isso que um produto vai do primeiro commit ao console em dias, não em meses.

---

## Como uma mudança chega em produção sem susto

Lançar é a parte fácil. Mudar todo dia sem quebrar é o que importa.

- **Todo merge na `main` com título no padrão Conventional Commits** (`feat`, `fix`) gera uma versão nova, com tag e release no GitHub.
- **A imagem é construída, testada e passa por varredura de vulnerabilidades** antes de existir como versão.
- **O deploy só é chamado depois que a imagem está no registro.** Um webhook avisa o Portainer, que puxa exatamente aquela versão.
- **O Swarm só troca se o novo estiver saudável.** Com healthcheck e rollback automático: se a versão nova não sobe, a antiga volta sozinha. Onde dá, o novo contêiner sobe antes do antigo sair.
- **Voltar atrás é fixar a tag anterior** e chamar o mesmo webhook.
- **A infraestrutura também é código.** As stacks de apoio, como o túnel e o próprio Authentik, vivem em git; um push na pasta da stack dispara o deploy dela.

E existe uma vigilância diária de vulnerabilidades em tudo o que roda no lab, com alerta quando alguma imagem fica para trás.

Uma honestidade importante: o console em si, num deploy, pode ficar alguns segundos fora. É control plane, e foi desenhado para poder piscar. Os produtos não piscam junto, porque não dependem dele para funcionar.

---

## O que a gente não finge

É um lab em casa, com três máquinas, não uma região da AWS. A borda é da Cloudflare, os conectores do túnel rodam em mais de um nó para o lab não depender de uma máquina só, e o site da empresa fica fora do lab, na Netlify. Mas não há três zonas de disponibilidade no porão, e a gente não desenha como se houvesse.

O que existe é disciplina: um login só, permissão por grupo negada por padrão, pagamento que só escreve grupo, deploy por versão com volta automática, e a separação entre o que muda a plataforma e o que entrega o produto. É isso que deixa a gente lançar rápido sem apostar a disponibilidade de quem confia nos nossos produtos.

---

## Experimente

1. Crie a sua conta grátis e entre em [console.brenon.cloud](https://console.brenon.cloud).
2. Abra os serviços do plano Free: SolarMap, BR Atlas, Tiballz, Draw, Akash Console Air.
3. Se quiser o seu próprio agente, assine o Basic ou o Pro e encontre o Hermes no dock.

Na [página inicial](/#products) cada produto e serviço mostra se é público, free tier, Basic e Pro, ou somente interno.

---

## Links

- **[console.brenon.cloud](https://console.brenon.cloud)**: o console.
- **[Authentik na Brenon Cloud](/blog/authentik-sso-on-brenon-cloud)**: como o login único foi montado.
- **[Quanto custa rodar a sua própria cloud](/blog/how-much-to-run-your-own-cloud)**: o hardware e a conta.
- **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: a especificação e a arquitetura da plataforma, em aberto.
