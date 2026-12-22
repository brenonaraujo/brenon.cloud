---
title: git-meta-harness — From Loop Engineering to a Team That Ships
description: git-meta-harness takes what we learned from SDD, SPDD, and loop engineering and turns it into a framework that builds, on demand, a delivery harness for each project. Discovery and delivery agents, GitHub as memory, and one real cycle told from spec to release, including what broke along the way.
date: 2026-08-27
author: Brenon Araujo
tags: [ai, agentic, sdd, spdd, loop-engineering, meta-harness, hermes, github, autonomous-agents]
cover: /images/blog/git-meta-harness-cover.svg
coverFallback: /images/blog/git-meta-harness-cover.svg
---

# git-meta-harness — From Loop Engineering to a Team That Ships

> **Version 2 of this post, December 22, 2026.** The text went through a full revision: it was rewritten from start to finish to explain the concept better, and it now covers v1.16 of the framework and the projects that came after the first version, from August.

**git-meta-harness** brings together what we have learned so far from SDD, SPDD, and loop engineering in a single framework. You hand it a spec, or a repository that already exists, and it builds a **delivery harness** made for that project: discovery agents that decide what to build, delivery agents that build and verify it, and GitHub keeping a record of every step. That team runs the whole cycle, from idea to release, and then starts again.

In [Agentic Loop Engineering](/blog/agentic-loop-engineering) we showed the loop working. But we had put it together by hand. On the next project it all started over: pick the stack, write the roles, wire the CI, invent labels, explain to the agent that green tests are not a release. git-meta-harness exists so that setting up the loop takes one command.

This post explains how it works and then follows a real project, Canteiro, from the spec to the last closed phase, including what went wrong.

---

## Three words before we start

- **Harness** is everything around the model that makes the work come out right: roles, context, tools, checks, and the rule for when to stop.
- **Loop** is the harness in motion: discover, plan, execute, verify, ship, repeat.
- **Meta-harness** is what makes harnesses. You describe the project and it builds the harness for that project.

```mermaid
flowchart LR
  IN[Spec or existing repository] --> MH[git-meta-harness]
  MH --> A[Mandaí harness]
  MH --> B[Canteiro harness]
  MH --> C[Clinicsy harness]
  A --> LA((loop))
  B --> LB((loop))
  C --> LC((loop))
```

There is one framework. Each project gets a different harness, and each harness runs its own loop.

---

## What each technique left us

SDD, SPDD, and loop engineering are usually presented as alternatives. In practice, each one solved a piece and left another open:

| Technique | What we learned | What stayed open | Where it lives in git-meta-harness |
|---|---|---|---|
| **SDD** | The spec is the contract. Agents fill ambiguity with invention. | Who writes the spec, and what happens after the code | `docs/SPEC.md` is the input to everything |
| **SPDD** | A product needs a chain: problem, acceptance criteria, architecture, slices. Each phase calls for a specialist. | Good documents do not guarantee delivery | **Discovery** agents, writing on the issues |
| **Loop engineering** | The bottleneck is whoever verifies. Repeating with good verification beats getting it right the first time. | The loop was assembled by hand for each project | **Delivery** agents, sensors, and the automatic cycle |

Put together, they form one continuous line. SDD provides the input, SPDD provides discovery, and loop engineering provides delivery and the way back. git-meta-harness is that fit written down in files, versioned in git, and ready to be instantiated.

---

## How a harness is born

```bash
gmh seed my-app --spec ./SPEC.md --github you/my-app
```

That command leaves the repository with a team ready to work:

1. the spec in `docs/SPEC.md`;
2. the `harness/` folder, with roles, workflow, rules, and checks;
3. a **domain expert created for that product**, from the spec;
4. CI that fits the stack;
5. the labels and the first issue on GitHub;
6. the scheduled loop, which wakes the team up on its own.

From then on, the conversation that created the project is over. The work continues through issues.

### What is fixed and what changes

The process is always the same: one issue, one branch, one PR, verification before the merge, and decisions on record. Everything else adapts to the project, and that is what "on demand" means here. Four harnesses that came out of the same framework:

