# Allan E. Arcilla Jr., portfolio

**Live site: https://darkninjasea.github.io/allan-red-void/**

[![The cyber mask from the site, beside the name Allan E. Arcilla Jr.](public/og.jpg)](https://darkninjasea.github.io/allan-red-void/)

ALLAN.RED VOID, version 2. A portfolio designed as a sci-fi control screen. React, TypeScript and Vite.

## Run it

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check, build and per-page HTML into dist/
npm run preview    # serves the finished build at http://localhost:4173
npm test           # browser checks against dist/ (needs Chrome; set CHROME=/path/to/chrome if it is not found)
```

## Make it yours

| To add | Do this |
| --- | --- |
| Project screenshots | Put them in `public/projects/` at 1280 x 800, then list them under `screenshots` in `src/data/projects.ts`. They are shown in the case study |
| Your photograph | Put it in `public/`, then set `portrait` in `src/data/site.ts`. It appears beside the personal file on About |
| Live links | `liveUrl` in `src/data/projects.ts` |
| Social links, availability | `socials` and `availability` in `src/data/site.ts` |
| Dates on the journey | `when` in `src/data/journey.ts` |
| A project's colour | `colour` in `src/data/projects.ts` |
| A new experiment | One component in `src/lab/` and one entry in `src/lab/registry.ts` |

Anything left empty is not shown. There are no placeholder links.

## Contact form

Copy `.env.example` to `.env` and set `VITE_CONTACT_ENDPOINT` to a form service such as Formspree or Web3Forms. Until then the form opens the visitor's email app with the message written, and says clearly that it has not been sent yet.

Everything that starts with `VITE_` is visible in the browser. Never put a password or a private API key there.

## Put it online

**Vercel:** import the repository. The build command is `npm run build` and the output folder is `dist`. `vercel.json` also redirects the old page addresses.
**GitHub Pages:** the finished site lives on the `gh-pages` branch, made with `npm run build:pages`. In the repository, Settings, Pages must point at that branch.
**Netlify, Cloudflare Pages:** same build command and output folder.

Set `VITE_SITE_URL` to your live address in the host's environment variables, then deploy again. That adds canonical links, `sitemap.xml` and an absolute address for the share image.

## Design rules

- The site is a control screen. The homepage is one screen: choose on the left, see it in the middle, read about it on the right. Entries live in `src/pages/Home.tsx`.
- One hologram (`src/console/hologram.ts`) stands behind every page. A page calls `useStage(shape, colour)` and it flies there and reprints itself. Forms are in `src/console/shapes.ts`. On devices that cannot keep up it draws fewer points, then half the pictures.
- The arrival (the name in light) plays once per visit, on the homepage only; any tap or key skips it. Changing page sets `stage.warp`, changing picture sets `stage.glitch`, and both fade by themselves. Glow is a small blurred copy of the scene added on top, and is dropped first on slow devices.
- `--acc` is the colour of whatever is on display. Use it for everything that is lit.
- `<Pane>` is a plate with two cut corners that unfolds when first seen. `<Decode>` is a heading that resolves out of code; the real text is always there for screen readers.
- Every number on the frame is measured in the visitor's browser. Never add invented readouts.
- One typeface: Chakra Petch, self-hosted. The demos keep their own, because they are separate software.
- Sound is off until the visitor turns it on. Motion is on for everyone, whatever the system setting says, and the Motion button turns it off; then everything is still and complete.

```
src/
  app/       shell, routing, page changes
  console/   hologram, frame, panes, monitor, skills map, sound
  demos/     the two working demos, and driver.ts, which operates them with a human-like hand
  lab/       experiments; lab/mask holds the live 3D mask
  pages/     one file per page
  data/      everything factual about Allan
scripts/render/   the 3D models behind the pet pictures
scripts/mask-points.mjs   scatters the hologram's points over the lab's 3D mask; run it after changing the mask
```
