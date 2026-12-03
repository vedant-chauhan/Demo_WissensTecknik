# WissensTecknik — Design System & Architecture

A frontend-only showcase of the WissensTecknik Careers marketing site: six pages
(Home, Courses, Why us, Stories, About, Contact), built to show what kind of
interaction design and motion we can ship. All content is mock data, all partner
companies are fictional, and there is no backend.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
```

Deep links (`/contact`, `/courses/ui-ux-design`) need the host to serve `index.html` for
every path: `vercel.json` does that on Vercel, `public/_redirects` on Netlify.
`VITE_ROUTER=hash VITE_BASE=./ npm run build` produces a build that works from any
other static file host or sub-path.

**Link previews.** Chat apps and social sites read `<meta>` tags without running JavaScript,
so the build (`scripts/seo.mjs`, a Vite plugin) adds Open Graph / Twitter tags to
`index.html` and writes `dist/courses/<slug>/index.html` for every program with its own
title, description, preview image and schema.org `Course` data. Any static host serves those
at `/courses/<slug>` as directory indexes, so `vercel.json` needs only the catch-all rewrite
(don't turn on `cleanUrls`: it stops that rewrite from serving the app, so every other deep
link 404s). An unknown slug falls through to the app's 404. The 1200×630 images in `public/og` are rendered from the site's
fonts by `node scripts/og-images.mjs` (re-run it after changing titles, prices or stats).
Set `SITE_URL` if the site moves off `wissenstecknik.vercel.app`.

---

## 1. Principles

1. **Editorial, not template.** Cream paper and ink bands, a giant display face set
   tight, one italic serif word per headline, mono labels like `(03) —— Programs`,
   numbered figures (`Fig. 2 — …`) under anything that states a number.
2. **Every effect has a job.** If an animation does not explain, reward or invite an
   action, it is cut. Examples: the strike-through on Why us *is* the argument; the
   course cover morphing into the program page tells you where you went; the chart
   bars grow from "before" to "after" because that is the story.
3. **Touch it.** Each page has at least one thing you can physically play with:
   a liquid field and melting type, physics pills, a 3D orbit, a compare slider, throwable letters, a card
   that writes your name.
4. **Motion is optional.** `prefers-reduced-motion` turns every effect into its
   resting state (static pile, no scrub, a still frame of the liquid field), and content never
   depends on an animation finishing.

---

## 2. Tokens

Colours are CSS variables holding RGB channels (`bg-fg/10` works) defined on `:root`
and re-scoped per band with `data-theme`:

| Theme | `bg` | `fg` | Used for |
|---|---|---|---|
| `paper` (default) | `#F2EEE6` | `#0A0A0C` | Content sections |
| `ink` | `#0A0A0C` | `#F2EEE6` | Heroes, timelines, footer |
| `electric` | `#3D5BFF` | white | Partner band, promise cards, compare "us" side |
| `mint` | `#2EE6A6` | ink | CTA bands |

Fixed palette (always the same colour, whatever the theme): ink `#0A0A0C`,
paper `#F2EEE6`, electric `#3D5BFF`, mint `#2EE6A6`, lilac `#B9A6FF`, sun `#FFB547`,
flare `#FF5B37` (strike-throughs, "seats left", errors).

**Chart colours.** The Stories salary chart uses lilac `#8B7BE8` for "before" (a hollow
ring) and green `#1AB884` for "after" (a filled dot). It passes all six palette checks
on the ink surface, and shape is a second cue so colour is never the only one. It also
has a legend, a hover tooltip on each row and a screen-reader table.

### Type

| Role | Family | Notes |
|---|---|---|
| Display | **Bricolage Grotesque** (variable: wght 200–800, wdth 75–100) | `text-mega` 15vw · `text-giant` 10vw · `text-huge` 7vw · `text-big` 4.6vw, tracking −0.04 to −0.055em. The footer wordmark and 404 animate `wght`/`wdth` by cursor distance. |
| Accent | **Instrument Serif** italic | One word per headline via `*word*` markup in `SplitReveal` |
| Body | **Inter** (variable) | Paragraphs, UI |
| Labels | **JetBrains Mono** | 11px, uppercase, 0.18em tracking (`.label`) |

