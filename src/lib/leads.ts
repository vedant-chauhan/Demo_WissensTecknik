/**
 * Lead capture, front-end half. `submitLead` is the one function to point at a real CRM
 * (LeadSquared, HubSpot, a Sheets webhook…); for now it waits a moment and keeps leads in
 * this browser so the demo flow can be tried end to end.
 */
export type LeadIntent = 'callback' | 'demo' | 'syllabus' | 'reserve'

export interface Lead {
  intent: LeadIntent
  name: string
  /** ten digits, no country code */
  phone: string
  course?: string
  when?: string
  cohort?: string
  page: string
  at: string
}

/** Indian mobile: ten digits starting 6–9, with or without +91 / 0 in front. */
export function normalisePhone(raw: string) {
  let d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? d : null
}

export const formatPhone = (d: string) => `+91 ${d.slice(0, 5)} ${d.slice(5)}`

const KEY = 'wt-contact'
const LOG = 'wt-leads'

/** Name and number from last time, so a second request is one tap. */
export function savedContact(): { name: string; phone: string } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && typeof v.name === 'string' && typeof v.phone === 'string') return v
  } catch {
    /* private mode or blocked storage: start blank */
  }
  return { name: '', phone: '' }
}

export async function submitLead(lead: Lead) {
  await new Promise((r) => window.setTimeout(r, 700))
  try {
    localStorage.setItem(KEY, JSON.stringify({ name: lead.name, phone: lead.phone }))
    const log = JSON.parse(localStorage.getItem(LOG) ?? '[]') as Lead[]
    localStorage.setItem(LOG, JSON.stringify([...log.slice(-49), lead]))
  } catch {
    /* storage is a convenience only */
  }
  return { ok: true as const }
}
