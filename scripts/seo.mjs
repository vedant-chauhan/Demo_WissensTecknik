/**
 * Link previews for a single-page app. Chat apps and social sites read a page's <meta> tags
 * without running JavaScript, so every program gets its own small HTML file at build time:
 * the same app, but with that program's title, description, preview image and Course data.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const SITE = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://wissenstecknik.vercel.app')
).replace(/\/$/, '')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inr = (n) => `₹${new Intl.NumberFormat('en-IN').format(n)}`
export const emi = (c) => Math.round(c.price / c.emiMonths / 10) * 10

export const DEFAULT_META = {
  title: 'WissensTecknik — Learn. Build. Get hired.',
  description: 'Live, mentor-led programs in software, data and design. Small cohorts, real projects, 94% placed within 6 months. Free counselling call.',
  image: `${SITE}/og/default.jpg`,
}

export function metaBlock(m) {
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="WissensTecknik" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${esc(m.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(m.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(m.image)}" />`,
  ]
  // only program pages name a canonical address; the shared index.html serves every other path
  if (m.url) tags.push(`<link rel="canonical" href="${esc(m.url)}" />`, `<meta property="og:url" content="${esc(m.url)}" />`)
  if (m.jsonLd) tags.push(`<script type="application/ld+json">${JSON.stringify(m.jsonLd).replace(/</g, '\\u003c')}</script>`)
  return `<!-- seo:start -->\n    ${tags.join('\n    ')}\n    <!-- seo:end -->`
}

/** Swap the <title>/<meta description> written in index.html for the full block. */
export function injectDefault(html) {
  return html.replace(/<meta name="description"[^>]*>\s*/, '').replace(/<title>[\s\S]*?<\/title>/, metaBlock(DEFAULT_META))
}

export function courseMeta(c) {
  const url = `${SITE}/courses/${c.slug}`
  return {
    title: `${c.title} · ${c.months}-month live program · WissensTecknik`,
    description: `${c.tagline} ${c.placementRate}% placed · ${c.mode} · ${inr(emi(c))}/month no-cost EMI. Free syllabus and counselling call.`,
    url,
    image: `${SITE}/og/${c.slug}.jpg`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: c.title,
      description: c.tagline,
      url,
      provider: { '@type': 'Organization', name: 'WissensTecknik', sameAs: SITE },
      educationalLevel: c.level,
      inLanguage: 'en-IN',
      offers: { '@type': 'Offer', category: 'Paid', price: c.price, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: c.rating, reviewCount: c.reviews },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${c.hoursPerWeek}H` },
    },
  }
}

/** Load the program list through Vite so the app's own TypeScript and '@/…' imports work. */
export async function loadCourses(root, alias) {
  const { createServer } = await import('vite')
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    resolve: { alias },
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    return (await server.ssrLoadModule('/src/data/courses.ts')).courses
  } finally {
    await server.close()
  }
}

/** Vite plugin: default tags in index.html, then one page per program after the build. */
export function seoPages({ root, alias, enabled = true }) {
  let outDir = 'dist'
  return {
    name: 'seo-pages',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir)
    },
    transformIndexHtml: { order: 'post', handler: (html) => injectDefault(html) },
    async closeBundle() {
      if (!enabled) return
      const html = await readFile(path.join(outDir, 'index.html'), 'utf8')
      const courses = await loadCourses(root, alias)
      for (const c of courses) {
        // courses/<slug>/index.html: any static host serves it at /courses/<slug> as a directory
        // index, with no clean-URL setting (Vercel's cleanUrls broke the app's catch-all rewrite).
        // An unknown slug finds no file and falls through to the app, which shows its 404
        const dir = path.join(outDir, 'courses', c.slug)
        await mkdir(dir, { recursive: true })
        await writeFile(path.join(dir, 'index.html'), html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, metaBlock(courseMeta(c))))
      }
      console.log(`seo-pages: wrote ${courses.length} program pages`)
    },
  }
}
