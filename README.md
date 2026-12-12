# My Digital Workshop: portfolio of Farah Almejadi

A two-mode technical portfolio built with plain HTML, CSS and JavaScript: no framework, no build step.

- **Explore mode**: the whimsical workshop. Pinboard hero with a live Smart Sprout pattern player, draggable desk parts, a cabinet of finished inventions, sticky-note workbench, a drag-to-inspect virtual workbench, debugging diaries, a mascot (Sprocket) and hidden easter eggs.
- **Professional mode**: the same data as a clean, searchable, print-friendly technical archive.

Both modes render from **one file: `projects.js`**.

```
index.html     page shell (nav, footer, mascot/terminal mount points)
styles.css     design tokens, both modes, dark mode, reduced motion, print
app.js         router, views, widgets, terminal, studio
projects.js    ← all content: profile, capabilities, diaries, projects
assets/        résumé, photos           (see assets/README.md)
projects/      downloadable files       (see projects/README.md)
demos/         runnable web demos       (see demos/README.md)
CHECKLIST.md   what's still missing
```

## Run it locally

Any static server works. From this folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly also works, except that the Résumé check needs a server.)

## Pages

| Route | Explore name | Professional name |
|---|---|---|
| `#/` | Workshop home | Overview |
| `#/archive` | Things I've Built | Projects (search, filters, grid/list) |
| `#/project/<id>` | Behind the Build | Case study (print-friendly) |
| `#/workbench` | What's on My Workbench? | Experiments |
| `#/capabilities` | Made of Code, Wires & Curiosity | Capabilities |
| `#/playground` | The Playground | Demos |
| `#/about` | About Me | About |
| `#/timeline` | Timeline | Timeline |
| `#/summary` | Portfolio summary: print to PDF or download Markdown |
| `#/studio` | Project manager (linked in the footer) |

Archive filters are kept in the URL, so a filtered view like `#/archive?cat=IoT&lang=C%2B%2B` can be shared.

## Keyboard & extras

- <kbd>`</kbd> opens the terminal (type `help`; Tab completes, ↑/↓ for history)
- <kbd>/</kbd> jumps to project search
- Desk objects and workbench parts can be moved with arrow keys; Enter opens their project
- Sound effects are **off by default** (speaker icon)
- `prefers-reduced-motion` is respected; `motion calm` in the terminal forces it on too
- There are 7 easter eggs. The terminal command `eggs` tracks them.

## Adding a project

**Option A: the Studio (no code).**
1. Go to `#/studio` → **New project**. It starts as `private`.
2. Fill in what you know. Empty sections are hidden on the site. Upload photos (resized and kept in this browser) or type a path like `assets/images/sprout-1.jpg` and press Enter.
3. **Preview** to see the case study.
4. When you're happy: **Download projects.js** and replace the file in the repo. Commit and push.

The Studio also does reordering (drag, or Alt+↑/↓), featured flags, visibility, status, delete, and JSON import/export for backups.

> Photos uploaded in the Studio are stored as data inside projects.js when you export. For a lighter site, put image files in `assets/images/` and reference them by path instead.

**Option B: edit `projects.js` directly.** Copy an existing entry and change it. The fields:

| Field | Notes |
|---|---|
| `id` | URL slug, unique (`#/project/<id>`) |
| `number` | display number, e.g. `"19"` |
| `title`, `tagline`, `summary` | tagline is the handwritten line (Explore mode only) |
| `status` | `complete` · `prototype` · `poc` · `wip` · `experiment` · `planned` · `professional` |
| `year` | number or `null` (never guess) |
| `featured` | shown on the Professional home page |
| `visibility` | `public` · `internal` · `private` (see Privacy below) |
| `icon` | one of the built-in drawings: `esp32 servo gear star led resistor pumpjack camera scrapbook sprout butterfly button joystick meteor box simon rfid flag capsule pi-camera robot clipboard nfc plant pi wire` |
| `color` | `sage` · `blue` · `butter` · `lavender` · `gold` |
| `categories` | any of the 13 categories in the brief, multiple allowed |
| `languages`, `technologies`, `hardware` | feed the filters and capability counts |
| `methodology` | `Traditional Coding`, `AI-Assisted Development`, `Hybrid Development`, `Rapid Prototyping`, `Hardware-Software Integration`, `Experimental Development`, `Technical Quality Assurance` |
| `contributions` | what *you* did: requirements, prompt engineering, debugging, assembly… |
| `context`, `team`, `role`, `problem`, `objectives`, `scope.implemented/proposed`, `architecture`, `implementation`, `features`, `challenges`, `debugging`, `testing`, `lessons`, `future` | case-study sections, hidden when empty |
| `notes` | handwritten margin annotation (Explore mode) |
| `media.images` | `[{ src, alt, caption }]`, opens in a lightbox |
| `media.videos` | file paths or YouTube links |
| `links.github / live / source` | buttons in "Code & links" |
| `demo` | see below |
| `review` | fields you still need to confirm, flagged in the Studio |

### AI-assisted development transparency

If `methodology` includes `AI-Assisted Development` or `Hybrid Development`, the case study shows a note saying parts of the code were generated with AI assistance and that your own contributions are listed separately. Keep `contributions` accurate. That list is what the note points to.

### Adding a live demo

1. Copy the project's real web files into `demos/<project>/` (with its own `index.html`).
2. In the project entry: `demo: { type: "iframe", src: "demos/<project>/index.html" }`.
   - Add `camera: true` if it needs the webcam (Photo Booth). This also lets the frame run as same-origin, so only use it for your own code.
   - Or `type: "video"` with a video path/YouTube link, or `type: "link"` for an external URL.
3. It appears on the project page and in the Playground automatically. Demos load in a sandboxed iframe only when the visitor clicks **Launch**.

Never add a demo for a project whose real source you don't have.

## Privacy & visibility

There is no backend. `public / internal / private` only controls what this site **shows**; it is **not access control**. Everything in `projects.js` is downloaded by every visitor. Rules:

- Non-public projects are hidden unless "Show internal & private projects on this device" is ticked in the Studio (a local preference).
- **Never** put confidential employer data, colleague information, internal URLs or proprietary screenshots in `projects.js`, even on a `private` entry. The HRS QA entry contains only the generic description from the brief.
- For real access control, move to a framework with authentication and serve private entries from a server.

## Deploying to GitHub Pages

1. Create a repository (e.g. `portfolio`) and push these files to the `main` branch.
2. Repository → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main` / root → Save.
3. After a minute it's live at `https://<username>.github.io/portfolio/`.
4. Updating = edit or replace `projects.js` (and add files to `assets/`), commit, push.

Hash routing (`#/…`) means no 404 configuration is needed. Fonts load from jsDelivr (Fontsource) with system-font fallbacks. To self-host them, download the woff2 files and point the `<link>` tags at local copies.

## Migrating later

`projects.js` is plain JSON inside `window.PORTFOLIO = …`. The Studio's **Export JSON** gives you `{ projects: [...] }`, ready to seed a database or a CMS when you move to a full-stack framework with authentication.

## Accessibility notes

Semantic landmarks and skip link · visible focus rings · every drag interaction has a keyboard or click equivalent · live regions for search counts, terminal output and toasts · reduced-motion support (OS setting or `motion calm`) · colour is never the only status signal (status text accompanies each dot) · print styles strip decoration.

## Optional / not yet implemented

- **Arabic interface**: listed as optional in the brief, not built in this version. The layout uses logical flow and would accept a `dir="rtl"` pass plus translated strings.
- **Real access control and server-side storage**: needs a backend (see above).
