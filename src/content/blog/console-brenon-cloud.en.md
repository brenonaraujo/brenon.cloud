---
title: The Brenon Cloud console — a hands-on system design lesson
description: Behind Octamap, BR Atlas, SolarMap, Tiballz, and Hermes there is a single platform. This is a tour of the console, identity, authorization, billing, and the delivery loop, with the diagrams and system design patterns that let us launch and change products without taking down the people using them.
date: 2026-12-18
author: Brenon Araujo
tags: [brenon-cloud, console, system-design, platform, authentik, stripe, docker-swarm, deploy, architecture]
cover: /images/blog/console-brenon-cloud-cover.svg
coverFallback: /images/blog/console-brenon-cloud-cover.svg
---

# The Brenon Cloud console

In the last few months we shipped [Octamap](/blog/octamap-como-nasceu), [SolarMap and BR Atlas](/blog/solarmap-e-br-atlas), Tiballz in 3D, and Hermes instances on the paid plan. Each is a different product for a different audience. None of them had to invent sign-in, billing, permissions, or deploys.

All of that lives in a single platform, and its front door is the **console**, at [console.brenon.cloud](https://console.brenon.cloud).

This post is a tour of the console and the structure behind it. It is also a hands-on system design lesson: every part comes with a diagram of how it works and the pattern being applied, in a system that is live and that you can open right now.

---

## The big picture

Before the details, the whole picture.

```mermaid
flowchart TB
  U[Person in a browser or app] --> NET[Site and blog on Netlify]
  U --> CF[Cloudflare edge] --> T[Tunnel]
  T --> CON
  T --> PRD
  subgraph LAB [Home lab]
    CON[Console] --> CTL[Control plane]
    CTL --> DB[(Control plane database)]
    CON --> IDP[Authentik]
    PRD[Products] --> IDP
    CTL --> IDP
  end
  CTL --> STR[Stripe]
```

A few decisions already show here:

- **The company site lives outside the lab.** If the lab goes down, the blog and the products page stay up.
- **No port open at home.** All traffic comes in through the Cloudflare tunnel, which is opened from inside the lab outward. The tunnel connectors run on more than one node, so reaching the lab does not hang on a single machine.
- **One identity provider for everything.** Console, control plane, and products all talk to the same Authentik.
- **Everything inside the lab runs on Docker Swarm across three machines.**

> **System design lesson:** draw the boundaries first. Knowing what sits inside and outside your system (site, edge, payments) decides what goes down together when something breaks.

---

## What the console is for

Think of the AWS console, at home scale. You sign in once and find:

- **Your services.** Each tile is a service your account can open. Free accounts see Draw, Akash Console Air, MinIO, SolarMap, BR Atlas, Tiballz, Profitt, and OficinaCloud. Basic or Pro subscribers also see their own Hermes instance. The team sees the operations tools.
- **Your account and plan.** Free, Basic (R$ 29.90/month), or Pro (R$ 79.90/month), with the subscription managed right there.
- **Your Hermes.** On a paid plan you get an agent instance of your own, with its own disk, and talk to it from the console dock, by chat or terminal.
- **Details for each service**, with last access, favorites, and notifications.

The console is a **shell**. It holds no product data and does not sit in any product's path. Everything that follows comes from that.

---

## Control plane and data plane

The most important reliability idea AWS publishes, applied here.

| | Control plane | Data plane |
|---|---|---|
| What it does | create, change, delete, list | the job of what already exists |
| Examples here | open the console, change the catalog, subscribe to a plan, create a Hermes instance | use Octamap, play a match, talk to your Hermes, open Draw |
| If it fails | "I can't change anything right now" | "what I was using stopped" |

```mermaid
flowchart LR
  I[Identity] --> CP["Control plane: console, catalog, billing, deploy"]
  I --> DP["Data plane: Octamap, BR Atlas, SolarMap, Tiballz, Hermes"]
  CP -. configures .-> DP
```

The arrow from control plane to data plane is dashed on purpose: it **configures**, but it is not in the path of each request. A product that is already running asks the console nothing in order to serve you.

This is testable. The platform has a **static stability** test:

```mermaid
sequenceDiagram
  participant Op as Operations
  participant Con as Console
  participant H as Existing Hermes instance
  participant N as New instance
  Op->>Con: take the console down
  Op->>H: health and chat
  H-->>Op: still answering
  Op->>N: try to create
  N-->>Op: may fail, and that is fine
  Op->>Con: bring the console back
```

If the existing instance stops when the console goes down, it is a design bug, and we fix the design.

> **System design lesson:** separate the path that changes the system from the path that delivers the service, and give the second a higher availability target. Then prove with a test that the second does not depend on the first at runtime.

---

## Authentication: one sign-in for the whole house

There is a single identity provider, [Authentik](/blog/authentik-sso-on-brenon-cloud). Every product talks to it over OpenID Connect. You create the account once, with e-mail or by signing in with Google or X, and the same account opens the console and the products.

What happens when you open the console:

```mermaid
sequenceDiagram
  participant P as Person
  participant C as Console
  participant A as Authentik
  participant K as Control plane
  P->>C: opens console.brenon.cloud
  C->>A: redirect to login with PKCE
  A-->>P: login screen, Google or X
  P->>A: signs in
  A-->>C: authorization code
  C->>A: exchanges the code for a token
  A-->>C: token with the account's groups
  C->>K: asks for the catalog
  K-->>C: services and who may see each
  C-->>P: tiles filtered by your groups
```

Two simple rules complete the picture:

- **What is public stays public.** The site, the blog, the games, and the status page never ask for a login.
- **Internal tools stay behind a door.** Operations panels have an authentication proxy in front. Without a session and the right group, not even the service's login screen shows up.

Authentik follows the control/data plane rule too: if it is down, new logins fail, but whoever already has a session keeps going.

> **System design lesson:** centralize identity and distribute verification. Each service validates the token on its own; nobody but the provider stores passwords.

---

## Authorization: who sees and who gets in

Permission here is a group. Free, Basic, and Pro are groups. The operations team is a group. No product decides on its own who can do what.

The **control plane** keeps the record of every service in the house: name, address, description in Portuguese and English, and two lists that never mix:

1. **Who sees** the tile in the console.
2. **Who can get in** through single sign-on.

```mermaid
flowchart TB
  R[Service record in the control plane] --> V[Who sees]
  R --> E[Who gets in]
  V --> CON[Console shows or hides the tile]
  E --> PUB[Publish]
  PUB --> AK[Authentik accepts only those groups]
  AK --> GATE{Login to the service}
  GATE -- right group --> OK[In]
  GATE -- wrong group --> NO[Blocked]
```

Security lives in the second list, not the first. Hiding a tile is user experience. What really blocks is Authentik, which only lets people in the published groups authorize the application. If someone types the address of an internal tool, the hidden tile does not matter: the login refuses.

Three rules hold this up:

- **Deny by default.** "Any account" is valid for seeing a tile, never for getting into a service.
- **Publishing converges.** On publish, the control plane writes the full list of allowed groups into Authentik and removes whatever is left over. No permission lingers from an old configuration.
- **Single source.** The console never invents a tile. If it is not in the record, it does not show.

And if the control plane is down? The console ships with a built-in fallback catalog and keeps opening, with the known services. You lose what is new, not access.

> **System design lesson:** do not confuse visibility with authorization. The interface hides; the boundary blocks. And when the source of truth is down, degrade gracefully instead of breaking.

---

## Billing: a payment only writes a group

Billing runs on Stripe, with a separate account per product. The flow:

```mermaid
sequenceDiagram
  participant P as Person
  participant C as Console
  participant K as Control plane
  participant S as Stripe
  participant A as Authentik
  P->>C: picks Basic or Pro
  C->>K: asks for a checkout
  K->>S: creates the payment session
  S-->>P: payment page
  P->>S: pays
  S->>K: signed event
  K->>K: checks the signature and stores the plan
  K->>A: adds the account to the plan's groups
  K-->>P: welcome e-mail
  C->>K: what is my plan
  K-->>C: Basic active
  C-->>P: new plan and Hermes unlocked
```

Details that make a difference:

- **Every Stripe event is verified by its signature** before anything else. An event without a valid signature is rejected.
- **The plan is applied as a final state, not an increment.** The control plane computes the groups that plan should have and leaves the account exactly like that. If Stripe resends the same event, the result is the same. If the subscription is canceled or changes plan, the same computation removes the groups that no longer apply.
- **If it fails, Stripe tries again.** If something goes wrong midway, the control plane answers with an error and Stripe redelivers later.
- **The console remembers your plan for 24 hours.** The first screen already shows the right plan without waiting on the network, and the cache refreshes right after a payment.

A payment does not create a second catalog, does not touch any product, and needs no deploy. It only changes which groups you belong to. You create your Hermes instance in the console itself, with the plan's disk.

> **System design lesson:** treat external events as untrusted and repeatable. Verify the origin, apply the desired state instead of adding up changes, and let the sender retry.

---

## How a service joins the console

BR Atlas, SolarMap, and Tiballz came in the same way:

```mermaid
flowchart LR
  subgraph S1 [1. Run]
    direction TB
    A[Versioned image] --> B[Stack with healthcheck] --> C[Hostname on the tunnel]
  end
  subgraph S2 [2. Get in]
    direction TB
    D[Application in Authentik] --> E[Record in the control plane] --> F[Tile in the console]
  end
  subgraph S3 [3. Watch]
    direction TB
    G[Health monitor] --> H[Usage analytics]
  end
  S1 --> S2 --> S3
```

1. **Versioned image.** The code becomes a container image in GitHub's registry, with a version tag.
2. **Stack on the cluster.** The service runs as a stack on our Docker Swarm, with a healthcheck.
3. **Public address.** A new hostname on the Cloudflare tunnel.
4. **Sign-in.** An application in Authentik, reusing the house identity.
5. **Record.** An entry in the control plane says who sees and who gets in. The tile shows up in the console right away, with no console deploy.
6. **Eyes.** Usage analytics on our own Umami and a monitor on the healthcheck that alerts if the service goes down.

> **System design lesson:** turn onboarding into a contract. When every service comes in through the same six steps, the platform scales in products without scaling in exceptions.

---

## The delivery loop

Launching is the easy part. Changing every day without breaking things is what matters. This is the loop every change goes through:

```mermaid
flowchart TB
  subgraph CI [1. Integration]
    direction LR
    A[Branch] --> B[PR with CI and preview] --> C[Review and tests] --> D[Merge with Conventional Commits]
  end
  subgraph CD [2. Delivery]
    direction LR
    E[Tag and release] --> F[Build, smoke and scan] --> G[Image in the registry] --> H[Portainer webhook]
  end
  subgraph RUN [3. Production]
    direction LR
    I[Swarm swaps the version] --> J{Healthy?}
    J -- yes --> K[Live]
    J -- no --> L[Automatic rollback]
  end
  subgraph OBS [4. Observation]
    direction LR
    M[Health monitors] --> N[Usage analytics] --> O[Alerts]
  end
  CI --> CD --> RUN --> OBS
```

What each step guarantees:

- **Preview before merge.** Every PR gets a preview environment to see the change working.
- **The version is born from the merge.** A `feat` or `fix` title in Conventional Commits produces a tag and a release. Nobody picks a version number by hand.
- **Immutable artifact.** The image is built once, tested, and scanned. What goes to production is exactly what was tested.
- **Deploy only after the registry.** The webhook is only called once the image is published. Portainer pulls that version, not "the latest".
- **Rolling back is pinning the previous tag** and calling the same webhook.
- **Infrastructure goes through the loop too.** Support stacks, like the tunnel and Authentik itself, live in git; a push to a stack's folder triggers its deploy.

Inside the cluster, swapping versions follows a simple state machine:

```mermaid
stateDiagram-v2
  [*] --> Running: current version
  Running --> Starting: new version published
  Starting --> Healthy: healthcheck passes
  Starting --> RollingBack: healthcheck fails
  Healthy --> Running: old version leaves
  RollingBack --> Running: old version returns
```

Where the service allows it, the new container starts **before** the old one leaves, and whoever is using it does not notice. Where it does not, as with the console itself, the swap takes a few seconds offline. The console is control plane and was designed to be allowed to blink; products do not blink with it, because they do not depend on it.

What the monitors and usage analytics show becomes the next change, and the loop starts again. Outside it, a daily watch looks for vulnerabilities in everything running in the lab and alerts when an image falls behind.

> **System design lesson:** speed comes from safety, not the other way around. Immutable artifacts, a health gate, and automatic rollback are what make a Tuesday-afternoon deploy boring.

---

## What we don't pretend

This is a home lab with three machines, not an AWS region. There are no three availability zones in the basement, and we don't draw diagrams as if there were. A hardware fault can take down more than it would in a big cloud.

That is also why the patterns above matter so much. With little physical redundancy, software discipline is what limits the damage:

| Pattern | Where it shows up here |
|---|---|
| Separate control plane from data plane | console, catalog, and billing out of the products' path |
| Static stability | an existing product does not depend on the console to run |
| Single source of truth | the control plane record feeds the console and Authentik |
| Deny by default | getting into a service requires a published group |
| Visibility is not authorization | the console hides, Authentik blocks |
| Graceful degradation | fallback catalog and cached plan |
| Verified events and convergent state | signed Stripe webhook, plan applied as a final state |
| Immutable, versioned artifact | tagged image, tested once |
| Health-gated deploy | healthcheck and automatic rollback |
| Infrastructure as code | support stacks in git, deploy on push |
| Clear boundaries | site outside the lab, edge on Cloudflare, no open ports |

---

## Try it

1. Create your free account and open [console.brenon.cloud](https://console.brenon.cloud).
2. Open the Free plan services: SolarMap, BR Atlas, Tiballz, Profitt, OficinaCloud, Draw, Akash Console Air.
3. If you want your own agent, subscribe to Basic or Pro and find Hermes in the dock.

On the [home page](/#products) every product and service shows whether it is public, free tier, Basic and Pro, or internal only.

---

## Links

- **[console.brenon.cloud](https://console.brenon.cloud)**: the console.
- **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: the platform's spec and architecture, in the open.
- **[Authentik on Brenon Cloud](/blog/authentik-sso-on-brenon-cloud)**: how single sign-on was set up.
- **[How much it costs to run your own cloud](/blog/how-much-to-run-your-own-cloud)**: the hardware and the bill.
