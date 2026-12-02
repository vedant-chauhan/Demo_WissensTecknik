export const stats = {
  learners: 18400,
  partners: 85,
  mentors: 120,
  placementRate: 94,
  liveHours: 40,
  projects: 12,
  mockRounds: 25,
  avgHike: 78,
  highestCtc: 32,
  rating: 4.8,
}

export const faqs = [
  {
    q: 'Do I need a technical background to join?',
    a: 'No. Our Beginner programs start from first principles, and every learner gets a pre-course readiness check. If a program is not the right fit yet, your counsellor will recommend a better starting point.',
  },
  {
    q: 'How are live classes scheduled?',
    a: 'Cohorts run on fixed weekday-evening or weekend slots in IST. Every class is recorded and available within two hours, and daily doubt sessions run on Discord-style live rooms.',
  },
  {
    q: 'What does placement support include?',
    a: 'Resume and LinkedIn reviews, 25 mock interview rounds, a curated job board, referrals to 85+ hiring partners and a dedicated career coach until you are placed — for up to 12 months after graduation.',
  },
  {
    q: 'Can I pay in instalments?',
    a: 'Yes. Every program offers no-cost EMI for 6–12 months through partner lenders, plus a scholarship test that can reduce fees by up to 30%.',
  },
  {
    q: 'What if I fall behind?',
    a: 'Your mentor tracks progress weekly. You can switch to the next cohort once at no cost, and recorded sessions plus 1:1 catch-up calls help you get back on track.',
  },
  {
    q: 'Is the certificate recognised?',
    a: 'Your certificate is verifiable online and lists the projects you shipped. Hiring partners care most about your portfolio, which is why every program ends with a reviewed capstone.',
  },
]

export const journey = [
  { key: 'discover', label: 'Discover', desc: 'Talk to a counsellor, take a readiness check and pick the right program.', icon: 'compass' },
  { key: 'enrol', label: 'Enrol', desc: 'Join a small cohort with fixed live slots, a mentor and a learning buddy.', icon: 'ticket' },
  { key: 'attend', label: 'Attend', desc: '40+ live hours a month with working engineers, designers and analysts.', icon: 'video' },
  { key: 'practise', label: 'Practise', desc: 'Hands-on labs and 12 portfolio projects reviewed line-by-line.', icon: 'flask' },
  { key: 'assess', label: 'Assess', desc: 'Weekly quizzes, code reviews and 25 mock interview rounds.', icon: 'check' },
  { key: 'achieve', label: 'Achieve', desc: 'Verified certificate, referrals to 85+ partners and a new role.', icon: 'trophy' },
] as const

/** Cumulative % of graduates placed N months after graduation — per program. */
export const placementCurves: Record<string, { label: string; points: number[]; median: string; top: string; hike: string }> = {
  'full-stack-web-development': { label: 'Full Stack', points: [0, 38, 61, 76, 86, 91, 94], median: '9.2 LPA', top: '32 LPA', hike: '82%' },
  'data-science-ai': { label: 'Data Science', points: [0, 31, 55, 71, 82, 88, 91], median: '11.5 LPA', top: '28 LPA', hike: '76%' },
  'ui-ux-design': { label: 'UI/UX', points: [0, 29, 52, 68, 79, 86, 89], median: '7.8 LPA', top: '18 LPA', hike: '68%' },
  'data-analytics': { label: 'Analytics', points: [0, 41, 64, 79, 87, 90, 92], median: '7.4 LPA', top: '16 LPA', hike: '71%' },
  'java-spring-boot': { label: 'Java', points: [0, 33, 57, 73, 83, 88, 90], median: '10.1 LPA', top: '26 LPA', hike: '74%' },
}

export const methodology = [
  { key: 'learn', title: 'Learn live', short: 'Live class', desc: 'Small-batch live sessions where you can interrupt, ask and pair with a mentor in real time — not a playlist.', metric: '40+ live hrs / month' },
  { key: 'practise', title: 'Practise in labs', short: 'Guided lab', desc: 'Every concept is followed by a guided lab in a browser IDE, with instant tests and hints.', metric: '120+ labs' },
  { key: 'build', title: 'Build real projects', short: 'Project', desc: 'Apply skills to industry-style briefs that end up in your portfolio — scoped like real tickets.', metric: '12 projects' },
  { key: 'review', title: 'Get reviewed', short: 'Review', desc: 'Mentors review your work line-by-line, like a pull request on a real team. You iterate until it ships.', metric: '48h review SLA' },
  { key: 'assess', title: 'Assess & reflect', short: 'Assess', desc: 'Quizzes, mock interviews and a weekly reflection close the loop and shape your next week.', metric: '25 mock rounds' },
] as const
