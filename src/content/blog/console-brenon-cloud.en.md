---
title: The Brenon Cloud console — how we ship products fast, safely, and without taking down what is already live
description: Behind Octamap, BR Atlas, SolarMap, Tiballz, and Hermes there is a single platform. This is a tour of the console, identity, authorization, billing, and the deploy path that let us launch and change products without stopping the people using them.
date: 2026-12-18
author: Brenon Araujo
tags: [brenon-cloud, console, platform, authentik, stripe, docker-swarm, deploy, architecture]
cover: /images/blog/console-brenon-cloud-cover.svg
coverFallback: /images/blog/console-brenon-cloud-cover.svg
---

# The Brenon Cloud console

In the last few months we shipped [Octamap](/blog/octamap-como-nasceu), [SolarMap and BR Atlas](/blog/solarmap-e-br-atlas), Tiballz in 3D, and Hermes instances on the paid plan. Each is a different product for a different audience. None of them had to invent sign-in, billing, permissions, or deploys.

All of that lives in a single platform. Its front door is the **console**, at [console.brenon.cloud](https://console.brenon.cloud). This post covers how it was built, what it is for, and the structure behind it that lets us launch and change products fast, safely, and without taking down the people already using them.

---

## What the console is for

Think of the AWS console, at home scale. You sign in once and find:

- **Your services.** Each tile is a service your account can open. Free accounts see Draw, Akash Console Air, MinIO, SolarMap, BR Atlas, Tiballz, Profitt, and OficinaCloud. Basic or Pro subscribers also see their own Hermes instance. The team sees the operations tools.
- **Your account and plan.** Free, Basic (R$ 29.90/month), or Pro (R$ 79.90/month), with the subscription managed right there.
- **Your Hermes.** On a paid plan you get an agent instance of your own, with its own disk, and talk to it from the console dock, by chat or terminal.
- **Details for each service**, with last access, favorites, and notifications.

The console is a shell. It does not hold product data and does not sit in the products' path. That decision is the center of everything that follows.

---

## The rule that governs everything: control plane and data plane

We borrowed the most important reliability idea AWS publishes.

| | Control plane | Data plane |
|---|---|---|
| What it does | create, change, delete, list | the job of what already exists |
| Examples here | open the console, change the catalog, subscribe to a plan, create a Hermes instance | use Octamap, play a match, talk to your Hermes, open Draw |
| If it fails | "I can't change anything right now" | "what I was using stopped" |

The control plane may blink. The data plane must not go down because of it.

This is not just on paper. There is a test the platform has to pass: take the console down and check that an existing Hermes instance keeps answering. Creating a new instance may fail during that window, and that is fine. If the existing one stops, it is a design bug and we fix the design.

```mermaid
flowchart LR
  I[Identity] --> CP["Control plane: console, catalog, billing, deploy"]
  I --> DP["Data plane: Octamap, BR Atlas, SolarMap, Tiballz, Hermes"]
  CP -. configures .-> DP
```

That is why we can touch the console, the catalog, or billing on a Tuesday afternoon without fear: someone in the middle of a match or an analysis does not notice.

---

## Authentication: one sign-in for the whole house

There is a single identity provider, [Authentik](/blog/authentik-sso-on-brenon-cloud). Every product talks to it over OpenID Connect. You create the account once, with e-mail or by signing in with Google or X, and the same account opens the console, SolarMap, BR Atlas, and Tiballz.

Two simple rules:

- **What is public stays public.** The site, the blog, the games, and the status page never ask for a login. A door is for the console, not for reading a post.
- **Internal tools stay behind a door.** Operations panels have an authentication proxy in front. Without a session and the right group, not even the service's login screen shows up.

Authentik follows the control/data plane rule too: if it is down, new logins fail, but whoever already has a session keeps going.

---

## Authorization: who sees and who gets in

Permission here is a group. Free, Basic, and Pro are groups. The operations team is a group. No product decides on its own who can do what.

What ties it together is the **control plane**, a service of ours that keeps the record of every service in the house: name, address, description in Portuguese and English, and two separate lists:

1. **Who sees** the tile in the console.
2. **Who can get in** through single sign-on.

They are independent on purpose. A tile can show for everyone while the service still requires a plan, or the other way around. When the team publishes a change, the control plane writes into Authentik which groups may authorize that application, and removes whatever is left over. The default is deny: "any account" is valid for seeing a tile, never for getting into a service.

The console never invents a tile. If it is not in the record, it does not show.

---

## Billing: a payment only writes a group

Billing runs on Stripe, with a separate account per product. The flow is short on purpose:

1. You pick Basic or Pro in the console and pay at Stripe checkout.
2. Stripe notifies the control plane.
3. The control plane adds your account to the plan's groups and sends the welcome e-mail.
4. Next time the console loads, the new plan is there. You choose your Hermes instance name and it is created right there, with the plan's disk.

A payment does not create a second catalog, does not touch any product, and needs no deploy. It only changes which groups you belong to. The rest of the platform already knows what to do with that.

---

## How a new product joins the platform

BR Atlas, SolarMap, and Tiballz came in the same way:

1. **Versioned image.** The code becomes a container image in GitHub's registry, with a version tag.
2. **Stack on the cluster.** The service runs as a stack on our Docker Swarm, with a healthcheck.
3. **Public address.** A new hostname on the Cloudflare tunnel. No port opened at home.
4. **Sign-in.** An application in Authentik, reusing the house identity.
5. **Record.** An entry in the control plane says who sees and who gets in. The tile shows up in the console right away.
6. **Eyes.** Usage analytics on our own Umami and a monitor on the healthcheck that alerts if the service goes down.

None of this is a new project per product. It is a list of steps that repeats, which is why a product goes from first commit to the console in days, not months.

---

## How a change reaches production without surprises

Launching is the easy part. Changing every day without breaking things is what matters.

- **Every merge to `main` with a Conventional Commits title** (`feat`, `fix`) produces a new version, with a tag and a GitHub release.
- **The image is built, smoke-tested, and scanned for vulnerabilities** before it exists as a version.
- **Deploy is only called once the image is in the registry.** A webhook tells Portainer, which pulls exactly that version.
- **Swarm only switches if the new one is healthy.** With healthchecks and automatic rollback: if the new version does not come up, the old one returns on its own. Where possible, the new container starts before the old one leaves.
- **Rolling back is pinning the previous tag** and calling the same webhook.
- **Infrastructure is code too.** Support stacks, like the tunnel and Authentik itself, live in git; a push to a stack's folder triggers its deploy.

On top of that there is a daily vulnerability watch over everything running in the lab, with an alert when an image falls behind.

One honest note: the console itself may be out for a few seconds during its own deploy. It is control plane and was designed to be allowed to blink. Products do not blink with it, because they do not depend on it to work.

---

## What we don't pretend

This is a home lab with three machines, not an AWS region. The edge is Cloudflare's, the tunnel connectors run on more than one node so the lab does not hang on a single machine, and the company site lives outside the lab, on Netlify. But there are no three availability zones in the basement, and we don't draw diagrams as if there were.

What there is, is discipline: one sign-in, group permissions denied by default, payments that only write groups, versioned deploys with automatic rollback, and the split between what changes the platform and what delivers the product. That is what lets us ship fast without betting the availability of the people who trust our products.

---

## Try it

1. Create your free account and open [console.brenon.cloud](https://console.brenon.cloud).
2. Open the Free plan services: SolarMap, BR Atlas, Tiballz, Draw, Akash Console Air.
3. If you want your own agent, subscribe to Basic or Pro and find Hermes in the dock.

On the [home page](/#products) every product and service shows whether it is public, free tier, Basic and Pro, or internal only.

---

## Links

- **[console.brenon.cloud](https://console.brenon.cloud)**: the console.
- **[Authentik on Brenon Cloud](/blog/authentik-sso-on-brenon-cloud)**: how single sign-on was set up.
- **[How much it costs to run your own cloud](/blog/how-much-to-run-your-own-cloud)**: the hardware and the bill.
- **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: the platform's spec and architecture, in the open.
