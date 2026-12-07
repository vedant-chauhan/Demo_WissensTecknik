# WissensTecknik — marketing site prototype

A front-end prototype of the WissensTecknik careers site: six pages (Home, Courses, Why us,
Stories, About, Contact), a page for every program, and lead capture throughout. It runs on
mock data with no backend, so it can be hosted on any static host as is.

Built with React 18, TypeScript, Vite, Tailwind CSS, GSAP (scroll animation), Lenis (smooth
scroll) and Framer Motion. The design system, motion stack and page-by-page notes are in
[DESIGN.md](./DESIGN.md).

## Getting started

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

The site opens at http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |
| `npm run og-images` | Re-render the link-preview images in `public/og` (see below) |

## Changing the content

All copy that changes often lives in `src/data`:

| File | Holds |
|---|---|
| `src/data/courses.ts` | The 12 programs: titles, fees, EMI months, curriculum, projects, tools, cohort offsets, seats |
| `src/data/people.ts` | Mentors, learner stories, hiring partners |
| `src/data/site.ts` | The three proof numbers in the home hero, and the FAQs on Contact |
| `src/data/contact.ts` | Phone, WhatsApp number, email and hours used across the site |

**The phone, WhatsApp and email in `src/data/contact.ts` are placeholders.** Replace them
before going live. The WhatsApp link is built from the number in `whatsappLink`.

Cohort dates are generated relative to today (`cohortOffsets` in days, rounded to the next
Monday), so the prototype never shows a past date. Swap in real dates when cohorts are fixed.

Colours and fonts are set in `tailwind.config.js` and `src/index.css`.

## Connecting the lead forms

Every lead goes through one function, `submitLead` in `src/lib/leads.ts`. Today it only saves
leads in the visitor's own browser (`localStorage`), so **no lead reaches you yet**. Point it at
your CRM or backend (for example LeadSquared, HubSpot or a Google Sheets webhook) and every form
below starts sending:

| Where | Intent |
|---|---|
| "Free callback" buttons (home hero, phone bar, footer, empty search on Courses) | `callback` |
| "Book a free demo" (nav, phone menu, Why us) | `demo` |
| "Download syllabus" on a program page (the PDF is made in the browser) | `syllabus` |
| "Reserve my seat" on a program page | `reserve` |
| "Talk to a counsellor" on a program page | `callback`, with the program |
| The form on Contact | `callback`, with the chosen day and time |

Each lead carries the name, a 10-digit Indian mobile number (validated), the program, the page
and a timestamp. The footer newsletter field only shows a confirmation and isn't connected to
anything.

## Deploying

`npm run build` writes a static site to `dist/`.

- **Vercel:** works as is. `vercel.json` sends every unknown path to the app so deep links
  like `/courses` load. Don't turn on `cleanUrls`: it stops that rewrite from working.
- **Netlify:** works as is, through `public/_redirects`.
- **Other static hosts or a sub-folder:** build with
  `VITE_ROUTER=hash VITE_BASE=./ npm run build`. URLs then look like `/#/courses`.

### Link previews

When a page is shared on WhatsApp, LinkedIn or X, the preview comes from meta tags written at
build time by `scripts/seo.mjs`. Each program gets its own page at `/courses/<slug>` with its
title, description and image.

These tags need the site's public address. Set the `SITE_URL` environment variable on your
host, for example `SITE_URL=https://www.example.com`. On Vercel the production domain is
picked up automatically; anywhere else, without `SITE_URL` the tags point at the demo address.

The preview images in `public/og` are generated, not drawn by hand. After changing a program's
title or fee, or the hero numbers, regenerate them:

```bash
npm i -D playwright && npx playwright install chromium   # once per machine
npm run og-images
```

## What the prototype doesn't include

Student login, course content and video, progress tracking, payments, an admin panel or CMS,
and analytics. All people, stories, partner companies and figures are illustrative.
