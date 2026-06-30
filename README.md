# PropEdge

**NBA player prop analysis built on real game-log data and a measured AI read.**

Search any NBA player, pull their recent form and season averages, set a prop line
(e.g. _Over 24.5 points_), and PropEdge returns a color-coded recommendation —
**Lean Over**, **Lean Under**, or **Too Close to Call** — with reasoning, a hit-rate
readout, a last-10-games bar chart, and a full box-score table.

> ⚠️ **For entertainment and informational purposes only.** PropEdge produces
> model-generated reads of historical data, not predictions or betting advice.

---

## Screenshot

![PropEdge — player card, recommendation badge, and last-10 chart](docs/screenshot.png)

> _Placeholder._ Run the app, take a screenshot of an analyzed prop, and save it to
> `docs/screenshot.png` to populate this image.

---

## Stack

| Layer      | Tech                                                              |
| ---------- | ---------------------------------------------------------------- |
| Framework  | Next.js 14 (App Router) + TypeScript                             |
| Styling    | Tailwind CSS — Inter (UI) + JetBrains Mono (stats)              |
| Charts     | Recharts                                                          |
| Motion     | Framer Motion                                                    |
| Stats data | [balldontlie](https://www.balldontlie.io/) API                  |
| Analysis   | Anthropic Claude — `claude-sonnet-4-6`, server-side             |

All third-party calls (balldontlie fetch + Claude analysis) happen in **API routes**,
so no keys are ever exposed to the browser.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your keys:

```bash
cp .env.local.example .env.local
```

```ini
# .env.local
ANTHROPIC_API_KEY=sk-ant-...
BALLDONTLIE_API_KEY=...
```

**`ANTHROPIC_API_KEY`** — create one at
[console.anthropic.com](https://console.anthropic.com/settings/keys). Powers the prop
analysis.

**`BALLDONTLIE_API_KEY`** — create a free account at
[app.balldontlie.io](https://app.balldontlie.io/) and copy your API key.

> 📝 **Note on balldontlie:** the API moved to `api.balldontlie.io` and now requires a
> (free) API key even on the basic tier — the old keyless `www.balldontlie.io/api/v1`
> endpoint is deprecated. The free tier is rate-limited (a handful of requests per
> minute), which is plenty for this app.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How it works

```
Browser
  │  search "LeBron James"
  ▼
GET /api/search ──► balldontlie /players
  │  pick a result
  ▼
GET /api/player ──► balldontlie /players, /teams, /stats, /season_averages
  │  returns a PlayerBundle (season averages + last 10 games)
  │  set a line, click Analyze
  ▼
POST /api/analyze ──► computes hit rate / averages, then Claude (claude-sonnet-4-6)
                      returns { verdict, confidence, reasoning, keyFactors }
```

- **Season detection** is automatic — PropEdge uses the most recent season with
  completed games and falls back a year for players who haven't played yet.
- **The bar chart** draws the prop line as a dashed reference through the last 10
  games; bars are green when the player cleared the line, red when they fell short.
- **The model** only ever produces a read of the supplied numbers and is instructed to
  use _Too Close to Call_ honestly when the edge is thin.

---

## Project structure

```
app/
  layout.tsx            Fonts + metadata
  page.tsx              Client UI + state machine
  globals.css           Design tokens / base styles
  api/
    search/route.ts     Player autocomplete
    player/route.ts     Season averages + recent game logs
    analyze/route.ts    Claude prop analysis
components/             PlayerSearch, PlayerCard, PropForm,
                        Recommendation, GamesChart, StatTable, VerdictBadge, Disclaimer
lib/
  balldontlie.ts        Typed balldontlie client
  analyze.ts            Metric building + Claude call (server only)
  stats.ts              Supported prop markets (PTS, REB, AST, 3PM, PRA, STL, BLK)
  types.ts              Shared types
  season.ts, format.ts  Helpers
```

---

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server                 |
| `npm run build`     | Production build                     |
| `npm run start`     | Serve the production build           |
| `npm run typecheck` | Type-check without emitting          |
| `npm run lint`      | Run Next.js ESLint                   |

---

## License

MIT. Not affiliated with or endorsed by the NBA or balldontlie.
