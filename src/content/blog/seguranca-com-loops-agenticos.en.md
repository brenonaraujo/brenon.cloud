---
title: How we found more than 200 security problems in our services and fixed most of them within 5 days, while shipping new projects with the lessons built in
description: In December we asked our agent teams for a security review of four projects. Dozens of findings came out, each one got its own issue, and the fixes went to production in batches within a few days. This post covers how the findings surfaced, how the work was organized, and what went wrong along the way.
date: 2026-12-30
author: Brenon Araujo
tags: [ai, agentic, security, loop-engineering, meta-harness, github, appsec, autonomous-agents]
cover: /images/blog/seguranca-com-loops-agenticos-cover.svg
coverFallback: /images/blog/seguranca-com-loops-agenticos-cover.svg
---

# How we found more than 200 security problems in our services and fixed most of them within 5 days, while shipping new projects with the lessons built in

In December we asked the agent teams of four projects for a security review: a clinic management system, DevDojo, home.cloud and OficinaCloud. In three of them, findings became issues, issues became fixes, and the fixes reached production within five days. The fourth is still in progress. A fifth project, Urna, was rewritten in the same month with security already inside each delivery. Across the five, that was 316 issues in under two weeks, 238 of them already closed.

The "more than 200" in the title are the 217 issues of the four reviewed projects. Not every issue is a distinct flaw: the count includes alerts on third-party images and the work the review pulled in. Of those 217, 146 are closed, and none took more than five days.

The loops are the same ones we described in the [git-meta-harness](/blog/git-meta-harness) post. What changed was the kind of work: flaws instead of features. This post covers how the findings surfaced, how we organized the fixes, and what broke in the process.

One note before we start: there are no exploitation steps here, and anything still open is mentioned by topic only.

---

## The scoreboard

| Project | Period | Findings | Issues | Status |
|---|---|---|---|---|
| Clinic system | Dec 7 to 11 | 3 high, 14 medium, 5 low | 71 opened, 71 closed, 26 PRs | In production |
| DevDojo (engine and platform) | Dec 9 to 10 | 32: 1 critical, 5 high, 11 medium | 9 issues, 7 PRs | In production, with accepted risks on record |
| home.cloud | Dec 6 to 11 | Login proxy, CI, console, the harness itself and 46 alerts from the daily watch | 103 opened, 66 closed | Fixes in production; what remains open is mostly third-party images |
| OficinaCloud | since Dec 13 | Being handled | 34 opened | Fixes on `main`, rollout in progress |
| Urna | Dec 12 to 19 | No report: security as an acceptance criterion of v2 | 99 opened, 92 closed, 88 PRs | In production |
| **Total** | | | **316 opened, 238 closed** | |

The home.cloud count covers two repositories: 75 issues in a private security repository, 46 of them opened by the daily watch, and 28 in the public repository, with neutral titles that do not name the flaw.

The Urna row counts every issue of the rewrite, not only the security ones, because there the two cannot be separated: vote secrecy is a criterion of the same issue that delivers batched voting.

In DevDojo, less than 11 hours passed between opening the report and closing it. In the clinic system, which holds patient data and handles billing, it took four days.

---

## How the findings surfaced

There were three sources, and none of them is a magic scanner.

### 1. A security persona that only reads

Each team got a `security-engineer`: an independent persona that owns the topic and is not a subagent of the team manager. It receives a scope and a report contract, and the request ends in a report and decisions. Fixing is not part of it.

The contract is what makes the report useful:

- it states the commit analyzed, what was covered and what was left out;
- every finding has an identifier, severity, impact on the people using the product, evidence, a recommendation and an effort estimate;
- every finding says whether it was **tested** (in an emulator or on a local bench) or only **read** in the code;
- nothing runs against production, and no secret is read.

The split between "tested" and "read" looks like a detail, and it changed the order of the work. In the clinic system, the first thing the review found was that the test suite for the database rules was not loading the rules at all: in the emulator, 66 of 88 tests failed. That finding, rated medium, went to the front of the queue. Without it, nobody could prove that the fixes after it worked.

### 2. A local bench with a canary value

In the DevDojo engine, the critical finding was that a student could read the key that signs the conversation between the platform and the runtime: the compose file they submitted was interpolated with the worker's environment, and the value came back in the report logs. The persona confirmed it without touching production, using a canary variable in a local compose file.

