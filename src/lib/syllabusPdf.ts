/**
 * Builds a program syllabus as a real PDF in the browser, with no library: two of the 14
 * standard PDF fonts (Helvetica, Helvetica-Bold), WinAnsi text, A4 pages. Loaded on demand,
 * so it costs nothing until someone asks for a syllabus.
 */
import { cohortDates, emi, totalLessons, type Course } from '@/data/courses'
import { EMAIL, PHONE, WHATSAPP } from '@/data/contact'
import { getMentor } from '@/data/people'
import { fmtDate } from '@/lib/dates'

type Font = 'F1' | 'F2'
type RGB = [number, number, number]

const W = 595.28
const H = 841.89
const M = 56
const COL = W - M * 2

const INK: RGB = [0.04, 0.04, 0.05]
const TEXT: RGB = [0.13, 0.13, 0.16]
const MUTED: RGB = [0.42, 0.42, 0.47]
const LINE: RGB = [0.85, 0.85, 0.82]
const ELECTRIC: RGB = [0.24, 0.36, 1]
const MINT: RGB = [0.6, 0.97, 0.78]
const PAPER: RGB = [0.96, 0.95, 0.92]

// Advance widths (1/1000 em) for character codes 32–126, from the standard font metrics.
const WIDTHS: Record<Font, number[]> = {
  F1: [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667,
    611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500,
    222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
  ],
  F2: [
    278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667,
    611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556,
    278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
  ],
}
const EXTRA: Record<number, number> = { 0x85: 1000, 0x91: 222, 0x92: 222, 0x93: 333, 0x94: 333, 0x95: 350, 0x96: 556, 0x97: 1000, 0xb7: 278, 0xd7: 584 }

const WIN: Record<string, string> = {
  '‘': '\x91',
  '’': '\x92',
  '“': '\x93',
  '”': '\x94',
  '•': '\x95',
  '–': '\x96',
  '—': '\x97',
  '…': '\x85',
  '·': '\xb7',
  '×': '\xd7',
  '₹': 'Rs.',
  '★': '*',
  '→': '->',
  ' ': ' ',
}

/** JS string → one char per WinAnsi byte. */
function win(s: string) {
  let out = ''
  for (const ch of s) {
    if (WIN[ch] !== undefined) out += WIN[ch]
    else out += ch.charCodeAt(0) < 256 ? ch : '?'
  }
  return out
}

function measure(s: string, size: number, font: Font) {
  let w = 0
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    w += c >= 32 && c <= 126 ? WIDTHS[font][c - 32] : (EXTRA[c] ?? 556)
  }
  return (w * size) / 1000
}

