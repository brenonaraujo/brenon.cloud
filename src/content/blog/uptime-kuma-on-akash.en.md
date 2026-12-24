---
title: Who Warns You When Something Gets Out of Control? What If I Told You That, in 2027, You Don't Need AI for That?
description: At 8:59 pm on a Sunday, 12 of our monitors went red in two minutes. It wasn't an agent that noticed. It was a 256 MB container running outside our home, on Akash, paid in AKT, for US$ 1.11 a month. Here is how we combine healthchecks, outside checks, real functional tests and heartbeats to know something broke before a user tells us.
date: 2026-08-16
author: Brenon Araujo
tags: [uptime-kuma, akash, akt, monitoring, liveness-probe, healthcheck, console-air, home-cloud]
cover: /images/blog/uptime-kuma-on-akash-cover-en.svg
coverFallback: /images/blog/uptime-kuma-on-akash-cover-en.svg
---

# Who Warns You When Something Gets Out of Control?

> **Version 2 of this post, from December 23, 2026.** The first one, from August, explained how to deploy Uptime Kuma on Akash. This one shows what it does for us every day, with a real outage, the kinds of checks we use and the cost measured after four months.

Sunday, December 20, 8:59 pm. Our home network split in two. Within two minutes, 12 monitors went red:

![Uptime Kuma event list: 12 monitors go Off between 20:59:29 and 21:01:31, all with error 502, and the first ones recover from 21:01:40 on](/images/blog/uptime-kuma-on-akash-queda.png)

Look at the last column. The same error everywhere, one after another. Ten different services don't break together by chance, so the problem was underneath them. Reading that list is enough to know where to look.

No language model took part in this. It was a small container that asks the same question all day and speaks up when the answer changes.

---

## Why not AI

We live off agents. They [write, review and ship](/blog/git-meta-harness) a good part of what we have online. Even so, to know whether something went down, we chose the dumbest tool possible, on purpose.

A watchman needs three things: to be **cheap** enough to ask every minute, to be **predictable** so the same failure always gives the same warning, and **not to depend** on what it watches. A simple rule wins on all three.

AI can come in later. The alert leaves Kuma through a webhook, and on the other side there can be a person or an agent that investigates. But noticing is a job for a rule. If detection depends on interpretation, one day it will interpret wrong.

---

## The watchman doesn't live in the house

If the monitor runs in the same place it observes, both go down together. You go blind exactly when you needed to see.

