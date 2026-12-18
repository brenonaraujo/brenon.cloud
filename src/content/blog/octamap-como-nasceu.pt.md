---
title: Octamap — de "não tem Podium" a um app nas duas lojas
description: A ideia nasceu na bomba de gasolina, procurando a premium certa para o carro. Virou um mapa de postos que junta a amostra oficial da ANP, o preço e a nota do Google numa ficha só, publicado na App Store, no Google Play e na web.
date: 2026-12-18
author: Brenon Araujo
tags: [octamap, produto, dados-abertos, anp, expo, mobile, brenon-cloud]
cover: /images/blog/octamap-como-nasceu-cover.svg
coverFallback: /images/blog/octamap-como-nasceu-cover.svg
---

# Octamap

O [Octamap](https://octamap.app) é um mapa de postos de combustível. Você filtra pelo combustível que quer, abre a ficha do posto e vê, lado a lado, três coisas que antes moravam em lugares diferentes: a **amostra oficial de qualidade da ANP**, o **preço da última coleta** e a **nota do Google**.

Está grátis na [App Store](https://apps.apple.com/app/id6828242352), no [Google Play](https://play.google.com/store/apps/details?id=app.octamap.android) e na web, em [octamap.app](https://octamap.app). O mapa abre sem conta.

---

## De onde veio a ideia

Começou com um problema meu, de quem gosta de carro.

O GLI pede gasolina de alta octanagem. Na prática isso quer dizer procurar Podium, Ipimax Pro ou V-Power Racing. E a cena se repetia: chegar no posto, olhar a bomba e ouvir que não tinha. Tem um vídeo meu na bomba dizendo exatamente isso: "não tem Podium, vamos de OctaPro... ou era isso ou era ficar no prego".

A pergunta que eu queria responder antes de sair de casa era simples: **qual posto perto de mim tem a gasolina que eu quero, e eu confio nele?**

Para responder, eu precisava abrir três coisas:

- o site da ANP, para ver se aquele posto já teve amostra reprovada;
- algum app de preço, para ver quanto estava;
- o Google Maps, para ver o que as pessoas falam.

Nenhum deles conversava com o outro. E a informação mais importante, a da qualidade, era a mais difícil de achar. Ela é pública: a ANP coleta amostras em postos do país inteiro e publica o resultado. Só que publica em planilha, não num mapa que alguém use parado no semáforo.

Foi aí que o projeto começou. O primeiro nome era PostoClaro. No mesmo dia virou Octamap: octanas e mapa.

---

## Como foi construído

O Octamap foi construído do jeito que a gente constrói tudo aqui: um engenheiro e um loop de agentes, com o [Loop Engineering](/blog/agentic-loop-engineering) por trás. Foram uns dois meses e mais de 340 commits entre o primeiro e o estado de hoje.

**Uma base de código para três superfícies.** O app de iOS e Android é feito com Expo. A versão web do app (`octamap.app/app`) não é um terceiro projeto: é o mesmo código exportado para web. Uma mudança chega no iPhone, no Android e no navegador no mesmo deploy. O site de apresentação é React com Vite, e as telas que aparecem nele são capturas do app de verdade, não mockup.

**A API mora no nosso lab.** O backend roda no mesmo cluster Docker Swarm do resto da Brenon Cloud, com Postgres próprio. A Netlify serve o site e encaminha as chamadas da API para o lab.

**Os dados são públicos e rotulados.** A base junta o programa de monitoramento da qualidade da ANP, a coleta de preços da ANP e o cadastro dos postos. Cada número na ficha mostra de onde veio. A comunidade também contribui: dá para mandar a foto da placa de preço, que entra como pendente e só aparece depois de conferida.

**Rotas com motor próprio.** A aba Rotas nasceu de uma viagem de Blumenau a São Paulo atrás de "Podium de verdade". Você monta o trajeto e o app mostra os postos com o seu combustível no caminho, os trechos longos sem ele, os pedágios federais e o custo de combustível da viagem. O traçado sai de um motor de rotas do Brasil inteiro que roda no nosso lab, então os pontos da sua viagem não vão para serviço de terceiro.

**Avisos.** Marque um posto como favorito e o app avisa quando o preço muda, quando o combustível acaba e quando volta.

---

## O que a loja ensinou

O Google Play recusou a primeira versão por "declarações enganosas". Doeu, e foi justo.

Um app que fala de qualidade de combustível mexe com a reputação de gente real. A partir daí, algumas regras viraram lei no projeto:

- toda tela com dado mostra a fonte;
- o app diz com todas as letras que é independente, sem vínculo com a ANP;
- a palavra é "coleta" ou "monitoramento", nunca "fiscalização";
- uma amostra reprovada pode ter nascido antes do posto (na distribuidora, no transporte), e o app diz isso.

Com essas regras o app passou nas duas lojas. E ficou melhor: quem abre a ficha entende o que está vendo e até onde aquilo vai.

---

## Onde está hoje

- **App Store e Google Play**, com o mesmo app e os mesmos avisos.
- **Filtro de premium de verdade**: Podium, Ipimax Pro (OctaPro) e V-Power Racing, além das faixas de octanagem.
- **Rotas salvas na conta**, com paradas, pedágios e atalho para o Waze por trecho.
- **Integração com o [BR Atlas](/blog/solarmap-e-br-atlas)**: a busca de postos entre duas cidades no Atlas usa o cálculo de rotas do Octamap.

---

## Baixe e me conta

Se você dirige, abastece e já ficou na dúvida na frente da bomba, o Octamap é para você.

1. Baixe na [App Store](https://apps.apple.com/app/id6828242352) ou no [Google Play](https://play.google.com/store/apps/details?id=app.octamap.android), ou abra [octamap.app](https://octamap.app) no navegador.
2. Escolha o combustível.
3. Abra a ficha do posto antes de sair de casa.

Achou um posto com dado estranho, ou sentiu falta de um combustível no filtro? Me chama. O app melhora com quem usa.

---

## Links

- **[octamap.app](https://octamap.app)**: o site e o app na web.
- **[App Store](https://apps.apple.com/app/id6828242352)** e **[Google Play](https://play.google.com/store/apps/details?id=app.octamap.android)**.
- **[SolarMap e BR Atlas](/blog/solarmap-e-br-atlas)**: os outros mapas que saíram da mesma oficina.
- **[Loop Engineering](/blog/agentic-loop-engineering)**: o método com que a gente constrói.
