# The Explorer's Mission

Voice-driven English speaking adventure for kids (10–11), based on National Geographic Level 5/6, 8 units × 3 missions.
Plain HTML + Canvas, no build step and no dependencies. Works on desktop, tablet and phone.

- Stack choice: plain Canvas engine (`engine.js`) + a small scoring module (`scoring.js`) + one page (`index.html`).
- Speech: Web Speech API (`en-US`) — best in Chrome / Edge / Android Chrome. Text box (⌨) is the fallback (iPhone Safari is unreliable).
- Scoring: offline, order-aware keyword + sentence-similarity scorer (optional Gemini / OpenAI mode, key stays in the browser).

## Run locally
Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```
then visit http://localhost:8000 (the microphone needs `localhost` or `https`).

## Test
```
node --test tests/
```

## Deploy (GitHub Pages)
Pages serves over https, so the microphone works from any device.
1. Create an empty GitHub repo (e.g. `explorers-mission`).
2. From the monorepo root, push only this folder:
   `git subtree push --prefix projects/explorers-mission <repo-url> main`
3. Repo → Settings → Pages → Deploy from branch → `main` / `(root)`.
4. Open `https://<user>.github.io/explorers-mission/`. On a tablet/phone use "Add to Home Screen" for fullscreen play.

## Files
- `index.html` — UI, missions data, game flow, avatar & BOLT locker
- `engine.js` — canvas scenes, particles, voice-to-action, boss HUD
- `scoring.js` — answer scoring (unit-tested)
- `manifest.json`, `icon.svg` — home-screen install
