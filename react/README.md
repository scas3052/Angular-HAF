# Holy Army Fellowship: React edition

A React conversion of the bilingual (English / Telugu) Holy Army Fellowship website that lives in
the repository root. The content, pages and features match the Angular app. The difference is
the presentation: page transitions, scroll and pointer animations, and a procedural 3D scene in
every hero.

The Angular app is untouched. Both apps use the same images, audio and PDFs from the repository's
`public/` folder.

**Stack:** React 19, React Router 7 (data router), [motion](https://motion.dev) 14,
three.js + @react-three/fiber 9, Vite 8 and TypeScript 5.9. All styling is plain CSS, with no UI
or CSS framework.

## Getting started

Requires **Node 24** (see `engines` in `package.json`).

```bash
cd react
npm install
npm run dev        # http://127.0.0.1:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-checks (`tsc -b`) and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Type-checks only |
| `npm run extract` | Regenerates `src/content/generated/*.json` from the Angular sources |
| `npm run check:copy` | Verifies that hand-written Telugu strings exist verbatim in the Angular sources |

## Content pipeline

Page copy is extracted from the Angular app, not retyped:

- `scripts/extract-content.mjs` reads `../src/app` (templates with cheerio, `*.data.ts` files as
  literals) and writes JSON to `src/content/generated/`.
  - The generated JSON is committed, so the build doesn't need the Angular sources.
  - Re-run `npm run extract` whenever Angular content changes.
- Shell copy (navigation, footer, buttons, labels) lives in `src/content/site.ts`.
- `src/content/index.ts` loads the large datasets lazily as separate chunks: books, stories, the
  Chosen chapters and videos.
- `npm run check:copy` keeps the Telugu translations authoritative. Any Telugu string typed in the
  React sources must already exist in the Angular sources. The only new string is the skip-link
  label.

## Project structure

```text
react/
├── scripts/                 extract-content.mjs, check-copy.mjs
├── src/
│   ├── main.tsx             legacy URL rewrite, JSON-LD, pointer tracking, router mount
│   ├── router.tsx           route tree, loaders and redirects
│   ├── components/
│   │   ├── fx/              motion primitives: Reveal, SplitText, Aurora, Starfield, TiltCard,
│   │   │                    Magnetic, Marquee, ShinyText, ScrollProgress
│   │   ├── layout/          RootShell, SiteLayout, PageFrame, Header, Drawer, Footer, PageHero…
│   │   ├── three/           SceneCanvas, Stage, Environment, shared helpers, scenes/
│   │   └── ui/              AudioPlayer, BookReader, Lightbox, Modal, Toaster, Countdown…
│   ├── content/             site.ts, types.ts, lazy loaders, generated/ (extracted JSON)
│   ├── lib/                 language and routing helpers, SEO, focus and scroll, calendar,
│   │                        service schedule, WebGL detection
│   ├── pages/               one folder per route (component + CSS)
│   └── styles/global.css    design tokens, base styles, reduced-motion rules
├── vercel.json
└── vite.config.ts           publicDir: '../public' (shared assets)
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Animated splash, then `/language`. Returning visitors go straight to the home page of their saved language (`localStorage` key `haf-language`). |
| `/language` | Language picker |
| `/:lang/:page` | `lang` is `english` or `telugu`. `page` is one of `home`, `chosen`, `origin`, `faith`, `gallery`, `videos`, `books`, `testimonies`, `prayer-request` |

- `/english` and `/telugu` redirect to `home`. Unknown paths go to `/language`.
- Route loaders wait for the page module and its data, so a transition never reveals an empty page.
  Links also preload their page on hover or focus.
- Old `.html` URLs from the previous static site are rewritten in `main.tsx`, keeping the query
  string and hash, so existing links and bookmarks still work:
  - `/index.html` → `/`
  - `/language.html` → `/language`
  - `/English/header_footer.html` → `/english/home`
  - `/Telugu/origin-telugu.html` → `/telugu/origin`, and the same pattern for every page. An
    unknown page name falls back to `home`.

## Typography

The fonts load from Google Fonts in `index.html`, and `src/styles/global.css` assigns them to
roles. The Latin fonts have no Telugu letters, so each role also names a Telugu font.

| Role | Variable | Latin | Telugu |
| --- | --- | --- | --- |
| Headings and the site name | `--font-display` | Cinzel | Ramabhadra |
| Navigation, buttons, chips, form labels and small labels | `--font-ui` | Cinzel | Ramabhadra |
| Card titles, chapter headings and scripture quotes | `--font-serif` | Playfair Display | Tiro Telugu |
| Body text | `--font-body` | Alegreya | Anek Telugu |
| Section eyebrows | `--font-script` | Great Vibes | Ramabhadra (Telugu pages switch eyebrows to `--font-ui`) |

`font-synthesis-weight: none` stops the browser from faking bold on Ramabhadra and Tiro Telugu,
which each have a single weight. Between 1240 px and 1365 px the desktop nav hides its icons so
the wide Cinzel labels fit on one line.

## Motion and transitions

- **App shell:** a boot overlay covers the first paint until the web fonts are ready (1.2 s at
  most). The splash, language picker and site then cross-fade with `AnimatePresence`.
- **Page changes:** a two-layer gold and ink curtain wipes across the screen carrying the emblem,
  and the new page fades and rises in (`PageFrame`). Back and forward navigation restore the
  scroll position; new navigations move focus to the main content.
- **Scroll:** sections reveal on scroll, headlines animate letter by letter (`SplitText`), and a
  reading-progress bar plus a back-to-top ring track the scroll position.
- **Pointer:** tilt cards, magnetic buttons, a spotlight glow on testimony and video cards, and 3D
  scenes that follow the cursor.
- **Ambient:** aurora gradients, starfields, marquees and shimmering text.
- **Reduced motion:** `prefers-reduced-motion` is honoured everywhere.
  - motion runs with `reducedMotion="user"`, the curtain wipe is skipped and the splash is
    shortened.
  - CSS animations, transitions and smooth scrolling are disabled.
  - 3D scenes render on demand instead of continuously.

## 3D scenes

Every scene is procedural (built from three.js geometry), so there are no model files to download.

| Scene | Used on |
| --- | --- |
| Cross | Home |
| Church | Origin |
| Bible | Faith |
| Books | Books |
| Candle | Prayer request |
| Gallery ring (church photos as textures) | Gallery, Videos |
| Halo | Chosen, Testimonies, Language |

`SceneCanvas` keeps the 3D cheap:

- three.js is split into its own lazy chunk (~250 KB gzip). It's only fetched when a scene is
  about to scroll into view.
- Rendering stops while the scene is off-screen.
- Without WebGL2, or if a scene throws, a CSS glow is shown instead.
- The canvas is decorative and hidden from assistive technology.

## Accessibility

- Skip link, visible focus styles and focus management on navigation.
- The drawer, the lightbox and the book reader trap focus, lock page scroll, close on Escape and
  return focus to the control that opened them.
- Animated headlines keep a plain screen-reader copy.
- Small gold text uses the darker `--gold-ink` token to meet WCAG AA contrast on light surfaces.
- The production build was checked with axe-core (WCAG 2.1 A/AA plus best practices) on every page
  in both languages, on desktop and mobile. No violations were found.

## SEO

On every navigation `lib/seo.ts` sets:

- the title and description;
- Open Graph and Twitter tags;
- the canonical URL;
- `hreflang` alternates (English, Telugu and `x-default`).

`main.tsx` adds schema.org `Church` structured data. The tags are applied client-side, because this
is a single-page app without prerendering.

## Deploying to Vercel

1. Create a project from this repository and set **Root Directory** to `react`.
2. `vercel.json` already selects the Vite framework and the `dist` output, adds the single-page-app
   rewrite, and sets cache headers for hashed assets (1 year, immutable), images (7 days) and
   audio (30 days).
3. Use Node 24.
4. Keep the Root Directory option that includes files outside the root directory in the build
   enabled (it's on by default). The build copies assets from `../public`.

## Known limitations

- The Videos page has no empty-search message of its own in the Angular sources. It reuses the
  Testimonies "No results found" copy.
- The prayer form posts to Web3Forms with the access key from the Angular prayer data files. It was
  tested against a mocked endpoint, not by sending real email.
- A YouTube video that's been removed shows the logo as its thumbnail.
