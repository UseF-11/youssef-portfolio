# Youssef — AI Engineer portfolio

A cinematic personal portfolio with **Mini Youssef**, an animated guide who walks
visitors through the page and opens a portfolio assistant chat.

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion
- Works with **no keys**: without an agent connected, Mini Youssef's chat shows as
  *offline*.
- The chat talks to one server-side route, `/api/agent`, which forwards to Mini
  Youssef's agent. Its URL and token stay on the server.
- This folder is the **website only**. Mini Youssef's agent (Python, a Jupyter
  notebook and the knowledge base) lives in [`../agent`](../agent/README.md).

---

## Quick start

Requires Node.js 20.12 or newer. Install once from the **project root** (the
folder above this one):

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts (from the project root):

```bash
npm run build        # production build of the website (no keys needed)
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
```

---

## Content

All content lives in typed files:

| File | Contents |
| --- | --- |
| `content/profile.ts` | Name, headline, intro, about, education, location, socials, CV link, nav |
| `content/skills.ts` | Skill categories (no fabricated percentages, just verified skills) |
| `content/projects.ts` | Projects + their detail pages |
| `content/experience.ts` | Timeline entries |
| `content/certifications.ts` | Certificates |
| `content/assistant.ts` | Mini Youssef's welcome text, suggested questions and per-section lines |

### Arabic

English is the main language, at `/`. The Arabic version is at `/ar`, with a right-to-left
layout, and the button in the header switches between the same page in each language.

- `content/ar/index.ts` holds the Arabic texts, matched to the English entries by `slug` or `id`.
  Links, images, dates and technologies come from the English files, so you change them once.
  Anything without an Arabic text shows in English.
- `content/ui.ts` holds the interface text (titles, buttons, messages) in both languages.
- `getContent(lang)` gives a server component its content; client components use `useContent()`.
- Use logical Tailwind classes (`ps-4`, `me-2`, `start-0`, `text-end`), not `pl-4` or `left-0`,
  so a component works in both directions.

### Placeholders

Any string in `[square brackets]` shows as a dashed placeholder, and an entry with
`sample: true` gets a **SAMPLE** tag (hidden when `showSampleContent` is `false` in
`content/profile.ts`), so nothing unfinished can pass as real.

### CV

`/cv` shows an image of the CV, with no download. The PDF and the HTML it's made from are in
`private/cv/`, which isn't in the repository. After changing the CV, export the page to
`public/resume/cv-page-1.webp`.

---

## Adding a project

1. (Optional) Add a cover image to `public/projects/your-project.webp` (16:10 works
   best). Without one, a generated neural-graph cover is drawn from `hue`.
2. Add an entry to `content/projects.ts`:

```ts
{
  slug: "your-project",              // URL: /projects/your-project
  title: "Your Project",
  tagline: "One line for the card.",
  description: "Two or three sentences for the detail page.",
  problem: "What problem it solves.",
  solution: "How you solved it.",
  technologies: ["Python", "FastAPI"],
  architecture: {
    summary: "How the system fits together.",
    stages: [{ label: "Ingest", detail: "…" }, { label: "Retrieve", detail: "…" }],
  },
  contributions: ["What you personally built."],
  results: [],                        // only real, measurable results
  githubUrl: "https://github.com/…",  // or null
  liveUrl: null,
  coverImage: "/projects/your-project.webp", // or null
  year: "2025",
  role: "Lead engineer",
  featured: true,                     // featured projects get the large cards
  hue: 190,
}
```

Detail pages are statically generated from this list, so no routing changes are
needed. Leave `results` empty rather than estimating numbers. For the Arabic page, add the
project's texts to `projectsAr` in `content/ar/index.ts`.

---

## Adding a certificate

1. Put the file in `public/certificates/`. Images (png, jpg, webp, svg) and PDFs both
   work; PDFs open in the built-in viewer.
2. Add an entry to `content/certifications.ts`:

```ts
{
  id: "aws-ml-specialty",
  name: "AWS Certified Machine Learning – Specialty",
  issuer: "Amazon Web Services",
  issueDate: "2025-03",
  expirationDate: "2028-03",          // or null
  credentialId: "ABC123",             // or null, only if real
  verificationUrl: "https://…",       // or null; the Verify button only appears when set
  file: { type: "pdf", src: "/certificates/aws-ml.pdf" },
  // image: { type: "image", src: "/certificates/x.png", width: 1600, height: 1131 }
  category: "Cloud",
  skills: ["SageMaker", "MLOps"],
}
```

Category filters appear once you have `certificateFilterThreshold` certificates (5
by default, set in `content/profile.ts`). For a small round or square badge rather
than a full certificate, add `shape: "badge"` to `file` so it is shown whole instead
of cropped.

---

## The avatar (Mini Youssef)

