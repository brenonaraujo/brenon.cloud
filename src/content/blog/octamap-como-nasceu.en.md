---
title: Octamap — from "no Podium today" to an app in both stores
description: The idea was born at the pump, looking for the right premium fuel for the car. It became a fuel station map that puts the official ANP quality sample, the price, and the Google rating on one card, live on the App Store, Google Play, and the web.
date: 2026-12-18
author: Brenon Araujo
tags: [octamap, product, open-data, anp, expo, mobile, brenon-cloud]
cover: /images/blog/octamap-como-nasceu-cover.svg
coverFallback: /images/blog/octamap-como-nasceu-cover.svg
---

# Octamap

[Octamap](https://octamap.app) is a fuel station map for Brazil. You filter by the fuel you want, open the station card, and see side by side three things that used to live in different places: the **official ANP quality sample**, the **latest collected price**, and the **Google rating**.

It is free on the [App Store](https://apps.apple.com/app/id6828242352), [Google Play](https://play.google.com/store/apps/details?id=app.octamap.android), and the web at [octamap.app](https://octamap.app). The map opens without an account.

---

## Where the idea came from

It started with a problem of my own, as a car person.

The GLI asks for high-octane gasoline. In Brazil that means hunting for Podium, Ipimax Pro, or V-Power Racing. And the scene kept repeating: pull up to the pump and hear they did not have it. There is a video of me at the pump saying exactly that: "no Podium, OctaPro it is... it was that or run dry."

The question I wanted answered before leaving home was simple: **which station near me has the fuel I want, and can I trust it?**

To answer it I had to open three things:

- the ANP website, to check whether that station ever failed a sample;
- some price app, to see what it cost;
- Google Maps, to read what people said.

None of them talked to each other. And the most important piece, quality, was the hardest to find. It is public: ANP, Brazil's fuel regulator, collects samples at stations all over the country and publishes the results. It just publishes them as spreadsheets, not as a map you can check at a red light.

That is where the project started. The first name was PostoClaro. The same day it became Octamap: octane plus map.

---

## How it was built

Octamap was built the way we build everything here: one engineer and a loop of agents, with [Loop Engineering](/blog/agentic-loop-engineering) behind it. About two months and more than 340 commits between the first one and today.

**One codebase, three surfaces.** The iOS and Android app is built with Expo. The web version of the app (`octamap.app/app`) is not a third project: it is the same code exported for the web. A change reaches the iPhone, Android, and the browser in the same deploy. The marketing site is React with Vite, and the screens on it are captures of the real app, not mockups.

**The API lives in our lab.** The backend runs on the same Docker Swarm cluster as the rest of Brenon Cloud, with its own Postgres. Netlify serves the site and forwards API calls to the lab.

**The data is public and labeled.** The base combines ANP's fuel quality monitoring program, ANP's price collection, and the station registry. Every number on the card says where it came from. The community contributes too: you can send a photo of the price board, which enters as pending and only shows after it is checked.

**Routes on our own engine.** The Routes tab was born on a trip from Blumenau to São Paulo looking for "real Podium". You set the trip and the app shows stations with your fuel along the way, the long stretches without it, the federal tolls, and the fuel cost of the trip. The route comes from a Brazil-wide routing engine running in our lab, so your trip points do not go to a third-party service.

**Alerts.** Star a station and the app tells you when the price changes, when the fuel runs out, and when it is back.

---

## What the store taught us

Google Play rejected the first version for "misleading claims". It hurt, and it was fair.

An app that talks about fuel quality touches the reputation of real businesses. From then on a few rules became law in the project:

- every screen with data shows its source;
- the app says plainly that it is independent, with no tie to ANP;
- the word is "collection" or "monitoring", never "inspection";
- a failed sample may have started before the station (at the distributor, in transport), and the app says so.

With those rules the app passed both stores. And it got better: whoever opens a card understands what they are looking at and how far it goes.

---

## Where it is today

- **App Store and Google Play**, same app, same alerts.
- **A real premium filter**: Podium, Ipimax Pro (OctaPro), and V-Power Racing, plus octane ranges.
- **Routes saved to your account**, with stops, tolls, and a Waze shortcut per leg.
- **Built into [BR Atlas](/blog/solarmap-e-br-atlas)**: the Atlas search for stations between two cities uses Octamap's routing.

---

## Download it and tell me

If you drive, fill up, and have ever hesitated in front of the pump, Octamap is for you.

1. Get it on the [App Store](https://apps.apple.com/app/id6828242352) or [Google Play](https://play.google.com/store/apps/details?id=app.octamap.android), or open [octamap.app](https://octamap.app) in the browser.
2. Pick your fuel.
3. Open the station card before you leave home.

Found a station with odd data, or missing a fuel in the filter? Reach out. The app gets better with the people who use it.

---

## Links

- **[octamap.app](https://octamap.app)**: the site and the web app.
- **[App Store](https://apps.apple.com/app/id6828242352)** and **[Google Play](https://play.google.com/store/apps/details?id=app.octamap.android)**.
- **[SolarMap and BR Atlas](/blog/solarmap-e-br-atlas)**: the other maps out of the same workshop.
- **[Loop Engineering](/blog/agentic-loop-engineering)**: how we build.
