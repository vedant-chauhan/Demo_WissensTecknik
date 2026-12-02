import type { Category } from './courses'

export interface Mentor {
  id: string
  name: string
  role: string
  company: string
  years: number
  domain: Category
  expertise: string[]
  bio: string
  rating: number
  learners: number
  sessions: number
  hue: [string, string]
  experience: { role: string; org: string; period: string }[]
  education: string
}

export const mentors: Mentor[] = [
  {
    id: 'arjun-malhotra',
    name: 'Arjun Malhotra',
    role: 'Staff Engineer',
    company: 'Northwind',
    years: 11,
    domain: 'Programming',
    expertise: ['React', 'Node.js', 'System Design', 'PostgreSQL'],
    bio: 'Leads the web platform team at Northwind. Has reviewed 4,000+ pull requests from WissensTecknik learners and still enjoys every one.',
    rating: 4.9,
    learners: 2140,
    sessions: 380,
    hue: ['#2F5BFF', '#7C5CFF'],
    experience: [
      { role: 'Staff Engineer', org: 'Northwind', period: '2021 — now' },
      { role: 'Senior Software Engineer', org: 'Kitebridge', period: '2017 — 2021' },
      { role: 'Software Engineer', org: 'Fernwood', period: '2014 — 2017' },
    ],
    education: 'B.Tech Computer Science, NIT Trichy',
  },
  {
    id: 'meera-iyer',
    name: 'Dr. Meera Iyer',
    role: 'Principal Data Scientist',
    company: 'Quanta Labs',
    years: 13,
    domain: 'Data & AI',
    expertise: ['Machine Learning', 'Statistics', 'Experimentation', 'LLMs'],
    bio: 'Built forecasting and recommendation systems used by 30M people. Teaches statistics like a detective story.',
    rating: 4.9,
    learners: 1780,
    sessions: 290,
    hue: ['#00A888', '#2F5BFF'],
    experience: [
      { role: 'Principal Data Scientist', org: 'Quanta Labs', period: '2020 — now' },
      { role: 'Lead Data Scientist', org: 'Cobalt Health', period: '2016 — 2020' },
      { role: 'Research Fellow', org: 'IISc Bangalore', period: '2012 — 2016' },
    ],
    education: 'PhD Applied Statistics, IISc Bangalore',
  },
  {
    id: 'sana-qureshi',
    name: 'Sana Qureshi',
    role: 'Design Lead',
    company: 'Lumio',
    years: 9,
    domain: 'Design',
    expertise: ['Product Design', 'Design Systems', 'User Research', 'Prototyping'],
    bio: 'Runs design for Lumio’s consumer apps. Known for portfolio reviews that are kind, specific and a little bit ruthless.',
    rating: 4.9,
    learners: 1320,
    sessions: 240,
    hue: ['#7C5CFF', '#F47230'],
    experience: [
      { role: 'Design Lead', org: 'Lumio', period: '2022 — now' },
      { role: 'Senior Product Designer', org: 'Polaris Pay', period: '2018 — 2022' },
      { role: 'UX Designer', org: 'Studio Ark', period: '2015 — 2018' },
    ],
    education: 'M.Des Interaction Design, NID Ahmedabad',
  },
  {
    id: 'rohan-verma',
    name: 'Rohan Verma',
    role: 'SDE III',
    company: 'Kitebridge',
    years: 8,
    domain: 'Programming',
    expertise: ['Python', 'Algorithms', 'Interviewing', 'Distributed Systems'],
    bio: 'Has sat on 600+ interview panels. Teaches DSA as a set of patterns you can actually recognise under pressure.',
    rating: 4.8,
    learners: 2960,
    sessions: 410,
    hue: ['#F2A600', '#F47230'],
    experience: [
      { role: 'SDE III', org: 'Kitebridge', period: '2021 — now' },
      { role: 'SDE II', org: 'Orbital Systems', period: '2018 — 2021' },
      { role: 'SDE I', org: 'Monolith', period: '2016 — 2018' },
    ],
    education: 'B.E. Computer Engineering, BITS Pilani',
  },
  {
    id: 'neha-kulkarni',
    name: 'Neha Kulkarni',
    role: 'Analytics Manager',
    company: 'Helixa Bank',
    years: 10,
    domain: 'Data & AI',
    expertise: ['SQL', 'Power BI', 'Data Storytelling', 'Product Analytics'],
    bio: 'Leads a 14-person analytics team. Believes every dashboard should answer one question brilliantly.',
    rating: 4.8,
    learners: 1650,
    sessions: 260,
    hue: ['#00B894', '#2F5BFF'],
    experience: [
      { role: 'Analytics Manager', org: 'Helixa Bank', period: '2021 — now' },
      { role: 'Senior Analyst', org: 'Kite Commerce', period: '2017 — 2021' },
      { role: 'Business Analyst', org: 'Fernwood', period: '2014 — 2017' },
    ],
    education: 'MBA Business Analytics, IIM Indore',
  },
  {
    id: 'vikram-rao',
    name: 'Vikram Rao',
    role: 'Backend Architect',
    company: 'Polaris Pay',
    years: 14,
    domain: 'Programming',
    expertise: ['Java', 'Spring Boot', 'Kafka', 'Payments'],
    bio: 'Designs payment systems that move ₹2,000 crore a day. Obsessed with idempotency and good logs.',
    rating: 4.8,
    learners: 1210,
    sessions: 220,
    hue: ['#E5484D', '#7C5CFF'],
    experience: [
      { role: 'Backend Architect', org: 'Polaris Pay', period: '2019 — now' },
      { role: 'Tech Lead', org: 'Helixa Bank', period: '2014 — 2019' },
      { role: 'Java Developer', org: 'Cobalt Health', period: '2010 — 2014' },
    ],
    education: 'M.Tech Software Systems, IIT Bombay',
  },
  {
    id: 'karthik-subramanian',
    name: 'Karthik Subramanian',
    role: 'ML Engineer',
    company: 'Orbital Systems',
    years: 9,
    domain: 'Data & AI',
    expertise: ['GenAI', 'MLOps', 'PyTorch', 'Evaluation'],
    bio: 'Ships LLM features to production and measures them properly. Runs the GenAI guild at Orbital.',
    rating: 4.9,
    learners: 890,
    sessions: 160,
    hue: ['#7C5CFF', '#00B894'],
    experience: [
      { role: 'ML Engineer', org: 'Orbital Systems', period: '2020 — now' },
      { role: 'Data Scientist', org: 'Quanta Labs', period: '2017 — 2020' },
      { role: 'Research Assistant', org: 'IIIT Hyderabad AI Lab', period: '2016 — 2017' },
    ],
    education: 'M.S. Machine Learning, IIIT Hyderabad',
  },
  {
    id: 'imran-sheikh',
    name: 'Imran Sheikh',
    role: 'SRE Lead',
    company: 'Zephyr Cloud',
    years: 12,
    domain: 'Cloud & DevOps',
    expertise: ['Kubernetes', 'Terraform', 'AWS', 'Security'],
    bio: 'Keeps a 99.99% SLO for a fleet of 3,000 nodes. Teaches incident response with real (anonymised) war stories.',
    rating: 4.8,
    learners: 1040,
    sessions: 200,
    hue: ['#2F5BFF', '#00B894'],
    experience: [
      { role: 'SRE Lead', org: 'Zephyr Cloud', period: '2020 — now' },
      { role: 'DevOps Engineer', org: 'Monolith', period: '2015 — 2020' },
      { role: 'Systems Administrator', org: 'Fernwood', period: '2012 — 2015' },
    ],
    education: 'B.Tech Information Technology, VIT Vellore',
  },
  {
    id: 'tanya-bhatia',
    name: 'Tanya Bhatia',
    role: 'Senior Frontend Engineer',
    company: 'Monolith',
    years: 8,
    domain: 'Programming',
    expertise: ['React', 'Performance', 'Design Systems', 'Accessibility'],
    bio: 'Maintains Monolith’s design system used by 40 teams. Will happily profile your re-renders live on stream.',
    rating: 4.9,
    learners: 640,
    sessions: 130,
    hue: ['#00B894', '#7C5CFF'],
    experience: [
      { role: 'Senior Frontend Engineer', org: 'Monolith', period: '2021 — now' },
      { role: 'Frontend Engineer', org: 'Lumio', period: '2018 — 2021' },
      { role: 'UI Developer', org: 'Studio Ark', period: '2016 — 2018' },
    ],
    education: 'B.Tech Electronics, DTU Delhi',
  },
]