Easing: `ease-expo` (`.19,1,.22,1`) for reveals, `[.76,0,.24,1]` for wipes and rolls.

---

## 3. Motion stack

| Layer | Tool | Where |
|---|---|---|
| Smooth scroll | Lenis 1.1, driven by the GSAP ticker | `SiteLayout` (`window.__lenis`) |
| Scroll choreography | GSAP 3.13 + ScrollTrigger via `useGsap` (a `gsap.context` that reverts on unmount) | pins, scrubs, sticky stacks |
| Component state | Framer Motion 12 (12.43+: earlier versions never finish an exit when a `layoutId` child unmounts inside it, which froze page changes and program close) | page curtain, `layoutId` pills, shared cover morph, drawers |
| WebGL | Raw WebGL, one fragment shader (no library) | Home liquid field |
| Physics | Matter.js (bodies rendered as DOM) | Home toolkit, Contact letters |

Intro flow: `Preloader` counts to 100 → `markIntroDone()` → `useOnReveal(cb)` fires each
page's entrance choreography. The preloader plays once per browser session and only when
the visit starts on the home page, so a shared program link opens straight on the program.
Later navigations play a five-column ink curtain with the page name and call the same hook
after `ENTER_DELAY`. A "page" for transitions is the first path segment, so opening or
switching programs under `/courses/…` keeps the catalogue, its scroll position and filters.

---

## 4. FX library (`src/components/fx`)

| Component | What it does |
|---|---|
| `LiquidField` | Domain-warped noise in the brand colours, rendered at half resolution. The cursor bends it like a lens, a click sends one ripple out, and scrolling sinks it back into ink. Pauses offscreen; one still frame under reduced motion; CSS gradient if WebGL is missing. |
| `PhysicsPlayground` | Rigid bodies that drop in when the section is seen; drag, throw, shove with the cursor. Optional `x` per item drops it into a slot (Contact spells SAY HELLO). |
| `SplitReveal` | Masked word/char rise on view or on page reveal; `*word*` → serif italic, `/` → line break. |
| `ScrollWords` | Read-along paragraph whose words light up with scroll; `{n}` inserts media pills. |
| `Odometer` | Digit reels that spin into a value. |
| `Scramble` | Glyph-scramble text on load/view/hover. |
| `ProximityText` | Variable-font weight/width follows the cursor (wave on touch). |
| `VelocityMarquee` | Marquee whose speed, direction and skew follow scroll velocity. |
| `Flashlight` | Cursor torch over a ghosted copy (Why us "things we refuse to do"). |
| `Mark`, `Arrow`, `Sparkle` | Hand-drawn SVG underline/circle/strike/box, arrow and star that draw on. |
| `Magnetic`, `CircleCTA` | Magnetic hover; round CTA with a spinning caption sized to the ring. |
| `Cursor` | Blend-mode ring + dot; the ring fills over anything clickable and hides over text fields and `data-cursor="hide"` areas. No text labels. |

---

## 5. Pages