Mini Youssef is your rendered 3D character, cut from your character sheet into
transparent sprites in `public/avatars/`:

| File | Used for |
| --- | --- |
| `mini-youssef-idle.webp` | standing, hands in pockets (idle, think, talk) |
| `mini-youssef-wave.webp` | waving (wave, point, cheer, greeting the cursor) |
| `mini-youssef-back.webp` | seen from behind: the quick spin when he's tickled |
| `mini-youssef-head.webp` | the small round icons (header button, phone launcher, chat) |

All full-body sprites share one 370×702 canvas aligned on the head, so switching pose
never makes him jump. CSS adds the motion: idle bob, leaning toward the cursor, a hop
when cheering, a head tilt and thinking dots, a talk bounce, and the tickle spin
(`.mys` rules in `app/globals.css`).

He also has a life of his own on desktop:

- **Size per section:** each cue in `content/assistant.ts` has a `scale` (bigger in
  the hero, About and Contact, smaller in dense sections like Skills and Experience).
  He grows a little more while talking or when the cursor is on him, then springs back,
  with his feet staying put. He never gets wider than the right-hand rail, so he can't
  cover content.
- **Roaming the whole page:** he isn't stuck on the right. Each time you reach a new
  section (and now and then on his own) he walks to an open spot somewhere on screen,
  left, right or in between, with a stepping bob. "Open" means nothing readable or
  clickable is underneath: he measures the visible text, links, buttons, inputs,
  images and cards, and keeps room above his head for his speech bubble. If scrolling
  slides content under him, he steps aside to the nearest open spot. The right-hand
  rail stays reserved as his home, so there's always somewhere free. Each walk picks a
  different third of the screen (left, middle, right) first, so he uses the whole
  width. When the other side has no open space, he still crosses the page now and
  then (at most every 20 seconds), waves, and walks back. While he's walking or
  crossing he lets clicks pass through him. The logic is `findSpot`, `stroll` and
  `patrol` in `components/avatar/AvatarGuide.tsx`.
- **Idle moments:** every 6–11 seconds, when nothing else is going on, he strolls to
  another open spot, hops, waves, spins around, takes a step aside, or grows and
  shrinks back.

On phones the round launcher grows when he speaks and now and then pulses or wiggles.
All of this is off under reduced motion. Tune it with the constants at the top of
`components/avatar/AvatarGuide.tsx` (`TALK_GROW`, `HOVER_GROW`, `PULSE_GROW`) and the
`DESKTOP_ACTS` list.

The hero uses the portrait photo at `public/avatars/youssef-portrait.jpg`. Replace
that file (or change `profile.portrait` in `content/profile.ts`) to use another photo.

The hero shows `public/avatars/youssef-portrait-visor-hd.webp`: the same photo with its
background removed, so a warm backlight can glow behind the head, and a photoreal
visor built into the image. To change the hero photo, point `portrait.cutout` in
`content/profile.ts` at a transparent PNG/WebP of the same proportions (or remove it to
use the plain photo). The backlight's colours are the `hero-halo` gradients in
`components/hero/HeroPortrait.tsx`.

### Replacing the avatar

Export new transparent sprites on the same 370×702 canvas (head in the same place)
and save them over the four files above. To go back to the hand-drawn SVG character
in `components/avatar/MiniYoussef.tsx` (which has its own blinking eyes and facial
expressions), set `AVATAR_ASSET` in `components/avatar/AvatarArt.tsx` to
`{ kind: "svg" }`.

### Behaviour

- **Desktop:** Mini Youssef roams open space anywhere on screen, with a reserved right-hand rail as his home (`--rail` in
  `app/globals.css`), so he never covers text, buttons or the nav. Each section has
  a line and pose in `content/assistant.ts`. Lines play once per visit, and hovering
  projects or certificates triggers short introductions.
- **Mobile/tablet:** a compact launcher in the corner with a dismiss button. Its
  speech bubbles are brief.
- **Controls:** hover or focus the avatar for *chat*, *minimise* and *turn off*. A
  minimised avatar leaves a small restore tab. Turned off, it can be switched back
  on from the footer. Preferences persist in `localStorage`.
- **Cursor play (desktop):** his eyes, head and body follow the mouse. Bring the
  cursor near and he waves hello; rest it on him and he beams; wiggle it over him
  and he giggles and sends little hearts. Lines are in `content/assistant.ts →
  reactions`. Moods (`neutral`, `smile`, `happy`, `giggle`) live in
  `MiniYoussef.tsx` and `app/globals.css`.
- Clicking the avatar opens the assistant.

---

## Black and white