In home.cloud, a known flaw in the login proxy (CVE-2026-40575) was found by two agents independently. The local bench showed something the advisory did not make obvious: upgrading the version while keeping the same configuration was still vulnerable.

### 3. A daily watch that uses no AI

For versions and images, we set up a daily check in a private repository: Trivy on the images, each product's advisories and the list of exploited flaws (KEV), compared against the inventory that comes from Portainer. It is a script. No agent decides what counts as a flaw.

The first dry run would have opened 96 issues at once. Before we turned writing on, the rule changed to one issue per product and one per image, and the first real run opened 40. One detail we recommend copying: when a source is down or an image could not be read, the summary says **verification incomplete** instead of going green.

---

## From report to production

```mermaid
flowchart LR
  R[Report] --> D{Owner decides<br/>per finding}
  D -->|fix| I[One issue<br/>per finding]
  D -->|accept| RA[Accepted risk<br/>on record]
  I --> DOD[Architect's DoD]
  DOD --> L[Ordered batch]
  L --> IMP[Implementer]
  IMP --> QA[QA in another session]
  QA --> SEC[Security sign-off<br/>on the exact commit]
  SEC --> M[Merge]
  M --> P[Production checked<br/>and logs for 30 min]
```

### Every finding has an owner and a decision

For each finding, the human picks one of three things: fix it, accept the risk, or defer it. What gets fixed gets its own issue. What gets accepted is written down too. In DevDojo that became an issue just for accepted risks, with eight rows, each with the reason and what would reduce the risk.

### Batches built around files, not severity

The team's architect built the batches by looking at which issues touch the same files. Three fixes that change the database rules go in series. One that shares no file with anything else can run alongside. The framework upgrade goes alone, so it can be rolled back without taking patient-data fixes with it.

Severity comes in afterwards, through the security persona, which can reorder. It changed four things in the clinic system's plan, and the main one was this: if the platform batch stalls, the batch that protects patient data does not wait.

Fixes also depend on each other. The WhatsApp webhook was being rejected by mistake, and its secret travelled in the URL. Opening the webhook before moving the secret out of the URL would have increased exposure, so both fixes went into the same issue.

### One implementer at a time

For security work we turned parallelism off. Each batch is a local branch, with one commit per issue and one implementer at a time. Only after the checks does it become one push, one PR and one merge. It is slower than fanning out ten agents, and it is what lets you know which change broke what.

### Whoever writes does not approve

QA runs everything again in another session, in a clean worktree. The most useful way it found to check a new test was to undo the fix locally and watch the test fail. If the test stays green without the fix, it proves nothing.

The security sign-off is valid for one **exact commit**. A new commit needs a new check, and the merge is pinned to that hash.

### Production gets checked too

Before each merge, the deploy to roll back to is written down, along with the triggers that would cause a rollback. Afterwards someone checks the pages, the headers and half an hour of logs, and records the counts in the issue. When a fix includes rotating a key, the rotation is part of the delivery: in DevDojo, the key between platform and runtime was rotated in production together with the hotfix.

In DevDojo the order was hotfix, wave 1, wave 2. The critical and high findings shipped first, on their own, and the rest came in two deliveries.

---

## One issue from start to finish

The scoreboard says little until you look inside an issue. This is the list of the clinic system filtered by the security label, with the report at the top and one issue per finding below it. The right-hand column is the comment count, almost all of it from the agents. The screenshots are in Portuguese, the language the teams work in.

![Closed issues of the clinic system with the security label: the review report and findings A1, A2, A3, M1, M3 and A5, each with 12 to 31 comments](/images/blog/seguranca-com-loops-agenticos-lista.png)

We picked finding A2 to open up. It was a permission flaw: nothing separated what an administrator could do to the clinic owner, so the owner could lose control of the clinic. The issue does not describe how to exploit it. It carries the impact, the recommendation and the acceptance criteria.

![Issue 100 of the clinic system: context, impact, recommendation and six acceptance criteria, including "no action leaves the clinic without an active owner"](/images/blog/seguranca-com-loops-agenticos-issue.png)

It took 37 hours and 39 minutes from open to close, with 31 comments. The actual work fit in two blocks, of 21 and 76 minutes. The rest was waiting for its turn in the batch and the release the next morning. Times below are Brasília time.

