# TechBuddy Labs: Landing Page

A responsive, single-page landing site for **TechBuddy Labs**, built with plain HTML, CSS and JavaScript. There is no framework and no build step.

## Features
- Orbit hero: the services travel around the TBL core. Each dot links to its row in the services list. The orbit pauses while you aim at a dot, plays an intro on load, and stays still under reduced motion.
- Services list, four-pillar Approach section, and an Academy & Ventures section
- Contact form with inline validation, loading/success/error states and a spam honeypot
- Dark by default, with a Light/Dark toggle that remembers your choice (no flash on load)
- Responsive from 375px phones to wide desktops, with a mobile menu, a sticky "Start a project" button on phones and a back-to-top button on desktop
- Self-hosted Bricolage Grotesque variable font, no external requests
- Accessible: skip link, visible focus, labelled inputs, ARIA live form status, `prefers-reduced-motion` support

## Run locally
Open `index.html` in a browser, or run `npx serve .`

## Setup before you deploy
1. **Contact form key.** Get a free access key at <https://web3forms.com> using the email that should receive messages, then replace `YOUR_ACCESS_KEY_HERE` in `config.js`. The key is designed to be public, so it is safe in a public repo.
2. **Share preview.** In `index.html`, replace `YOUR-SITE.vercel.app` in the `og:image` tag with your real address, so link previews on LinkedIn and WhatsApp show `assets/og.png`.

## Deploy
Any static host works. On Vercel: import the repo, set Framework Preset to **Other**, leave build settings empty, and deploy. GitHub Pages also works (*Settings → Pages → Deploy from branch → `main` / root*).

## Security
- No backend, no database, no third-party scripts, fonts or trackers, so there is almost nothing to attack.
- `vercel.json` sets a strict Content-Security-Policy (only this site's own files, plus `api.web3forms.com` for the form), blocks framing, stops MIME sniffing and limits referrer and browser features. It is applied automatically on Vercel.
- No inline scripts or styles, and the code never uses `innerHTML`, `eval` or inline event handlers.
- Form input is validated in the browser, sent as JSON to Web3Forms, and protected by a honeypot. Treat server-side validation and rate limiting as Web3Forms' job.
- The Web3Forms key is public by design and can only send mail to your own address. No secrets are in the repo.
- External links use `rel="noopener noreferrer"`.

## Structure
```
index.html   markup + inline SVG logo
style.css    design tokens, layout, themes
script.js    theme, menu, orbit, floating buttons, form
config.js    your Web3Forms key
theme-init.js  applies the saved theme before first paint
vercel.json  security headers (CSP etc.) and font caching
assets/      logo.svg, favicon.svg, og.png, fonts/bricolage.woff2
```