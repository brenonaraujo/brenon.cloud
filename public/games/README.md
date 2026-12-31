# Browser Games

Browser games listed in Brenon.Cloud under `/games`.

## Current catalog

| Slug | Category | Players | Score unit | Size |
| --- | --- | --- | --- | --- |
| `tiballz` | 3D battle royale | Online | — | External |
| `snake` | Arcade | Single | Points | 600 × 700 |
| `space-invaders` | Arcade shooter | Single | Points | 760 × 720 |
| `tetris` | Puzzle | Single | Points | 760 × 720 |

The local game previews come from their game boards. The Tiballz screenshot
is the [official arena still](https://tiballz.com/client/media/arena-v2.jpg).

## How scoring works

Scores are kept **per-game** in `localStorage`, scoped to the current browser:

- `tetris.playerName` — last name the player used
- `tetris.ranking` — top 10 runs as JSON (`[{name, score, when}]`)
- `snake.playerName` — last name the player used
- `snake.ranking` — top 10 runs as JSON (`[{name, score, when}]`)

Each game should pick its own key prefix (e.g. `snake.ranking`) so different games don't collide.

## Adding a new game

Provide a screenshot, a manifest in each language and a launch destination.

### 1. Build the game as a standalone HTML file

`public/games/<slug>.html` — single-file, no build step. Vanilla JS, canvas, whatever. The only requirement:

```html
<script>
// Detect iframe embedding and adapt layout if needed.
try {
  if (window.self !== window.top) {
    document.body.classList.add('embedded');
  }
} catch (err) { /* cross-origin frame, ignore */ }
</script>
```

The current games load `./embedded.css` after their own styles. Keep the embedded
body at its intrinsic height so the player can resize to fit controls and results.
For externally hosted games, skip the HTML and set `external` instead of `iframe`.

### 2. Write the neutral manifest

`src/content/games/<slug>.json` — required, carries the technical config:

```json
{
  "title": "Snake",
  "description": "Eat, grow, don't crash into yourself.",
  "preview": "/images/games/snake.png",
  "previewAlt": "A green snake turns toward an orange fruit.",
  "detail": "20 × 20 board",
  "category": "arcade",
  "players": "single",
  "scoreUnit": "points",
  "iframe": "/games/snake.html",
  "width": 600,
  "height": 700
}
```

Put the image in `public/images/games/`. A tall screenshot defaults to a centered
crop. Use `"previewPosition": "bottom"` to show the bottom of the board.
The neutral manifest controls the order. The game with `"featured": true`
appears first at full width. The rest sort by slug. Use a category defined in
both locale files.

### 3. Add per-locale overrides

`src/content/games/<slug>.pt.json` — translate the copy, including `modes` when used.

```json
{
  "title": "Snake",
  "description": "Coma, cresça e não bata em você mesmo.",
  "previewAlt": "Uma cobra verde faz a curva em direção à fruta laranja.",
  "detail": "Tabuleiro 20 × 20"
}
```

If a locale is missing, the neutral file's strings are shown.

### 4. That's it

Vite picks up the new files via `import.meta.glob` at build time. The Games grid renders automatically.

## i18n keys

See `src/locales/{en,pt}.json` under the `games` namespace:

- `games.title`, `games.subtitle`
- `games.play`, `games.backToList`
- `games.categories.{puzzle|arcade|action|casual|battleRoyale|shooter}`
- `games.units.{points|lines|ms}`
- `games.playersSingle`, `games.playersMulti`
- `games.empty.*`, `games.notFound.*`

## Deploy notes

`netlify.toml` redirects `/games/*` to static files first, then falls back to the SPA. So `/games/snake.html` is served directly by Netlify's edge, while `/games/snake` (without extension) goes through the Vue router to the player page.