export const getMentor = (id: string) => mentors.find((m) => m.id === id) ?? mentors[0]

/* ───────── Alumni stories ───────── */

export type Track = 'Career switcher' | 'Fresher' | 'Upskiller'

export interface Story {
  id: string
  name: string
  courseSlug: string
  program: string
  category: Category
  track: Track
  before: { role: string; org: string; ctc: number }
  after: { role: string; org: string; ctc: number }
  months: number
  quote: string
  hue: [string, string]
  timeline: { month: string; event: string }[]
}

export const stories: Story[] = [
  {
    id: 'riya-sharma',
    name: 'Riya Sharma',
    courseSlug: 'full-stack-web-development',
    program: 'Full Stack Web Development',
    category: 'Programming',
    track: 'Career switcher',
    before: { role: 'Customer Support Executive', org: 'BPO', ctc: 3.6 },
    after: { role: 'Frontend Developer', org: 'Northwind', ctc: 9.5 },
    months: 7,
    quote: 'My mentor reviewed every pull request like I was already on his team. By demo day, I was shipping like it too.',
    hue: ['#2F5BFF', '#7C5CFF'],
    timeline: [
      { month: 'Month 1', event: 'Built first responsive page — struggled with CSS Grid for a week' },
      { month: 'Month 3', event: 'Shipped a React quiz app; first code review with 23 comments' },
      { month: 'Month 5', event: 'Capstone: realtime kanban with 40 beta users' },
      { month: 'Month 6', event: '4 mock interviews, resume rewritten twice' },
      { month: 'Month 7', event: 'Offer from Northwind — Frontend Developer' },
    ],
  },
  {
    id: 'karan-patel',
    name: 'Karan Patel',
    courseSlug: 'data-analytics',
    program: 'Data Analytics',
    category: 'Data & AI',
    track: 'Career switcher',
    before: { role: 'Sales Coordinator', org: 'FMCG distributor', ctc: 4.2 },
    after: { role: 'Data Analyst', org: 'Helixa Bank', ctc: 8.4 },
    months: 5,
    quote: 'I already knew the business side. WissensTecknik gave me SQL, Power BI and the confidence to present numbers to leadership.',
    hue: ['#00B894', '#2F5BFF'],
    timeline: [
      { month: 'Month 1', event: 'Wrote first window function, rebuilt old sales reports in SQL' },
      { month: 'Month 2', event: 'Funnel analysis project — found a 12% checkout leak' },
      { month: 'Month 4', event: 'Power BI command center demoed to a hiring partner' },
      { month: 'Month 5', event: 'Offer from Helixa Bank — Data Analyst' },
    ],
  },
  {
    id: 'ananya-desai',
    name: 'Ananya Desai',
    courseSlug: 'ui-ux-design',
    program: 'UI/UX Design',
    category: 'Design',
    track: 'Career switcher',
    before: { role: 'Graphic Designer', org: 'Print studio', ctc: 3.2 },
    after: { role: 'UI/UX Designer', org: 'Lumio', ctc: 8.0 },
    months: 5,
    quote: 'I learned that design is about decisions, not decoration. My case studies finally told a story recruiters understood.',
    hue: ['#7C5CFF', '#F47230'],
    timeline: [
      { month: 'Month 1', event: 'First 6 user interviews — terrifying, then addictive' },
      { month: 'Month 2', event: 'Redesigned a KYC flow; usability score up 31%' },
      { month: 'Month 4', event: 'Portfolio review with Sana — 3 case studies polished' },
      { month: 'Month 5', event: 'Offer from Lumio — UI/UX Designer' },
    ],
  },
  {
    id: 'aditya-nair',
    name: 'Aditya Nair',
    courseSlug: 'data-science-ai',
    program: 'Data Science with AI',
    category: 'Data & AI',
    track: 'Upskiller',
    before: { role: 'Data Analyst', org: 'Kite Commerce', ctc: 7.0 },
    after: { role: 'Data Scientist', org: 'Quanta Labs', ctc: 16.0 },
    months: 8,
    quote: 'Going from dashboards to deployed models felt impossible. The labs made it a habit, one notebook at a time.',
    hue: ['#00A888', '#2F5BFF'],
    timeline: [
      { month: 'Month 2', event: 'A/B test teardown — first statistically sound recommendation at work' },
      { month: 'Month 4', event: 'Churn model with SHAP explanations adopted by his team' },
      { month: 'Month 6', event: 'Built a RAG support copilot; demoed at a meetup' },
      { month: 'Month 8', event: 'Offer from Quanta Labs — Data Scientist' },
    ],
  },
  {
    id: 'sneha-reddy',
    name: 'Sneha Reddy',
    courseSlug: 'python-dsa-bootcamp',
    program: 'Python & DSA Bootcamp',
    category: 'Programming',
    track: 'Fresher',
    before: { role: 'Final-year B.Tech', org: 'Tier-3 college', ctc: 0 },
    after: { role: 'Software Engineer', org: 'Kitebridge', ctc: 12.0 },
    months: 4,
    quote: 'Patterns over memorising. By the third mock interview I stopped panicking and started thinking out loud.',
    hue: ['#F2A600', '#F47230'],
    timeline: [
      { month: 'Month 1', event: 'Solved first 50 problems; learned to analyse Big-O properly' },
      { month: 'Month 2', event: 'Trees and graphs clicked during a live clinic' },
      { month: 'Month 3', event: '6 timed mock interviews with panel feedback' },
      { month: 'Month 4', event: 'Campus-plus offer from Kitebridge — SDE I' },
    ],
  },
  {
    id: 'farhan-ali',
    name: 'Farhan Ali',
    courseSlug: 'java-spring-boot',
    program: 'Java & Spring Boot',
    category: 'Programming',
    track: 'Upskiller',
    before: { role: 'Support Engineer', org: 'IT services firm', ctc: 4.8 },
    after: { role: 'Backend Engineer', org: 'Polaris Pay', ctc: 11.5 },
    months: 6,
    quote: 'Building a payments ledger with Vikram changed how I think about correctness. It came up in every interview.',
    hue: ['#E5484D', '#7C5CFF'],
    timeline: [
      { month: 'Month 1', event: 'Modern Java refresher — records and streams everywhere' },
      { month: 'Month 3', event: 'Payments ledger with idempotent transfers' },
      { month: 'Month 5', event: 'Kafka order pipeline handling 2k events/sec' },
      { month: 'Month 6', event: 'Offer from Polaris Pay — Backend Engineer' },
    ],
  },
  {
    id: 'meghna-joshi',
    name: 'Meghna Joshi',
    courseSlug: 'devops-cloud-engineering',
    program: 'DevOps & Cloud Engineering',
    category: 'Cloud & DevOps',
    track: 'Career switcher',
    before: { role: 'Network Technician', org: 'ISP', ctc: 3.9 },
    after: { role: 'Cloud Engineer', org: 'Zephyr Cloud', ctc: 10.2 },
    months: 6,
    quote: 'The incident simulations were scarily real. In my final interview I walked them through one — they hired me that week.',
    hue: ['#2F5BFF', '#00B894'],
    timeline: [
      { month: 'Month 1', event: 'Linux and shell scripting — automated her old job’s reports' },
      { month: 'Month 3', event: 'Blue/green deploys on Kubernetes' },
      { month: 'Month 5', event: 'Terraform landing zone reviewed by Imran' },
      { month: 'Month 6', event: 'Offer from Zephyr Cloud — Cloud Engineer' },
    ],
  },
  {
    id: 'rahul-gupta',
    name: 'Rahul Gupta',
    courseSlug: 'generative-ai-engineering',
    program: 'Generative AI Engineering',
    category: 'Data & AI',
    track: 'Upskiller',
    before: { role: 'Backend Developer', org: 'SaaS startup', ctc: 14.0 },
    after: { role: 'AI Engineer', org: 'Orbital Systems', ctc: 24.0 },
    months: 4,
    quote: 'Everyone can call an API. Learning to evaluate LLM features rigorously is what set me apart.',
    hue: ['#7C5CFF', '#00B894'],
    timeline: [
      { month: 'Month 1', event: 'Structured outputs and eval harness for a side project' },
      { month: 'Month 2', event: 'Contract Q&A with citations — 92% answer accuracy' },
      { month: 'Month 3', event: 'Agent that writes and verifies SQL' },
      { month: 'Month 4', event: 'Offer from Orbital Systems — AI Engineer' },
    ],
  },
  {
    id: 'pooja-menon',
    name: 'Pooja Menon',
    courseSlug: 'data-analytics',
    program: 'Data Analytics',
    category: 'Data & AI',
    track: 'Fresher',
    before: { role: 'B.Com graduate', org: 'Fresher', ctc: 0 },
    after: { role: 'Business Analyst', org: 'Kite Commerce', ctc: 6.5 },
    months: 5,
    quote: 'I didn’t think a commerce graduate could become an analyst. Now I run the weekly business review.',
    hue: ['#00B894', '#2F5BFF'],
    timeline: [
      { month: 'Month 1', event: 'Excel to SQL — first join, first “aha”' },
      { month: 'Month 3', event: 'HR attrition analysis presented to a mentor panel' },
      { month: 'Month 4', event: '3 mock case interviews' },
      { month: 'Month 5', event: 'Offer from Kite Commerce — Business Analyst' },
    ],
  },
]

/* ───────── Hiring partners (fictional placeholders — swap for real logos) ───────── */
export const partners = [
  { name: 'Northwind', mark: 'wave' },
  { name: 'Quanta Labs', mark: 'hex' },
  { name: 'Lumio', mark: 'sun' },
  { name: 'Kitebridge', mark: 'kite' },
  { name: 'Helixa Bank', mark: 'helix' },
  { name: 'Polaris Pay', mark: 'star' },
  { name: 'Orbital', mark: 'orbit' },
  { name: 'Zephyr Cloud', mark: 'cloud' },
  { name: 'Monolith', mark: 'block' },
  { name: 'Cobalt Health', mark: 'plus' },
  { name: 'Kite Commerce', mark: 'bag' },
  { name: 'Fernwood', mark: 'leaf' },
] as const

export type PartnerMark = (typeof partners)[number]['mark']
