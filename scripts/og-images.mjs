/**
 * Renders the 1200×630 link-preview images in public/og with the site's own fonts.
 * Run after changing program titles, prices or the home stats:  npm run og-images
 * Needs Playwright, which isn't a dependency of the site itself. Once per machine:
 *   npm i -D playwright && npx playwright install chromium
 */
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { emi, loadCourses } from './seo.mjs'

let chromium
try {
  ;({ chromium } = createRequire(import.meta.url)('playwright'))
} catch {
  console.error('og-images needs Playwright: npm i -D playwright && npx playwright install chromium')
  process.exit(1)
}

const root = fileURLToPath(new URL('..', import.meta.url))
const out = path.join(root, 'public', 'og')
const font = (p) => pathToFileURL(path.join(root, 'node_modules', p)).href
const inr = (n) => `₹${new Intl.NumberFormat('en-IN').format(n)}`
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

const css = `
@font-face { font-family: B; src: url(${font('@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2')}); font-weight: 200 800; font-stretch: 75% 100%; }
@font-face { font-family: S; font-style: italic; src: url(${font('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')}); }
@font-face { font-family: M; src: url(${font('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')}); font-weight: 100 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; background: #0A0A0C; color: #F2EEE6; font-family: B; position: relative; }
.blob { position: absolute; right: -200px; top: -170px; width: 820px; height: 820px; border-radius: 50%; filter: blur(30px); opacity: .95; }
.ring { position: absolute; right: 70px; top: 70px; width: 300px; height: 300px; border-radius: 50%; border: 1.5px solid rgba(242,238,230,.25); }
.wrap { position: absolute; inset: 56px 64px 52px; display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; align-items: baseline; }
.mark { font-size: 30px; font-weight: 620; letter-spacing: -0.04em; }
.mark i { font-family: S; font-weight: 400; font-size: 1.12em; letter-spacing: -0.01em; }
.label { font-family: M; font-size: 15px; letter-spacing: .18em; text-transform: uppercase; color: rgba(242,238,230,.75); }
h1 { margin-top: auto; font-weight: 680; font-size: 92px; line-height: .92; letter-spacing: -0.055em; max-width: 920px; }
h1 em { font-family: S; font-weight: 400; font-style: italic; color: #2EE6A6; letter-spacing: -0.02em; }
.tag { margin-top: 22px; font-size: 26px; line-height: 1.3; color: rgba(242,238,230,.72); max-width: 820px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.chips { display: flex; gap: 12px; margin-top: 34px; }
.chip { font-family: M; font-size: 17px; letter-spacing: .08em; text-transform: uppercase; padding: 12px 18px; border-radius: 999px; border: 1.5px solid rgba(242,238,230,.25); white-space: nowrap; }
.chip.hot { background: #2EE6A6; color: #0A0A0C; border-color: #2EE6A6; font-weight: 600; }
`

const page = ({ a, b, label, title, tagline, chips }) => `<!doctype html><meta charset="utf-8"><style>${css}</style>
<div class="blob" style="background: radial-gradient(circle at 40% 40%, ${a} 0%, ${b} 48%, transparent 70%)"></div>
<div class="ring"></div>
<div class="wrap">
  <div class="top"><span class="mark">Wissens<i>Tecknik</i></span><span class="label">${esc(label)}</span></div>
  <h1>${title}</h1>
  ${tagline ? `<p class="tag">${esc(tagline)}</p>` : ''}
  <div class="chips">${chips.map(([t, hot]) => `<span class="chip${hot ? ' hot' : ''}">${esc(t)}</span>`).join('')}</div>
</div>`

const courses = await loadCourses(root, { '@': path.join(root, 'src') })
const cards = [
  {
    name: 'default',
    a: '#3D5BFF',
    b: '#7C5CFF',
    label: 'Live · Mentored · Placement-backed',
    title: 'Learn. Build. <em>Get hired.</em>',
    tagline: 'Live, mentor-led programs in software, data and design. Small cohorts, real projects.',
    chips: [['94% placed in 6 months', true], ['85+ hiring partners'], ['₹32L highest package']],
  },
  ...courses.map((c) => ({
    name: c.slug,
    a: c.hue[0],
    b: c.hue[1],
    label: `${c.category} · ${c.level}`,
    title: esc(c.title),
    tagline: c.tagline,
    chips: [[`${inr(emi(c))}/mo EMI`, true], [`${c.months} months · live`], [`${c.placementRate}% placed`], [`${c.rating} ★`]],
  })),
]

await mkdir(out, { recursive: true })
const tmp = path.join(tmpdir(), `og-${process.pid}`)
await mkdir(tmp, { recursive: true })
const browser = await chromium.launch()
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
for (const card of cards) {
  const file = path.join(tmp, `${card.name}.html`)
  await writeFile(file, page(card))
  await tab.goto(pathToFileURL(file).href)
  await tab.evaluate(() => document.fonts.ready)
  await tab.screenshot({ path: path.join(out, `${card.name}.jpg`), type: 'jpeg', quality: 88 })
}
await browser.close()
await rm(tmp, { recursive: true, force: true })
console.log(`og-images: wrote ${cards.length} images to public/og`)
