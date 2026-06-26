# 🟣 StreamScope — Twitch Channel Analytics

A deep, fun and beautiful analytics dashboard for **any** Twitch channel. Type a username and get a power score, schedule heatmap, personality type, achievements, roasts, a stream "DNA" fingerprint and a lot more.

**The whole "backend" runs in your browser** — it talks to Twitch's public GraphQL API directly (client-side), so there's no server to host. That makes it a perfect static deploy for **Vercel** (or GitHub Pages).

![Tech](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-5-646cff) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

---

## ✨ What it shows

- **Profile hero** — partner/affiliate badge, account age, live-now indicator, power score
- **Power Score** — a 0–100 rating across 6 dimensions (consistency, growth, engagement, reach, variety, peak)
- **Viewer / VOD-views trend**, **weekly activity**, **stream-length histogram**
- **Schedule heatmap** (7×24) + a **24-hour radial clock** → finds the "prime time"
- **Games breakdown** (donut + table) and **signature vocabulary** word cloud
- **Smart insights** — momentum (regression), game-loyalty index (HHI), length↔crowd correlation, next-stream prediction, schedule predictability (entropy)
- **Personality type** — 16 types (MBTI-style) + a spirit animal
- **Achievements & XP level**, **vibe meters** (burnout, touch-grass, sleep destroyer, hype)
- **Roast generator**, **Stream DNA** fingerprint, **contribution calendar**, **records**, and a shareable **Wrapped** card

## 🧠 How it works

The site is 100% client-side. When you search a username it makes a single GraphQL request to
`https://gql.twitch.tv/gql` (the same endpoint twitch.tv uses) and computes every statistic in the
browser. If a channel isn't found or the request is blocked, it falls back to a deterministic **demo**
persona generated from the name, so the dashboard always renders.

> The Client-ID used is Twitch's **public web Client-ID** — the same constant twitch.tv ships to every
> visitor. It's not a secret and isn't tied to any account. You can override it (Settings ⚙ or
> `VITE_TWITCH_CLIENT_ID`) with your own.

## 🚀 Run locally

```bash
npm install
npm run dev      # → http://localhost:5173
```

Build for production:

```bash
npm run build    # outputs static files to ./dist
npm run preview  # serve the production build locally
```

## ▲ Deploy to Vercel

1. Push this repo to GitHub.
2. Go to **vercel.com → New Project → Import** your repo.
3. Vercel auto-detects Vite — just click **Deploy**. (Config is in `vercel.json`.)

No environment variables are required.

<sub>Also works on GitHub Pages / Netlify / any static host — the build is just files in `dist/`.</sub>

## 🛠 Tech

React 18 · TypeScript · Vite · Tailwind CSS · Recharts · Framer Motion · canvas-confetti.
Custom-built visualizations for the heatmap, calendar, radial clock and Stream DNA.

## ⚠️ Notes

- Twitch's public API exposes profile, current stream, VODs (with per-VOD game) and clips. It does **not**
  expose historical concurrent-viewer time series, so the "viewers over time" chart uses per-VOD view
  counts as a popularity proxy on live data (clearly labelled). The demo mode simulates full viewer data.
- Not affiliated with or endorsed by Twitch.

---

Made for fun and for the portfolio. 💜