| When | Who | What happened |
|---|---|---|
| Dec 7, 8:08 pm | Manager | Opens the issue and calls the architect |
| 8:20 to 8:29 pm | Domain, architect and security | Business rules, DoD, DoD review and two adjustments. Ready in 21 minutes |
| Dec 8, 8:59 pm | Manager | Its turn in the batch comes up and the implementer is called |
| 9:16 pm | Implementer | Delivers, 17 minutes later |
| 9:26 pm | Security | Reviews the commit |
| 9:28 pm | QA | Sends it back: in 29 runs of the concurrency test, 3 answered error 500 instead of the refusal |
| 9:37 pm | Architect | Proves the cause, a read retry inside the database library, and adjusts the DoD |
| 9:58 pm | Implementer | Delivers the fix |
| 10:06 and 10:15 pm | Security and QA | Approve on the same commit: 28 runs, no failures |
| Dec 9, 9:13 am | Manager | In production, in batch 1, with 30 minutes of clean logs |

The QA rejection is the part that matters most. The test passed when it ran alone and only failed with four copies running at once. A reviewer in a hurry would have approved it.

![QA comment sending the delivery back: 3 failures in 20 runs with four copies at once, and the command table comparing the two commits, with hashes blurred](/images/blog/seguranca-com-loops-agenticos-qa-devolvido.png)

Of the 31 comments, 12 are from the manager, 6 from the architect, 5 from security, 4 from the domain expert, 2 from the implementer and 2 from QA. None are ours. Our part was approving the fix back in the report and giving the OK to release.

---

## Urna: when security is already in the acceptance criteria

Urna, our voting platform, had no findings report. Between December 12 and 19 it was rewritten as v2, with 99 issues and 88 PRs, and security came in a different way: as an acceptance criterion of each delivery, with proof required in the PR.

| Delivery | What the criterion required | How it was proven |
|---|---|---|
| Batched voting | Secrecy by construction, even with a batch of one vote | Design approved before any code |
| Hidden results | No channel leaks a partial result: response, size, header, timing, cache, metric, dashboard or log | Leak tests that block the merge |
| Autoscaling | Access only to the replica count of its own service | Lab proof that it is refused when creating a service, reading a secret or touching another stack |
| Dashboards and alerts | No label for account, session, IP or option | An automatic guard, checked with 49 mutations that must fail |
| Production mode | The voter's real IP accepted only through the tunnel | One positive and one negative proof, attached |

On top of that, every API PR runs Go vulnerability checks and Trivy on the image.

One example is the dashboards and alerts issue. It stayed open for 4 hours and 56 minutes, with 47 comments, one PR and five QA rounds. In the first one, QA rejected it because one of the alerts would never fire and the secrecy guard let one case through. The implementer fixed it, QA ran again, and so on until the fifth round.

