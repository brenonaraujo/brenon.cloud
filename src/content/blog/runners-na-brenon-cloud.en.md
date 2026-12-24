---
title: Why Did We Stop Relying Only on GitHub Runners and Start Running CI at Home?
description: Our agentic flow opened 292 PRs and merged 267 in the first 23 days of December, and the harness runs CI on every push. The bill followed: the plan's 3,000 minutes were gone by the 15th, US$ 32 in extra charges came next, and the budget stopped our deliveries twice. In one day we moved the tests of 13 repositories to our own machine and kept GitHub as the backup. Here are the numbers, the screenshots and what broke along the way.
date: 2026-12-23
author: Brenon Araujo
tags: [brenon-cloud, ci-cd, github-actions, self-hosted-runners, git-meta-harness, loop-engineering, agentic, docker, podman, grafana]
cover: /images/blog/runners-na-brenon-cloud-cover-en.svg
coverFallback: /images/blog/runners-na-brenon-cloud-cover-en.svg
---

# CI Moved In With Us

On December 22, our agents stopped shipping. The code was ready. What stopped was GitHub Actions, because the monthly budget had run out. We raised the limit, and the next day it ran out again.

That changed the question. If [Brenon Cloud](https://brenon.cloud) already runs our products, why doesn't it also run the path that leads to them?

Today it does. This post covers why we brought the runners home, how they work, what they used to cost, what broke along the way, and why GitHub is still in the design, now as the backup.

---

## The bottleneck is whoever verifies

In [Loop Engineering](/blog/agentic-loop-engineering) and in [git-meta-harness](/blog/git-meta-harness) we keep repeating one line: in an agentic flow, the bottleneck is whoever verifies. The agent writes fast. What you can trust is what got past the sensors, and almost every sensor runs in CI.

Now multiply that. In December, agents were working at the same time on Urna and Profitt, which run with git-meta-harness, and also on OficinaCloud, BR Atlas and other projects. Every slice becomes a branch, every branch becomes a PR, and every fix QA asks for becomes another run.

![Agents from four projects open PRs, the jobs enter a single queue and three working slots serve them](/images/blog/runners-na-brenon-cloud-fila-en.svg)

The month in numbers, up to the 23rd:

| | December 2026 |
|---|---|
| PRs opened, across all repositories | 292 |
| PRs merged | 267 |
| PRs merged in Urna alone | 89 |
| CI runs in Urna alone | more than 1,200 |

Urna started counting on the 12th. One person does not ship 89 PRs in under two weeks on a single project. A loop does. Per-minute CI pricing was designed for a human pace, and ours no longer is.

---

## The bill

![GitHub Actions usage in December: the curve stays near zero until the 8th and goes past 55 dollars on the 23rd](/images/blog/runners-na-brenon-cloud-github-uso.png)

The GitHub plan we pay for includes 3,000 minutes a month. The chart shows total usage, free part included. The included minutes ran out on the 15th. From then on every minute costs US$ 0.006, and the month had already reached **US$ 32 in extra charges**. At the pace of the last two weeks, a full month would go past US$ 75.

It is not a fortune. The problem is the shape of the spending: the better the loop works, the more it costs. And when the limit hits, every project stops at once.

Looking closer, one more thing showed up: **about 35% of what we paid for was rounding**. GitHub bills each job in whole minutes, and almost two thirds of ours finish in under a minute. If you split CI into small jobs, as good practice tells you to, you pay for it.

On the other side there was a machine that is on all day anyway, with 12 threads, 64 GB of RAM and a CPU that usually sits near 5%. We covered what it costs in [how much it takes to run your own cloud](/blog/how-much-to-run-your-own-cloud).

---

## The design

GitHub is still the memory of the loop. Issues, PRs, checks and history never left. The only thing that changed address was the execution.

```mermaid
flowchart LR
  AG[Agent loops] -->|open PR| GH[GitHub: code, issues and checks]
  GH --> V{Repository variable}
  V -->|lab| RUN[Runner on Brenon Cloud]
  V -->|empty| HOS[GitHub runner]
  RUN -->|green or red| GH
  HOS -->|green or red| GH
  GH -->|result| AG
```

For the agent, nothing changed. It opens the PR, waits for the checks and reads the result in the same place as before.

### One line per job

The whole switch, in each workflow, is this:

```yaml
runs-on: ${{ vars.CI_RUNNER || 'ubuntu-latest' }}
```

With the variable set, the job runs at home. Without it, it runs on GitHub. Going back takes no commit, no PR and no review: you delete a variable.

### One container per job

Bringing CI home means inviting code to run inside your network. And a good part of that code was written by agents, with dependencies nobody read line by line. Isolation came first.

![The job container reaches the internet, GitHub and package registries, but not the home network, internal services, the host's Docker, or its disks and GPUs](/images/blog/runners-na-brenon-cloud-isolamento-en.svg)

- **Disposable.** The container is born for a single job and is gone when it ends. Its GitHub registration also works only once.
- **No root on the host.** It runs on unprivileged Podman, with its own Docker inside. The Docker that serves production is invisible to it.
- **Outside the home network.** The rule that blocks the network lives outside the container, so the job has no way to remove it. If the rule goes down, the slot stops taking work.
- **Private repositories only.** On a public repository, a stranger can open a PR and run code on your machine. Those stayed on GitHub, where Actions is free.

### Many slots, three working

Each repository has its own slots, 21 in total. An idle slot takes about 70 MB. But only **three jobs work at the same time**, across all projects, with 2 CPUs each. The rest wait their turn.

CI also has lower priority than the products. If Urna needs the machine, the test waits.

---

## Running for real

This is Profitt's CI, with 13 jobs, running entirely at home:

![GitHub Actions page with Profitt's 13 jobs green and a total duration of 7 minutes and 9 seconds](/images/blog/runners-na-brenon-cloud-github-rodada.png)

And this is GitHub's own log telling where the job ran. The runner is ours, and the last line, in Portuguese, is the queue reporting a wait of 0 seconds:

![Job log showing the runner name, the CPUs it was given and a zero-second wait](/images/blog/runners-na-brenon-cloud-github-log.png)

Is it slower? It depends on the job:

| Job | GitHub | Brenon Cloud |
|---|---|---|
| Urna: API tests | 11m51s | 12m10s |
| Urna: image and scan | 2m38s | 3m28s |
| OficinaCloud: backend | 4m46s | 2m51s |
| OficinaCloud: frontend | 4m54s | 5m13s |
| Profitt: backend tests | 12m02s | 5m01s |

Job by job, most of them are close or faster. The full run is a different story: GitHub opens ten machines at once, and we have three slots. OficinaCloud's full CI took 8m31s at home, while competing with another run, against something between 4 and 7 minutes there. For a loop that works through the night, that is a trade worth making.

---

## What broke along the way

The migration took one afternoon and one evening. Four things taught us more than the rest:

| What happened | What it was | What stayed |
|---|---|---|
| The disk with the most free space was the wrong one | It holds Urna's database, and it stalls when containers are created | CI uses another disk. The issue history already had the answer |
| A timing-sensitive test failed only at home | The container had a quota of 2 CPUs but could see 12, and started work for 12 | Each job is pinned to its 2 CPUs |
| Lint rejected code that passed on GitHub | The working folder had a different path, and the cache stored the old one | The same path GitHub uses |
| One project needed `docker compose`, another needed Chrome | GitHub's machine ships with a lot of tools nobody notices they depend on | The runner image got those pieces, plus its own test |

The first one deserves attention. The warning about the disk was written in issues another agent had closed days earlier. That is what memory in files and issues is for: the next one to arrive does not repeat the mistake.

---

## GitHub as the backup

We did not cancel anything. The paid GitHub plan stays, for **US$ 4 a month**, and now it has another role: redundancy.

- **If the machine at home goes down**, the variable is removed and the tests go back to GitHub, with the month's 3,000 minutes waiting.
- **Publishing and deploys stay there.** Those are the jobs that carry secrets, and they don't need to pass through our machine. They should fit in the included minutes.
- **Public repositories stay there**, for free.

It is the same idea as in the [console](/blog/console-brenon-cloud): know what goes down together with what. Before, running out of budget stopped every project. Now home and GitHub cover for each other.

> **System design lesson:** good redundancy is the kind you can turn on without thinking. If going back depends on a PR, it won't be there when you need it.

---

## You can see it

Automation nobody watches breaks in silence. CI got its own Grafana dashboard:

![CI dashboard in Grafana, with slots up, jobs working, failures, savings, CPU and memory use and a timeline of each slot](/images/blog/runners-na-brenon-cloud-grafana.png)

The blue blocks are real jobs, first from OficinaCloud and then from Profitt. The lone red mark is a slot we turned off on purpose, to see whether the dashboard would catch it.

Another strip answers the question that matters most when your products live in the same place: is CI getting in the way?

![Machine CPU reaching 50% during CI, database disk writes between 1 and 3 milliseconds and Urna's response steady at 1 millisecond](/images/blog/runners-na-brenon-cloud-grafana-impacto.png)

So far, no. CPU climbs to about half, database disk writes stay between 1 and 3 ms, and Urna's response time doesn't move. Its traffic was low at that hour, so the real answer comes with the next peak.

And since a dashboard only warns whoever is looking at it, three alerts leave the house:

![Uptime Kuma event list with the three CI monitors and the test alarm](/images/blog/runners-na-brenon-cloud-kuma.png)

The detail is where Uptime Kuma lives: [on Akash](/blog/uptime-kuma-on-akash), outside our home. The machine sends a signal every 30 seconds. If the whole house goes dark, the signal stops and the alert still arrives. The red alarm in the screenshot was a test.

---

## The first day's scoreboard

From the dashboard snapshot, taken on the first evening:

| | |
|---|---|
| Jobs run at home | 120 |
| Passed | 114 |
| Failed | 6: four from our own adjustments during the migration and two from code tests |
| Average wait in the queue | 37 seconds |
| What GitHub would have charged | US$ 1.48 |

The savings are still small, because it has only been a few hours. What really changed was the relation between cost and pace: one more loop running now costs time in the queue, and no longer another line on the invoice.

## What is still fragile

- **It is a single machine.** The backup exists, but switching to it is still manual.
- **A container isolates less than a virtual machine.** For our own code in private repositories, we accept that. For a stranger's code, we wouldn't.
- **Three slots have a limit.** If the queue grows, the dashboard will show it and we decide with numbers.
- **GitHub can change the rules.** It once [announced a per-minute charge for self-hosted runners](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/) and then postponed it.

---

## Is it worth it for you?

If you have one project and a few PRs a week, no. The included minutes are enough, and GitHub's machine is better cared for than yours.

It starts to make sense when three things happen together: loops shipping in parallel, private repositories and a machine that is already on. Then CI stops being a service you buy by the minute and becomes one more piece of your platform.

The loop already wrote, reviewed and published. Now it verifies at home too.