function wrap(s: string, size: number, font: Font, max: number) {
  const lines: string[] = []
  let line = ''
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (measure(next, size, font) <= max || !line) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const n = (v: number) => (Math.round(v * 100) / 100).toString()
const rgb = (c: RGB, op: 'rg' | 'RG') => `${c.map(n).join(' ')} ${op}`

class Writer {
  pages: string[][] = []
  ops: string[] = []
  y = 0

  page() {
    this.ops = []
    this.pages.push(this.ops)
    this.y = H - M
  }
  /** start a new page if `h` points won't fit above the footer */
  room(h: number) {
    if (this.y - h < M + 28) this.page()
  }
  text(x: number, y: number, s: string, size: number, font: Font = 'F1', color: RGB = TEXT) {
    // win() is idempotent, so text that was already converted for measuring passes through as is
    this.ops.push(`BT /${font} ${n(size)} Tf ${rgb(color, 'rg')} ${n(x)} ${n(y)} Td (${esc(win(s))}) Tj ET`)
  }
  rect(x: number, y: number, w: number, h: number, color: RGB) {
    this.ops.push(`${rgb(color, 'rg')} ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`)
  }
  rule(y: number, color: RGB = LINE, x1 = M, x2 = W - M) {
    this.ops.push(`${rgb(color, 'RG')} 0.6 w ${n(x1)} ${n(y)} m ${n(x2)} ${n(y)} l S`)
  }
  /** wrapped paragraph at the cursor; returns nothing, moves the cursor down */
  para(s: string, { size = 10.5, font = 'F1' as Font, color = TEXT, x = M, width = COL, lead = 1.45, gap = 0 } = {}) {
    const lines = wrap(win(s), size, font, width)
    for (const l of lines) {
      this.room(size * lead)
      this.y -= size * lead
      this.text(x, this.y, l, size, font, color)
    }
    this.y -= gap
  }
  heading(num: string, title: string) {
    this.room(70)
    this.y -= 26
    this.rule(this.y + 14)
    this.text(M, this.y - 4, win(num), 9, 'F2', ELECTRIC)
    this.text(M + 30, this.y - 4, win(title.toUpperCase()), 9, 'F2', MUTED)
    this.y -= 18
  }
}

function serialise(pages: string[][]) {
  const objs: string[] = []
  const pageIds: number[] = []
  // 1 catalog, 2 pages, 3–4 fonts, then page + content pairs
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  pages.forEach((ops, i) => {
    const pid = 5 + i * 2
    const cid = pid + 1
    pageIds.push(pid)
    const stream = ops.join('\n')
    objs[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(W)} ${n(H)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R >>`
    objs[cid] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  })
  objs[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`

  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'
  const offsets: number[] = []
  for (let id = 1; id < objs.length; id++) {
    offsets[id] = out.length
    out += `${id} 0 obj\n${objs[id]}\nendobj\n`
  }
  const xref = out.length
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objs.length; id++) out += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`

  const bytes = new Uint8Array(out.length)
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff
  return bytes
}

const inr = (v: number) => `Rs. ${new Intl.NumberFormat('en-IN').format(v)}`

export function buildSyllabus(course: Course, forName?: string) {
  const d = new Writer()
  d.page()
  const mentor = getMentor(course.mentorId)
  const dates = cohortDates(course)

  // cover band
  const band = 210
  d.rect(0, H - band, W, band, INK)
  d.text(M, H - 48, 'WissensTecknik', 13, 'F2', PAPER)
  d.text(M + measure('WissensTecknik', 13, 'F2') + 8, H - 48, win('· Program syllabus'), 10, 'F1', MINT)
  let ty = H - 96
  for (const l of wrap(win(course.title), 30, 'F2', COL).slice(0, 2)) {
    d.text(M, ty, l, 30, 'F2', PAPER)
    ty -= 34
  }
  for (const l of wrap(win(course.tagline), 11.5, 'F1', COL).slice(0, 2)) {
    d.text(M, ty + 6, l, 11.5, 'F1', [0.75, 0.75, 0.78])
    ty -= 16
  }
  d.text(M, H - band + 20, win(`${course.category} · ${course.level} · ${course.mode}`.toUpperCase()), 8.5, 'F2', MINT)
  d.y = H - band - 24

  // key facts, three columns
  const facts: [string, string][] = [
    ['Duration', `${course.months} months · ${course.hoursPerWeek} h/week`],
    ['Curriculum', `${course.modules.length} modules · ${totalLessons(course)} sessions`],
    ['Next cohorts', dates.map((x) => fmtDate(x)).join(', ')],
    ['Fee', `${inr(course.price)} (incl. GST)`],
    ['No-cost EMI', `${inr(emi(course))}/month × ${course.emiMonths}`],
    ['Outcomes', `${course.placementRate}% placed · ${course.avgHike}% avg. hike`],
  ]
  const cw = COL / 3
  facts.forEach(([k, v], i) => {
    const x = M + (i % 3) * cw
    const y = d.y - Math.floor(i / 3) * 44
    d.text(x, y - 8, win(k.toUpperCase()), 7.5, 'F2', MUTED)
    wrap(win(v), 10, 'F2', cw - 14)
      .slice(0, 2)
      .forEach((l, j) => d.text(x, y - 22 - j * 12, l, 10, 'F2', TEXT))
  })
  d.y -= 96

  d.heading('01', 'What you’ll be able to do')
  course.outcomes.forEach((o, i) => {
    d.room(30)
    const top = d.y
    d.text(M, top - 13, String(i + 1).padStart(2, '0'), 11, 'F2', ELECTRIC)
    d.para(o, { x: M + 30, width: COL - 30, size: 10.5 })
    d.y = Math.min(d.y, top - 16) - 6
  })

  d.heading('02', `Curriculum · ${course.modules.length} modules`)
  course.modules.forEach((m, i) => {
    d.room(70)
    d.y -= 16
    d.text(M, d.y, `M${i + 1}`, 10, 'F2', ELECTRIC)
    const title = win(m.title)
    d.text(M + 30, d.y, title, 12, 'F2', INK)
    const wk = win(m.weeks)
    d.text(W - M - measure(wk, 8.5, 'F1'), d.y, wk, 8.5, 'F1', MUTED)
    d.para(m.summary, { x: M + 30, width: COL - 30, size: 10, color: MUTED, gap: 4 })
    m.lessons.forEach((l) => {
      const kind = { video: 'Video', live: 'Live class', lab: 'Lab', quiz: 'Quiz', project: 'Project' }[l.type]
      d.room(15)
      d.y -= 14
      d.text(M + 30, d.y, win('•'), 9.5, 'F1', MUTED)
      const t = win(l.title)
      d.text(M + 42, d.y, t, 9.5, 'F1', TEXT)
      const meta = win(`${kind} · ${l.minutes} min`)
      d.text(W - M - measure(meta, 8.5, 'F1'), d.y, meta, 8.5, 'F1', MUTED)
    })
    d.y -= 8
  })

  d.heading('03', 'Projects you’ll ship')
  course.projects.forEach((p, i) => {
    d.room(56)
    d.y -= 15
    d.text(M, d.y, String(i + 1).padStart(2, '0'), 10, 'F2', ELECTRIC)
    d.text(M + 30, d.y, win(p.title), 11.5, 'F2', INK)
    d.para(p.desc, { x: M + 30, width: COL - 30, size: 10 })
    d.para(p.stack.join(' · '), { x: M + 30, width: COL - 30, size: 8.5, color: MUTED, gap: 6 })
  })

  d.heading('04', 'Toolkit and roles')
  d.para(course.tools.join(' · '), { size: 10.5, font: 'F2' })
  d.para(`Roles our graduates land: ${course.roles.join(', ')}.`, { size: 10.5, gap: 4 })

  d.heading('05', 'Your mentor')
  d.para(`${mentor.name} — ${mentor.role}, ${mentor.company} · ${mentor.years} years in the industry`, { size: 10.5, font: 'F2' })
  d.para(`“${mentor.bio}”`, { size: 10.5, color: MUTED, gap: 4 })

  d.heading('06', 'Included with every seat')
  for (const t of ['7-day no-questions refund', 'Career coach for 12 months after graduation', '25 mock interview rounds and referrals to 85+ hiring partners', 'Verifiable certificate listing the projects you shipped'])
    d.para(`•  ${t}`, { size: 10.5 })

  d.room(80)
  d.y -= 30
  d.rect(M, d.y - 44, COL, 58, PAPER)
  d.text(M + 16, d.y - 6, win('Questions? Talk to a counsellor — free, no sales script.'), 11, 'F2', INK)
  d.text(M + 16, d.y - 26, win(`Call ${PHONE}  ·  WhatsApp ${WHATSAPP}  ·  ${EMAIL}`), 9.5, 'F1', TEXT)

  // footer on every page
  const total = d.pages.length
  const stamp = forName ? `Prepared for ${forName} on ${fmtDate(new Date())}` : `Generated ${fmtDate(new Date())}`
  d.pages.forEach((ops, i) => {
    d.ops = ops
    d.rule(M - 2)
    d.text(M, M - 16, win(`WissensTecknik · ${course.short} syllabus · ${stamp}`), 7.5, 'F1', MUTED)
    const pg = `Page ${i + 1} of ${total}`
    d.text(W - M - measure(pg, 7.5, 'F1'), M - 16, pg, 7.5, 'F1', MUTED)
  })

  return serialise(d.pages)
}

export function downloadSyllabus(course: Course, forName?: string) {
  const bytes = buildSyllabus(course, forName)
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `WissensTecknik-${course.slug}-syllabus.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}