The site opens in the look the visitor's device is set to (white when it has no dark setting).
The sun/moon button in the top bar switches it, and the browser remembers that choice. Components are written for black: in white, `:root.light` in `app/globals.css`
swaps the colour tokens, so `text-white` becomes near-black text. Use `on-dark` for something
that must stay black in both, and `light:` for a one-off change. The white look has no cards:
sections stand on a ground, `ember` (the hero disc's orange) or `stone` (grey), or on white, and
`tags` turns a row of boxed tools into a plain list.

---

## Connecting Mini Youssef's agent

The agent is built in [`../agent`](../agent/README.md) (Python). The chat UI talks to
`POST /api/agent`; the route (`app/api/agent/route.ts`) validates the request (24
messages and 2,000 characters per message at most, 64 KB body), rate-limits by IP (20
requests per minute per instance) and forwards it to the agent. The contract is in
`lib/agent.ts`:

```ts
// POST ${AGENT_URL}/chat receives
{ messages: { role: "user" | "assistant"; content: string }[]; context?: { section?: string; path?: string }; conversation?: string; device?: string }
// and answers
{ reply: string; sources?: { label: string; href: string }[]; suggestions?: string[] }
// GET ${AGENT_URL}/health answers 200 when the agent is up
```

Copy `.env.example` to `.env.local` and set:

```bash
AGENT_URL=http://localhost:8000     # where the agent runs
AGENT_TOKEN=optional-shared-secret  # sent as "Authorization: Bearer ..."
```

Both are read **only on the server**. Without `AGENT_URL`, or when the agent can't be
reached, the chat header says **Offline**, a note points visitors to the contact
section, and sending a message shows an error with a **Try again** button.

`conversation` is a random id for one chat, kept in `sessionStorage` until the visitor clears it.
`device` is what they chat from, e.g. `iPhone · Safari` (`lib/device.ts`), saved with each message.
The agent saves every exchange in Neon, and the chat panel says so (`chat.saved` in `content/ui.ts`).

---

## Contact form

The site deliberately ships **without** a contact form: an unwired form silently
loses messages. Contact is via the links in `content/profile.ts`, plus the assistant.

To add one, create `app/api/contact/route.ts` that validates the input and sends it
with a provider such as [Resend](https://resend.com/docs) (keep `RESEND_API_KEY`
server-side). Alternatively, post the form directly to a hosted endpoint such as
[Formspree](https://formspree.io). Then add the form to
`components/contact/Contact.tsx`.

---

## Deploying to Vercel

1. Push the whole project to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project**, import the repository and set
   **Root Directory** to `website`. The framework is detected as Next.js; the default
   build settings work as-is.
3. (Optional) Under **Settings → Environment Variables**, add `AGENT_URL` (and
   `AGENT_TOKEN`) once the agent is deployed somewhere Vercel can reach. Also set
   `NEXT_PUBLIC_SITE_URL` to your domain for correct metadata and sitemap.
4. Deploy. With no variables at all, the site works and the chat shows as offline.

Or from the CLI:

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

The in-memory rate limit is per serverless instance. For stricter limits on a busy
site, back it with Vercel KV, Upstash or similar in `app/api/agent/route.ts`.

---

## Motion, accessibility and performance

- **Reduced motion:** with `prefers-reduced-motion`, scramble text, particles,
  portrait parallax, the visor's light sweep, hearts and avatar walking all switch off. Content
  appears immediately.
- **Scrolling and pages:** anything with `data-reveal` (`<Reveal>`) fades in and rises once as it
  enters the screen, in both looks. A new page does the same (`effects/PageEnter.tsx`).
  All of it is off with reduced motion.
- **Progressive:** all content is server-rendered and visible without JavaScript. If
  hydration stalls, a 3.5s safety net reveals everything.
- **Off-screen work stops:** the particle canvas and decorative CSS animations pause
  outside the viewport or in a background tab. The portrait's animation loop sleeps
  once it settles.
- **Keyboard:** skip link, visible focus rings, and focus-trapped dialogs (menu, chat,
  certificate viewer) that close with Esc and restore focus. Arrow keys page through
  certificates.
- **No external video** is required. Images are optimised by `next/image`.

---

## Project structure

```
app/
  (en)/ (ar)/ar/      the same routes in each language: home, /cv, /projects/[slug]
  api/agent/          proxy to the agent
  global-not-found, sitemap, robots
components/
  pages/ layout/      the pages and the document around them, shared by both languages
  avatar/             Mini Youssef (3D sprites, SVG fallback, guide, asset switch)
  assistant/          chat provider + panel
  hero/ about/ skills/ projects/ timeline/ certifications/ contact/ footer/ navigation/
  effects/            reveal, scramble text, particles, perspective text
content/              all editable copy and data (typed); Arabic texts in content/ar
lib/agent.ts          chat contract shared by the chat UI and /api/agent
lib/types/content.ts  content model and placeholder conventions
public/               portrait, certificates, CV, project images
```