![QA verdict on the fifth round of Urna's dashboards and alerts issue: approved, secrecy gate green, and right below it the merge that closes the issue, with hashes blurred](/images/blog/seguranca-com-loops-agenticos-urna-aprovado.png)

The difference from the other projects is cost. In the clinic system we paid for the review afterwards, with 71 issues. In Urna the domain expert and the architect wrote the secrecy requirement up front, and the loop only closed the issue with the proof. It is the same team of agents, and it is far cheaper.

---

## The loop in numbers

Everything below was measured on the issues and PRs themselves, through the GitHub API.

| Project | Issues closed | Median time to close | First opened to last closed | PRs merged | Comments on issues |
|---|---|---|---|---|---|
| Clinic system | 71 of 71 | 37 h | 3.7 days | 26 | 880 |
| DevDojo | 8 of 9 | 7 h | 11 hours | 7 | 10 |
| home.cloud | 66 of 103 | 6 h | 9.8 days | 52 | 979 |
| OficinaCloud | 1 of 34 | not applicable | in progress | 29 | 128 |
| Urna | 92 of 99 | 3 h | 7 days | 88 | 1,771 |
| **Total** | **238 of 316** | **11 h** | | **202** | **3,768** |

Of the 238 closed issues, 36 closed in under an hour, 155 in under a day and 201 in under two. The slowest took 4.8 days.

**How many PRs per issue.** It depends on how the project groups work. In the clinic system the 71 issues shipped in 26 batch PRs, with 529 commits, and each issue cites one PR at the median and four at most. In Urna it is almost one to one: 88 PRs, 76 of them linked directly to the issue they close, with 730 commits.

**How many round trips.** In the clinic system, QA gave 58 approvals and 7 rejections, across 6 issues. In Urna there were 104 QA reports on 63 issues, and 24 of those needed two rounds or more. The record was six.

**Who talks in the loop.** The comments split like this:

| Role | Comments | Share |
|---|---|---|
| Team manager | about 1,200 | 32% |
| Implementers | about 750 | 20% |
| QA | about 720 | 19% |
| Security | about 410 | 11% |
| Architect | about 330 | 9% |
| Daily watch, no AI | 95 | 3% |
| Domain expert | about 90 | 2% |
| Auditor and others | about 170 | 4% |

The manager talks the most because it passes the baton: every delivery, rejection and merge has a comment from it saying who picks up next. The mix also changes with the kind of work. In the clinic system, security wrote more than twice as much as the implementer, 154 comments against 67, because it reviewed every DoD before the code and every commit after it.

---

## What only the human does

The agents did not get everything, and the list of what stays with us is short:

- deciding what happens to each finding;
- business rules, such as "one trial per clinic" or who may correct a patient's progress note;
- rotating secrets, and touching Cloudflare, Portainer and the identity provider;
- any message to customers.

One thing we did not expect: the team's domain expert overturned a technical proposal with an argument from professional ethics. The architect suggested that owners and admins could correct the text of another professional's progress note, keeping the previous version. She replied that the admin is usually the front desk, and that a clinical record cannot end up containing words the professional did not write. The rule became: only the author corrects, and others add a signed addendum.

---

## What went wrong

**The harness was one of the findings.** In home.cloud, the review showed that the old loop design accepted issues from any author and allowed automatic merges. Text from a third party could have become an instruction. The loop was stopped at the time, and the fix created a trust boundary: only the owner is a source of instructions, and third-party text is data. Anyone who lets agents read issues should look at this before anything else.

**Too many issues.** The clinic system passed 60 issues in three days. The rule then became: no new issues until the queue shrinks, and a new finding goes in as a comment on an existing issue.

**Approval fatigue.** Because merges, rule publishing and deploys each needed a case-by-case OK, there was a night when the team stopped to ask again about something that was already authorized, and the human's answer was not gracious. The fix was for the agent to write in the issue how it understood the authorization and, above all, what it did **not** take as authorized. One authorization with written limits is worth several questions.

**The guardrails got in the way, thankfully.** QA could not open the deploy preview because the team's guardrail refused calls outside the machine. Another agent was stopped from changing branch protection through the API. In both cases the agent stopped, wrote "not verified" and handed the task to a human. We prefer a sign-off with a declared gap to an agent that works around its own guardrail.

**A validation nobody had done.** With two batches approved by tests, QA and security, the question was: has anyone checked whether this breaks the daily routine of the people using it? Nobody had. The merge waited for the domain expert to reread both batches from the point of view of the owner, the admin, the front desk and the patient. That step is now part of the batch.

**A merge that won the race.** A PR from another workstream landed on `main` 44 minutes before the scheduled merge and caused conflicts in four files. The batch was updated, and QA and security checked only the difference, again on the exact commit.

---

## What is still open

- OficinaCloud has the fixes on `main`, but the rollout depends on a deploy epic that is still moving. That is why it does not appear in detail here.
- In home.cloud, 37 issues remain open. Of those, 29 come from the daily watch, flagging third-party images with known flaws, which we update in order of risk.
- In the DevDojo platform and the home.cloud console, the full content security policy (CSP) went in as report-only and will only start blocking after a period of clean reports. In the clinic system it already blocks.
- The accepted risks in DevDojo have infrastructure work ahead, such as moving the submissions worker's Docker off the node.

---

## What we take from it

1. **Report first, fix later.** Asking for "find and fix" mixes two jobs and hides the decision.
2. **Mark what was tested and what was only read.** It tells you how much to trust each finding.
3. **Fix first whatever lets you prove things.** The test that tested nothing was the most important finding in the clinic system.
4. **One issue per finding, one batch per set of files, one implementer at a time.**
5. **Approval pinned to the commit.** Whoever writes does not approve, and a new commit needs a new check.
6. **Accepted risk gets written down.** With the reason and what would reduce it.
7. **Version watching is a script.** The agent comes in afterwards, to analyze and fix.
8. **The harness is in scope.** If agents read outside text, that is attack surface.
9. **Writing security into the acceptance criteria is cheaper.** Urna needed no cleanup effort because the proof was already a condition for closing the issue.

Security is never finished. What changed for us in December was the time between knowing and fixing: what used to be a list waiting for a free week became a queue that moves on its own, with us deciding at the right points.