| Page | Signature interactions |
|---|---|
| **Home** | Liquid-field hero with kinetic type (Learn. → Build. → Get hired.) whose letters thin out around the cursor; click for the next word (stacked layout, so the word never collides with the copy on short screens); crossing velocity ribbons; read-along manifesto + odometers; pinned horizontal six-step journey with mini UIs; hover-flood course index; physics tool pile; draggable stories rail. |
| **Courses** | Category quick-jump + velocity tape of programs; sticky filter bar (category pill, level, search, Grid / List / Orbit views; on phones only the category row stays pinned); tilt cards; 3D orbit carousel with inertia; full-screen program page at its own address (`/courses/<slug>`) with a shared-cover morph, curriculum accordion, cohort picker, share button, reserve / syllabus / counsellor actions (all through the lead sheet) and "Ask on WhatsApp". Cards show the monthly EMI, total fee, next cohort and low-seat warnings. |
| **Why us** | "Not another ~~course.~~ a career engine." strike-and-replace hero; flashlight list of refusals; five sticky promise cards that stack and recede; draggable Us-vs-Them slider that wipes left to right as it scrolls in. |
| **Stories** | Slot-machine hero (from *role* → to *role*); sortable before/after salary chart; track-filtered story cards opening a timeline drawer; three-column wall of love; a story card that renders your typed name. |
| **About** | Window that opens to full-bleed on scroll (pinned); read-along origin story; timeline whose line draws as you scroll and lights each year; hover-to-open value panels; mentor grid with bio reveal + drawer. |
| **Contact** | Throwable SAY HELLO letters; copy-email pill; mad-libs booking form (inline fields, day/time chips, validation shake; the Indian mobile number is required, email optional) that ends in confetti + a downloadable `.ics` (slot times are IST); hover-flood channel rows; FAQ (`/contact#faq`). Accepts `?course=`, `?name=`, `?topic=mentor`. |

**Menu bar and sticky bars.** At the top of a page the menu bar is transparent white type in
`mix-blend-difference`. It hides on scroll-down and comes back on scroll-up; once the page has
moved it comes back as a dark frosted bar with plain white type, so it never sits as see-through
text on top of page text. `Navbar` mirrors its state on `<html>` (`data-nav`, `data-scrolled`),
and any sticky bar uses `.top-under-nav` to sit just under it while it shows and slide up when it
hides. Phones are checked at 360 and 412 px, desktops at 1024, 1366, 1440 and 1920 px, for
overlapping or cut-off text.

**Lead capture.** One sheet (`src/store/lead.tsx`, opened with `useLead()({ intent, course })`)
handles every way in: free callback, free demo class, syllabus download and seat reservation.
It asks only for a name and an Indian mobile number (ten digits starting 6–9; `+91` or a
leading `0` is accepted), offers WhatsApp as the alternative, remembers the visitor so the
next request is one tap, and shows a specific confirmation. The syllabus is a real PDF built
in the browser (`src/lib/syllabusPdf.ts`, no library, loaded only when asked for). Leads go
through `submitLead` in `src/lib/leads.ts`: point that one function at the CRM; today it
stores them in the browser (`localStorage['wt-leads']`) so the flow can be demoed.

Ways in, by place: hero (Explore programs, Free callback, WhatsApp, and the proof numbers
94% / 85+ / ₹32L in the first screen); menu bar "Book a free demo"; a WhatsApp + callback bar
pinned to the bottom of phones once the first screen is passed (hidden over the footer, on
Contact and under any open layer; toasts move above it); program page (reserve, syllabus,
counsellor, WhatsApp); Why-us demo band; footer. Phone numbers and the WhatsApp link live in
`src/data/contact.ts`.

---

## 6. Structure

```
src/
  components/
    fx/        motion + interaction primitives (above)
    home/      Home sections
    courses/   CourseCard, Orbit, Takeover
    site/      Navbar, Footer, MobileCta, SectionHead/Fig, MeshArt/Monogram, CourseHoverList, StoryCard, Partners
    ui/        Button, Accordion, Drawer/Modal, CourseCover
  data/        courses, people (mentors, stories, partners), site (stats, faqs, journey), contact
  layouts/     SiteLayout (Lenis, preloader, cursor, curtain transitions)
  lib/         gsap (useGsap, getLenis), intro (useOnReveal), leads, syllabusPdf, dates, hooks, confetti, utils
  store/       toast, lead (the lead sheet)
scripts/       seo.mjs (meta tags + program pages at build), og-images.mjs (preview images)
  pages/       Home, Courses, WhyUs, Stories, About, Contact, NotFound
```

Older links of the form `/courses?course=slug` redirect to `/courses/slug`. Overlays share a
counted scroll lock and an Escape stack (`src/lib/hooks.ts`), so a sheet opened over the
program page closes on its own and leaves the page underneath locked and open.