That is why our [Uptime Kuma](https://uptime.brenon.cloud) runs on [Akash](https://akash.network), in another building, with other power and another internet connection. That Sunday it stayed up, looking from outside at a house that wasn't answering.

```mermaid
flowchart LR
  K[Uptime Kuma on Akash] -->|asks over the internet| E[Cloudflare edge]
  E --> P[Products on Brenon Cloud]
  M[CI machine] -->|heartbeat| K
  K -->|state changed| W[Alert webhook]
  W --> G[Person or agent]
```

It takes the same path a user takes: DNS, edge, tunnel, service. If any piece fails, it sees the same error page the user would.

---

## Four different questions

"Is it up?" sounds like one question. It is four, and each one catches a kind of problem the others miss.

![Four layers: is the process alive, can anyone reach it, does it do what it promises, and do the silent jobs still run](/images/blog/uptime-kuma-on-akash-camadas-en.svg)

### 1. Is the process alive?

This is the *liveness probe*. The orchestrator hits a route such as `/healthz` inside the container and, if nothing answers, replaces the container. It runs at home, on Docker Swarm, and fixes many hangs by itself.

It has a blind spot: Swarm only knows about the container. If the tunnel goes down, the process keeps answering "I'm alive" to nobody.

### 2. Can anyone reach it?

This is the outside check. Kuma opens the public address and expects a 200. In some cases it also looks for a word in the response, because a pretty error page returns 200 too.

This is the layer that went red on the 20th.

### 3. Does it do what it promises?

A service can answer 200 and be useless. So the monitors marked as **critical** do the real work. The one for BR Atlas computes a driving route between two public points and checks that the response says `ok`:

![BR Atlas route monitor: JSON query on the status field, expected value ok, checked every 60 seconds, with 99.9% over 30 days](/images/blog/uptime-kuma-on-akash-rota.png)

For that to pass, the site, the Atlas API and the routing engine, which belongs to another product, all have to work together. One question tests the whole chain. On Octamap the idea is the same: a monitor goes through the login path, via the website.

### 4. Do the silent jobs still run?

Backups, scheduled tasks and queues have no address for Kuma to visit. So the direction flips: the task sends a **heartbeat**, and Kuma complains when it stops.

That is how we watch the [CI runners we host at home](/blog/runners-na-brenon-cloud). The machine sends a signal every 30 seconds. If a runner goes down, the signal arrives saying what happened. If the whole machine goes dark, nothing arrives, and the silence becomes the alert.

| Question | Who asks | What it catches | What it can't see |
|---|---|---|---|
| Is it alive? | Swarm, from inside | hung process | network, tunnel, DNS |
| Can anyone reach it? | Kuma, from outside | network outage, certificate, edge | wrong answer with a 200 code |
| Does it do what it promises? | Kuma, from outside | broken dependency, bad data | what nobody wrote into the test |
| Does it still run? | the task itself | stopped schedule, machine turned off | wrong result with a good signal |

And before all of that come the CI tests. They prove the code works **before** it is published. The probes prove it keeps working **after**, with a real network, real disks and real neighbors. One doesn't replace the other.

> **System design lesson:** give each probe a different action. Liveness restarts, the outside check warns. If the probe that restarts also tests the database, one slow database takes down every service at once.

---

## The lesson that cost a week

In December, the API of one of our products was down for a week and nobody knew.

The healthcheck worked: it saw the problem and told the container to stop. It stopped cleanly, with a success code. The rule said "restart on failure", and success is not a failure. The orchestrator considered the matter closed.

It wasn't Kuma's fault either. Nobody had created a monitor for that API.

Three rules came out of it, and they apply to everything we publish:

1. **A service that can't stop always restarts**, not only on failure.
2. **A new product is only done when it has a monitor.** It goes on the same list as tests and deploy.
3. **A critical monitor tests the function**, not the home page.

---

## What it costs

![Akash console: container with 0.5 CPU, 256 MB and 2.15 GB of disk, costing US$ 1.11 a month, US$ 4.89 spent so far and balance for about five more months](/images/blog/uptime-kuma-on-akash-custo.png)

**US$ 1.11 a month.** In a little over four months the container used US$ 4.89 in total, and today it looks after 28 monitors, most of them checked every minute.

Akash is a [compute marketplace](/blog/akash-network-cloud-marketplace). You describe the container, providers on the network bid and you pick one. No sign-up and no credit card: we pay with **AKT**, the network's token.

Inside the platform, AKT becomes **ACT**, a compute credit pegged to the dollar. You burn AKT, receive ACT and fund the deployment. Since the price is set in dollars, the monthly bill doesn't swing with the token's price. Leftover ACT can go back to AKT.

When choosing, we didn't take the cheapest bid. We took an **audited** provider with 99.99% uptime over the previous seven days. Saving cents on the watchman makes no sense.

---

## Deploy your own

The deployment is a YAML file called SDL, similar to a `docker-compose`. This is ours:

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

Two things we learned by getting them wrong:

- **256 MB is the minimum.** With less than that, Kuma goes down.
- **Persistent disk is mandatory.** Without the volume, every restart wipes monitors and history.

The full path, from wallet to bid, is in [Console Air on Brenon.Cloud](/blog/console-air-on-brenon-cloud).

---

## Where to start

If you have a product online and no alerts, start today with a single monitor: the one that tests the function that makes users come back. Put it outside your infrastructure and check that the alert arrives by breaking something on purpose.

AI is great at finding out **why** it broke. To know **that** it broke, a one-dollar container is enough.

---

## Links

- **[Brenon Cloud public status](https://uptime.brenon.cloud/status/services)**: what Kuma sees right now.
- **[Why we run CI at home](/blog/runners-na-brenon-cloud)**: the runners that send heartbeats.
- **[The Brenon Cloud console](/blog/console-brenon-cloud)**: how the platform is split so not everything goes down together.
- **[Akash Network: the Airbnb of compute](/blog/akash-network-cloud-marketplace)**: auctions, SDL and the marketplace.
- **[Uptime Kuma](https://github.com/louislam/uptime-kuma)**: the project, open source.
