# FishGuard — Deployment Guide

## Files
```
fishguard/
├── index.html      ← Landing page
├── manifest.json   ← PWA manifest
├── sw.js           ← Service worker (offline support)
├── vercel.json     ← Vercel config
└── README.md
```

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)
```bash
npm i -g vercel
cd fishguard
vercel
```
Follow the prompts. Your site will be live at `https://fishguard.vercel.app` (or your custom domain).

### Option B — Vercel Dashboard
1. Go to https://vercel.com/new
2. Drag and drop the `fishguard/` folder onto the dashboard
3. Click **Deploy** — done in ~30 seconds

### Custom domain (optional)
In Vercel project settings → Domains → Add `fishguard.yourdomain.com`

---

## Install on iPhone (PWA)

1. Open Safari on your iPhone
2. Navigate to your Vercel URL (e.g. `https://fishguard.vercel.app`)
3. Tap the **Share** button (box with arrow pointing up)
4. Tap **Add to Home Screen**
5. Name it **FishGuard** → tap **Add**

FishGuard will appear as an app icon on your home screen with:
- Full-screen launch (no browser chrome)
- Offline support via service worker
- Dark navy status bar

---

## Next Steps
- Add `fishguard-command.jsx` → link from Command Centre button
- Add `fishguard-companion.jsx` → link from Companion App button
- Set up custom domain with SSL (free on Vercel)
