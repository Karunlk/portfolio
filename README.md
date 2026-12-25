# Karun Lakshman — 3D Animated Portfolio

A modern, interactive 3D developer portfolio built with **HTML**, **CSS**, **Vanilla JavaScript**, and **Three.js**, designed to deploy directly as a static site on **GitHub Pages**.

## Highlights

- **Interactive 3D R2-D2 Scene (Three.js):** Custom procedural 3D astromech droid with a cursor-tracking dome head, glowing holoprojector lens, hologram base rings, and a 3D starfield that responds to mouse parallax and scroll depth.
- **Glassmorphic UI & 3D Card Tilt:** Translucent frosted cards with pointer-tracking radial spotlights, 3D perspective tilt on hover, and staggered scroll-reveal animations.
- **Interactive Terminal:** Live command ticker and switchable terminal views (`stack`, `projects`, `now`).
- **Dark & Light Themes:** Persisted in `localStorage` and synchronized dynamically with the Three.js scene palette.
- **Filterable Projects & Contact Form:** Category filters (`all`, `systems`, `web`, `product`) and client-side validated FormSubmit contact form.
- **Zero Build Step:** Pure static assets (`index.html`, `style.css`, `app.js`) compatible with `.github/workflows/jekyll-gh-pages.yml`.

## Structure

- `index.html` — Semantic layout, hero, terminal card, about, stack, projects, now, and contact sections
- `style.css` — Theme variables, glassmorphic surfaces, 3D tilt/spotlight styles, and responsive breakpoints
- `app.js` — `PortfolioScene3D` (Three.js R2-D2 + starfield) and `PortfolioApp` (UI interactions, typing, filters, validation)

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