| | [Mandaí](https://github.com/brenonaraujo/mandai-v2) | [Canteiro](https://github.com/brenonaraujo/canteiro) | [home.cloud](https://github.com/brenonaraujo/home.cloud) | [Clinicsy](https://clinicsy.app) |
|---|---|---|---|---|
| **Product** | community group buying | tool and machinery rental | our own cloud platform | clinic management |
| **Starting point** | empty repository | empty repository | spec and architecture | live product with customers |
| **Domain expert** | neighborhood group buying | peer-to-peer rental | platform and console | clinic routine and LGPD |
| **Stack** | Go and Nuxt | Go and Nuxt | Vue and Go | Next.js and Firebase |
| **Where the agents run** | Hermes | Hermes | Hermes | Claude Code |
| **Who approves the merge** | a person | QA, by the owner's decision | a person | a person, PR by PR |

Clinicsy stores health data, so its team gained a role the framework does not ship: security. Canteiro was a lab, so the owner gave up approving each merge. These are project decisions, written in `harness/PROJECT.md`, which wins over the framework default whenever the two disagree.

---

## Discovery and delivery

The team has two halves and one coordinator. The `team-manager` reads the state of the project, decides the next step, and calls whoever needs to come in. It does not write code.

```mermaid
flowchart TB
  IN[Spec, idea, or existing code] --> TM[team-manager]
  TM --> DISC
  subgraph DISC [Discovery: what to build]
    direction LR
    DE[project domain-expert] --> SA[solutions-architect]
  end
  DISC -->|issue ready to build| DELI
  subgraph DELI [Delivery: build and prove]
    direction LR
    B[backend and frontend] --> QA[quality-assurance]
    QA --> OPS[devops]
  end
  DELI --> REL[Release]
  DELI --> NEW[What is missing becomes a new issue, back to the team-manager]
```

**Discovery** turns intent into work that can be executed:

- The `domain-expert` writes the expected behavior, the acceptance criteria, and the edge cases, in the language of the business. It does not choose screens or tables.
- The `solutions-architect` defines what "done" means technically, the risks, and the architecture decisions.

If the project already exists and has no spec, discovery starts earlier: the team reads the code and the history and writes the spec, marking each statement as **confirmed**, **inferred**, or **gap**. A person settles the open questions before any feature work.

**Delivery** turns the ready issue into running software:

- `backend-engineer` and `frontend-engineer` implement it and open the PR.
- `quality-assurance` tries to fail it. It brings the system up and tests the behavior, without trusting the builder's report.
- `devops-engineer` takes care of the pipeline and the infrastructure.

Not every issue goes through everyone. Its type sets the path:

| Issue type | Path |
|---|---|
| Feature | domain-expert → architect → builder → QA |
| Technical or debt | architect → builder → QA |
| Infrastructure | architect → devops → QA |
| Bug | domain-expert or architect, depending on the cause → builder → QA |

---

## The loop, end to end

Every feature goes through the same states, and each state is a GitHub label:

```mermaid
stateDiagram-v2
  [*] --> triage
  triage --> refined: acceptance criteria
  refined --> ready: definition of done
  ready --> in_progress: branch created
  in_progress --> in_review: PR open
  in_review --> qa: sensors green
  in_review --> in_progress: failed
  qa --> done: validated and merged
  qa --> in_progress: rejected
  done --> [*]
```

GitHub is the team's memory. The issue holds the context and the decisions, the label says where the work stands, the PR is the delivery, and Actions runs the checks. If an agent dies halfway, the next one reads the issue and carries on. Nothing depends on a chat history.

**What keeps the loop turning.** On Hermes, a scheduled job wakes the `team-manager` every two minutes. It reads issues and PRs, moves what can be moved, calls the next agent, and leaves. A second job, every five minutes, checks that the first one is still alive. On Claude Code the contract is the same, but the framework does not install that alarm clock yet.

**What makes the loop stop.** There are 15 sensors: lint, vulnerabilities, tests, API contract, image, load, and others. Some of them watch the process itself. Sensor 13, for example, keeps a feature from being built without acceptance criteria and a definition of done recorded on the issue. An issue only closes with the required sensors green and the approval of whoever the project named.

---

## One full cycle: Canteiro

[Canteiro](https://github.com/brenonaraujo/canteiro) is a peer-to-peer marketplace for renting tools and machinery, with booking, payment, deposits, and damage charges. The repository is public, so you can check everything below (the issues are in Portuguese).

| Time | What happened |
|---|---|
| 0 | [Issue #1](https://github.com/brenonaraujo/canteiro/issues/1) opened with the spec |
| 8 min | `domain-expert-canteiro` posts the refinement |
| 17 min | `solutions-architect` posts the definition of done |
| 22 min | `team-manager` opens seven phases, from foundation to reviews |
| 13 h | first phase merged |
| 48 h | booking and payment merged |
| under 60 h | all seven phases closed |

### The green PR that did not work

The most interesting part is in [issue #5](https://github.com/brenonaraujo/canteiro/issues/5), booking and payment.

The builder said it was done. The `team-manager` checked, found lint red, and sent it back. The builder fixed it and CI went fully green. Then QA brought the system up and called the new routes: **a 500 or a 404 on every one of them**. The code existed and passed its tests, but the migrations were not in the commit and nobody had wired the routes into the server. Coverage on the new packages was also below the requirement, and CI missed it because its threshold had been loosened in an earlier phase.

QA only approved on the sixth round, after walking through all seven routes with the system up. From PR to approval it took three hours, with nobody in the middle.

In a single-agent flow, that first "done" with green CI would have gone to main.

### The owner changes the rule

With QA approved, the loop stopped to wait for a person. I replied on the issue:

> validado, mas jamais espere por validacao minha, apenas orquestre uma decisao!
>
> *(validated, but never wait for my validation, just orchestrate a decision!)*

The team merged, and later the rule went [into the project file](https://github.com/brenonaraujo/canteiro/commit/e940bf9). The degree of autonomy is a setting of the harness: on Canteiro QA approves, on Clinicsy every merge waits for a person.

### What the loop did not see

With all seven phases closed, someone still had to use the site. Google login returned a 503, because the credential was not configured in production, and the look was still the template's. Both became issues, the team fixed them, and my answer was [one more issue](https://github.com/brenonaraujo/canteiro/issues/30): "infelizmente nada melhorou" (unfortunately nothing got better). After that the site still went down twice.

Each problem came in through the same door, became an issue, followed the path for its type, and closed with a PR. In total, 17 issues and 18 PRs in five days. Canteiro did its job as a lab and is no longer online, but the trail is still there.

The lesson is simple: a closed phase measures what the spec asked for and what the sensors know how to measure. Someone still has to open the product and use it.

---

## The second loop

So far we have talked about the loop that ships software. There is another one around it, and it is what earns the "meta" in the name: **when a project fails in a new way, the fix goes into the framework, and the next projects are born with it.**

```mermaid
flowchart TB
  FW[git-meta-harness] -->|materializes| H[Project harness]
  H -->|runs| L[Delivery loop]
  L -->|ships| P[Product]
  L -->|new failure| R[Rule, sensor, or command]
  R -->|new version| FW
```

It has happened several times:

| What failed | What went into the framework |
|---|---|
| **Mandaí:** six builders in parallel in the same folder, two declared the same interface, and about four hours of work were lost | Sensor 10: each slice declares the files it touches, and overlapping slices do not run together |
| **Mandaí:** the specialists delivered nearly finished code on the issue, and the builder just copied it | Sensor 11: warns when discovery goes past the "what" and into the "how", which belongs to the builder |
| **home.cloud:** the agent read the instructions, but the loop never started, and the board sat in triage | `gmh seed`, which installs the loop, and sensor 14, which proves it is alive |

The version with `gmh seed` came out on the night of August 31. Canteiro was born with it less than two hours later, and had its backlog open in 22 minutes. One project's failure became the next one's starting point.

Inside each project there is a smaller version of the same idea. `gmh evolve` reads comments exported from the issues and proposes changes to personas and skills. It only proposes; a person changes the file, after reading it.

---

## What about Stanford's Meta-Harness?

After publishing the framework, we found out the name was already in use. In March 2026, Stanford IRIS Lab published the paper [Meta-Harness: End-to-End Optimization of Model Harnesses](https://arxiv.org/abs/2603.28052). The two are independent and take care of different layers:

- **Stanford's** improves the code around the model. An agent reads previous attempts, writes a new version of the harness, and measures the result on a benchmark.
- **Ours** builds the team around the project. The result is measured in approved PRs and a working product.

One can run inside the other: each agent on our team has a model harness underneath, today Hermes or Claude Code. We did borrow one idea from the paper for `gmh evolve`: keep the full trail in files instead of summarizing everything into a prompt.

---

## What is still missing

- **The automatic loop depends on Hermes.** On other runtimes the team and the rules work, but someone has to start them.
- **Agents get stuck.** On Canteiro, builders hung without publishing anything and the `team-manager` had to call another one with smaller instructions. The loop recovers, but it spends time and tokens.
- **QA tests APIs better than experience.** The template look got through every Canteiro phase. The interface sensor checks the code of the screen, but it cannot tell whether the screen is any good.

---

## What stays

With SDD, we learned to write down what we want. With SPDD, to think the product through before the code. With loop engineering, to build a cycle that verifies its own work. Each step took part of the operation off our hands and left us a larger share of the decisions.

git-meta-harness is the next step: the whole cycle becomes something you **instantiate**. You describe a product, and within minutes there is a team that understands that domain, knows what done means, distrusts its own "done", and leaves everything written where anyone can read it. And the next mistake it makes will improve the team of a project you have not even started yet.

### Try it

1. Read [Canteiro's issue #1](https://github.com/brenonaraujo/canteiro/issues/1) and then [#5](https://github.com/brenonaraujo/canteiro/issues/5). It is the quickest way to see the team at work.
2. Write one page saying what your product does, for whom, and what stays out.
3. Run `gmh seed` with it, following the [guide](https://github.com/brenonaraujo/git-meta-harness/blob/main/docs/SEED.md), and follow along on the issues.

---

## Links

- **[git-meta-harness](https://github.com/brenonaraujo/git-meta-harness)**: the framework, MIT licensed, with the `gmh` CLI.
- **[Canteiro](https://github.com/brenonaraujo/canteiro)**, **[Mandaí](https://github.com/brenonaraujo/mandai-v2)**, and **[home.cloud](https://github.com/brenonaraujo/home.cloud)**: three public projects with the harness and the full trail.
- **[Agentic Loop Engineering](/blog/agentic-loop-engineering)**: the previous post, with SDD, SPDD, and the first loop.
- **[The Brenon Cloud console](/blog/console-brenon-cloud)**: the platform the home.cloud harness ships.
- **[Meta-Harness, Stanford IRIS](https://arxiv.org/abs/2603.28052)**: the paper and the [code](https://github.com/stanford-iris-lab/meta-harness).
- **[Hermes Agent](https://hermes-agent.nousresearch.com/docs/)**: the runtime where the automatic loop runs.
