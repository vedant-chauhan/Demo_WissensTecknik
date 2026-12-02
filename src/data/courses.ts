import { hashString } from '@/lib/utils'
import { nextCohortDate } from '@/lib/dates'

export type Category = 'Programming' | 'Data & AI' | 'Design' | 'Cloud & DevOps'
export type Level = 'Beginner' | 'Intermediate' | 'Advanced'
export type LessonType = 'video' | 'live' | 'lab' | 'quiz' | 'project'
export type CoverPattern = 'code' | 'data' | 'design' | 'cloud' | 'ai' | 'algo'

export interface Lesson {
  id: string
  title: string
  type: LessonType
  minutes: number
}

export interface Module {
  id: string
  title: string
  weeks: string
  summary: string
  lessons: Lesson[]
}

export interface Course {
  slug: string
  title: string
  short: string
  tagline: string
  category: Category
  level: Level
  months: number
  hoursPerWeek: number
  mode: string
  price: number
  emiMonths: number
  rating: number
  reviews: number
  learners: number
  placementRate: number
  avgHike: number
  seatsLeft: number
  seatsTotal: number
  cohortOffsets: number[]
  mentorId: string
  popularity: number
  pattern: CoverPattern
  hue: [string, string]
  tools: string[]
  outcomes: string[]
  roles: string[]
  projects: { title: string; desc: string; stack: string[] }[]
  modules: Module[]
  featured?: boolean
  bestseller?: boolean
}

const durationFor = (title: string, type: LessonType) => {
  const base = { video: 14, live: 90, lab: 45, quiz: 15, project: 120 }[type]
  const jitter = hashString(title) % (type === 'video' ? 14 : 20)
  return base + jitter
}

function lessonType(raw: string): [LessonType, string] {
  const map: Record<string, LessonType> = { 'Live:': 'live', 'Lab:': 'lab', 'Quiz:': 'quiz', 'Project:': 'project' }
  for (const [prefix, type] of Object.entries(map)) {
    if (raw.startsWith(prefix)) return [type, raw.slice(prefix.length).trim()]
  }
  return ['video', raw]
}

function buildModules(slug: string, raw: [string, string, string, string[]][]): Module[] {
  return raw.map(([title, weeks, summary, lessons], i) => ({
    id: `${slug}-m${i + 1}`,
    title,
    weeks,
    summary,
    lessons: lessons.map((l, j) => {
      const [type, t] = lessonType(l)
      return { id: `${slug}-m${i + 1}-l${j + 1}`, title: t, type, minutes: durationFor(t, type) }
    }),
  }))
}

export const courses: Course[] = [
  {
    slug: 'full-stack-web-development',
    title: 'Full Stack Web Development',
    short: 'Full Stack',
    tagline: 'Ship production web apps with React, Node.js and PostgreSQL — reviewed by engineers who do it daily.',
    category: 'Programming',
    level: 'Beginner',
    months: 6,
    hoursPerWeek: 10,
    mode: 'Live · Weekday evenings',
    price: 89999,
    emiMonths: 12,
    rating: 4.8,
    reviews: 1240,
    learners: 3240,
    placementRate: 94,
    avgHike: 82,
    seatsLeft: 18,
    seatsTotal: 60,
    cohortOffsets: [33, 61, 89],
    mentorId: 'arjun-malhotra',
    popularity: 100,
    pattern: 'code',
    hue: ['#2F5BFF', '#7C5CFF'],
    featured: true,
    bestseller: true,
    tools: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Git', 'Docker', 'Vercel'],
    roles: ['Full Stack Developer', 'Frontend Engineer', 'Backend Developer'],
    outcomes: [
      'Build responsive, accessible interfaces with modern CSS and React',
      'Design REST APIs with Node.js, Express and PostgreSQL',
      'Model data, write migrations and secure auth flows',
      'Test, containerise and deploy apps to the cloud',
      'Collaborate through Git, pull requests and code review',
      'Present a portfolio of 3 production-grade projects',
    ],
    projects: [
      { title: 'Realtime Kanban', desc: 'Multi-user task board with live cursors, drag-and-drop and optimistic updates.', stack: ['React', 'WebSockets', 'PostgreSQL'] },
      { title: 'Storefront & Payments', desc: 'Headless e-commerce store with cart, checkout and an admin inventory panel.', stack: ['Next.js', 'Stripe test mode', 'Prisma'] },
      { title: 'Developer Portfolio CMS', desc: 'Markdown-driven blog and portfolio with auth, drafts and analytics.', stack: ['Node.js', 'Express', 'Docker'] },
    ],
    modules: [],
  },
  {
    slug: 'data-science-ai',
    title: 'Data Science with AI',
    short: 'Data Science',
    tagline: 'From statistics to deployed models — learn the full data science workflow with modern AI tooling.',
    category: 'Data & AI',
    level: 'Intermediate',
    months: 7,
    hoursPerWeek: 12,
    mode: 'Live · Weekends',
    price: 109999,
    emiMonths: 12,
    rating: 4.9,
    reviews: 980,
    learners: 2650,
    placementRate: 91,
    avgHike: 76,
    seatsLeft: 9,
    seatsTotal: 50,
    cohortOffsets: [26, 54, 96],
    mentorId: 'meera-iyer',
    popularity: 96,
    pattern: 'data',
    hue: ['#00A888', '#2F5BFF'],
    featured: true,
    bestseller: true,
    tools: ['Python', 'NumPy', 'Pandas', 'scikit-learn', 'PyTorch', 'SQL', 'Jupyter', 'MLflow', 'FastAPI', 'Hugging Face'],
    roles: ['Data Scientist', 'ML Engineer', 'AI Analyst'],
    outcomes: [
      'Clean, explore and visualise messy real-world datasets',
      'Apply statistics and experiment design with confidence',
      'Train, tune and evaluate classical ML models',
      'Build deep learning models with PyTorch',
      'Use LLMs and embeddings for practical AI features',
      'Deploy and monitor models behind an API',
    ],
    projects: [
      { title: 'Churn Prediction Engine', desc: 'End-to-end churn model with feature store, explainability and a retention dashboard.', stack: ['scikit-learn', 'SHAP', 'Streamlit'] },
      { title: 'Retail Demand Forecaster', desc: 'Time-series forecasting for 500 SKUs with backtesting and drift alerts.', stack: ['Prophet', 'LightGBM', 'MLflow'] },
      { title: 'Support Copilot (RAG)', desc: 'Retrieval-augmented assistant over product docs with evaluation harness.', stack: ['Embeddings', 'FastAPI', 'Vector DB'] },
    ],
    modules: [],
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX Design',
    short: 'UI/UX',
    tagline: 'Research, design and prototype products people love — and defend every decision in a portfolio review.',
    category: 'Design',
    level: 'Beginner',
    months: 4,
    hoursPerWeek: 9,
    mode: 'Live · Weekday evenings',
    price: 64999,
    emiMonths: 9,
    rating: 4.8,
    reviews: 720,
    learners: 1890,
    placementRate: 89,
    avgHike: 68,
    seatsLeft: 14,
    seatsTotal: 40,
    cohortOffsets: [19, 47, 75],
    mentorId: 'sana-qureshi',
    popularity: 90,
    pattern: 'design',
    hue: ['#7C5CFF', '#F47230'],
    featured: true,
    tools: ['Figma', 'FigJam', 'Maze', 'Framer', 'Notion', 'Miro'],
    roles: ['UI/UX Designer', 'Product Designer', 'UX Researcher'],
    outcomes: [
      'Plan and run user interviews and usability tests',
      'Turn research into journeys, flows and information architecture',
      'Design accessible interfaces with a reusable component library',
      'Prototype interactions and micro-animations in Figma',
      'Collaborate with engineers through clean hand-off',
      'Present 3 case studies with a clear narrative',
    ],
    projects: [
      { title: 'Fintech Onboarding Redesign', desc: 'Cut drop-off in a KYC flow using research, testing and iteration.', stack: ['Research', 'Figma', 'Maze'] },
      { title: 'Design System Starter', desc: 'Tokens, components and documentation for a SaaS product.', stack: ['Figma variables', 'Auto layout'] },
      { title: 'Health App Case Study', desc: 'Concept to high-fidelity prototype for medication tracking.', stack: ['Prototyping', 'Framer'] },
    ],
    modules: [],
  },
  {
    slug: 'python-dsa-bootcamp',
    title: 'Python & DSA Bootcamp',
    short: 'Python & DSA',
    tagline: 'Master problem solving in Python and crack product-company coding rounds with confidence.',
    category: 'Programming',
    level: 'Beginner',
    months: 4,
    hoursPerWeek: 8,
    mode: 'Live · Weekday mornings',
    price: 49999,
    emiMonths: 6,
    rating: 4.7,
    reviews: 1530,
    learners: 4120,
    placementRate: 88,
    avgHike: 64,
    seatsLeft: 22,
    seatsTotal: 80,
    cohortOffsets: [12, 40, 68],
    mentorId: 'rohan-verma',
    popularity: 93,
    pattern: 'algo',
    hue: ['#F2A600', '#F47230'],
    featured: true,
    tools: ['Python', 'VS Code', 'LeetCode', 'Git', 'pytest'],
    roles: ['Software Engineer', 'SDE I', 'Backend Developer'],
    outcomes: [
      'Write clean, idiomatic and tested Python',
      'Analyse time and space complexity with Big-O',
      'Solve array, string, hashing and two-pointer patterns',
      'Implement trees, graphs, heaps and tries from scratch',
      'Recognise dynamic programming patterns',
      'Clear timed mock interviews with structured thinking',
    ],
    projects: [
      { title: 'CLI Expense Tracker', desc: 'Typed, tested Python CLI with persistence and reports.', stack: ['Python', 'pytest', 'SQLite'] },
      { title: 'Route Planner', desc: 'Shortest-path visualiser for a city metro network.', stack: ['Graphs', 'Dijkstra', 'A*'] },
      { title: 'Interview Prep Tracker', desc: '150 curated problems with spaced repetition scheduling.', stack: ['Heaps', 'Python'] },
    ],
    modules: [],
  },
  {
    slug: 'data-analytics',
    title: 'Data Analytics',
    short: 'Analytics',
    tagline: 'Turn raw data into decisions with SQL, Excel, Power BI and the storytelling that gets you heard.',
    category: 'Data & AI',
    level: 'Beginner',
    months: 4,
    hoursPerWeek: 8,
    mode: 'Live · Weekends',
    price: 54999,
    emiMonths: 9,
    rating: 4.8,
    reviews: 860,
    learners: 2380,
    placementRate: 92,
    avgHike: 71,
    seatsLeft: 11,
    seatsTotal: 60,
    cohortOffsets: [16, 44, 72],
    mentorId: 'neha-kulkarni',
    popularity: 88,
    pattern: 'data',
    hue: ['#00B894', '#2F5BFF'],
    featured: true,
    tools: ['Excel', 'SQL', 'Power BI', 'Python', 'Pandas', 'Tableau', 'BigQuery'],
    roles: ['Data Analyst', 'Business Analyst', 'BI Developer'],
    outcomes: [
      'Write analytical SQL with joins, CTEs and window functions',
      'Model data and build interactive Power BI dashboards',
      'Clean and analyse data in Excel and Python',
      'Define KPIs and run cohort and funnel analysis',
      'Communicate insights with clear data storytelling',
      'Present a business case study to a hiring panel',
    ],
    projects: [
      { title: 'Sales Command Center', desc: 'Executive Power BI dashboard with drill-through and RLS.', stack: ['Power BI', 'DAX'] },
      { title: 'Marketplace Funnel Study', desc: 'Funnel and cohort analysis to diagnose falling conversion.', stack: ['SQL', 'BigQuery'] },
      { title: 'HR Attrition Insights', desc: 'Exploratory analysis with recommendations for leadership.', stack: ['Python', 'Pandas'] },
    ],
    modules: [],
  },
  {
    slug: 'java-spring-boot',
    title: 'Java & Spring Boot',
    short: 'Java Backend',
    tagline: 'Build scalable, secure backend services the way enterprise and fintech teams do.',
    category: 'Programming',
    level: 'Intermediate',
    months: 5,
    hoursPerWeek: 10,
    mode: 'Live · Weekday evenings',
    price: 74999,
    emiMonths: 12,
    rating: 4.7,
    reviews: 640,
    learners: 1720,
    placementRate: 90,
    avgHike: 74,
    seatsLeft: 16,
    seatsTotal: 50,
    cohortOffsets: [23, 51, 79],
    mentorId: 'vikram-rao',
    popularity: 84,
    pattern: 'code',
    hue: ['#E5484D', '#7C5CFF'],
    featured: true,
    tools: ['Java 21', 'Spring Boot', 'Spring Security', 'JPA', 'PostgreSQL', 'Kafka', 'Docker', 'JUnit'],
    roles: ['Java Developer', 'Backend Engineer', 'API Engineer'],
    outcomes: [
      'Write modern Java with records, streams and virtual threads',
      'Design layered Spring Boot services with clean architecture',
      'Persist data with JPA and tune queries',
      'Secure APIs with Spring Security and JWT',
      'Build event-driven systems with Kafka',
      'Test, containerise and observe services in production',
    ],
    projects: [
      { title: 'Payments Ledger API', desc: 'Double-entry ledger with idempotent transfers and audit trail.', stack: ['Spring Boot', 'PostgreSQL'] },
      { title: 'Order Events Pipeline', desc: 'Event-driven order service with retries and dead-letter queues.', stack: ['Kafka', 'Docker'] },
      { title: 'Auth Gateway', desc: 'OAuth2 / JWT gateway with rate limiting and role-based access.', stack: ['Spring Security', 'Redis'] },
    ],
    modules: [],
  },
  {
    slug: 'generative-ai-engineering',
    title: 'Generative AI Engineering',
    short: 'GenAI',
    tagline: 'Design, evaluate and ship LLM-powered features — retrieval, agents and guardrails included.',
    category: 'Data & AI',
    level: 'Advanced',
    months: 3,
    hoursPerWeek: 10,
    mode: 'Live · Weekends',
    price: 79999,
    emiMonths: 6,
    rating: 4.9,
    reviews: 310,
    learners: 860,
    placementRate: 87,
    avgHike: 58,
    seatsLeft: 6,
    seatsTotal: 40,
    cohortOffsets: [9, 37, 65],
    mentorId: 'karthik-subramanian',
    popularity: 92,
    pattern: 'ai',
    hue: ['#7C5CFF', '#00B894'],
    bestseller: true,
    tools: ['Python', 'LLM APIs', 'Embeddings', 'Vector DBs', 'LangGraph', 'FastAPI', 'Evals'],
    roles: ['AI Engineer', 'LLM Application Developer', 'ML Engineer'],
    outcomes: [
      'Prompt, structure and evaluate LLM outputs reliably',
      'Build retrieval-augmented generation over private data',
      'Design tool-using agents with clear guardrails',
      'Measure quality with automated evals and human review',
      'Optimise latency and cost in production',
      'Ship a deployed GenAI product with monitoring',
    ],
    projects: [
      { title: 'Contract Q&A Assistant', desc: 'RAG over legal PDFs with citations and an eval suite.', stack: ['Embeddings', 'FastAPI'] },
      { title: 'Analytics Agent', desc: 'Agent that writes and verifies SQL against a warehouse.', stack: ['Tool use', 'SQL'] },
      { title: 'Content Guardrails', desc: 'Moderation and PII redaction layer with dashboards.', stack: ['Classifiers', 'Evals'] },
    ],
    modules: [],
  },
  {
    slug: 'devops-cloud-engineering',
    title: 'DevOps & Cloud Engineering',
    short: 'DevOps',
    tagline: 'Automate, deploy and run reliable systems on the cloud with CI/CD, containers and IaC.',
    category: 'Cloud & DevOps',
    level: 'Intermediate',
    months: 5,
    hoursPerWeek: 10,
    mode: 'Live · Weekday evenings',
    price: 84999,
    emiMonths: 12,
    rating: 4.7,
    reviews: 410,
    learners: 1140,
    placementRate: 89,
    avgHike: 72,
    seatsLeft: 20,
    seatsTotal: 50,
    cohortOffsets: [30, 58, 86],
    mentorId: 'imran-sheikh',
    popularity: 80,
    pattern: 'cloud',
    hue: ['#2F5BFF', '#00B894'],
    tools: ['Linux', 'Git', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions', 'AWS', 'Prometheus', 'Grafana'],
    roles: ['DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer'],
    outcomes: [
      'Administer Linux and script repeatable tasks',
      'Containerise apps and orchestrate them on Kubernetes',
      'Provision infrastructure as code with Terraform',
      'Build CI/CD pipelines with quality gates',
      'Monitor, alert and run incident retrospectives',
      'Design for cost, security and reliability on AWS',
    ],
    projects: [
      { title: 'Zero-Downtime Platform', desc: 'Blue/green deploys on Kubernetes with automated rollback.', stack: ['Kubernetes', 'Helm'] },
      { title: 'IaC Landing Zone', desc: 'Multi-account AWS setup with Terraform modules and policies.', stack: ['Terraform', 'AWS'] },
      { title: 'Observability Stack', desc: 'Metrics, logs and SLO alerting for a microservice app.', stack: ['Prometheus', 'Grafana'] },
    ],
    modules: [],
  },
  {
    slug: 'advanced-react-frontend',
    title: 'Advanced React & Frontend Engineering',
    short: 'Advanced React',
    tagline: 'Performance, architecture and design systems for engineers ready for senior frontend roles.',
    category: 'Programming',
    level: 'Advanced',
    months: 3,
    hoursPerWeek: 8,
    mode: 'Live · Weekends',
    price: 59999,
    emiMonths: 6,
    rating: 4.8,
    reviews: 280,
    learners: 740,
    placementRate: 86,
    avgHike: 48,
    seatsLeft: 12,
    seatsTotal: 35,
    cohortOffsets: [21, 49, 77],
    mentorId: 'tanya-bhatia',
    popularity: 76,
    pattern: 'code',
    hue: ['#00B894', '#7C5CFF'],
    tools: ['React', 'TypeScript', 'Next.js', 'Vitest', 'Playwright', 'Storybook', 'Framer Motion'],
    roles: ['Senior Frontend Engineer', 'UI Engineer', 'Design Systems Engineer'],
    outcomes: [
      'Architect large React codebases with clear boundaries',
      'Profile and fix rendering and bundle performance',
      'Build an accessible, themeable design system',
      'Master server components, data fetching and caching',
      'Test UI with unit, integration and E2E suites',
      'Craft purposeful motion and micro-interactions',
    ],
    projects: [
      { title: 'Design System Library', desc: 'Documented, tested component library with tokens and theming.', stack: ['Storybook', 'TypeScript'] },
      { title: 'Analytics Dashboard', desc: 'Virtualised, real-time dashboard rendering 100k rows smoothly.', stack: ['React', 'Web Workers'] },
      { title: 'Performance Audit', desc: 'Measured Core Web Vitals overhaul of a legacy app.', stack: ['Lighthouse', 'Next.js'] },
    ],
    modules: [],
  },
  {
    slug: 'product-design-systems',
    title: 'Product Design: Systems & Prototyping',
    short: 'Product Design',
    tagline: 'Level up from screens to systems — advanced prototyping, design ops and stakeholder craft.',
    category: 'Design',
    level: 'Advanced',
    months: 3,
    hoursPerWeek: 7,
    mode: 'Live · Weekends',
    price: 54999,
    emiMonths: 6,
    rating: 4.8,
    reviews: 190,
    learners: 520,
    placementRate: 84,
    avgHike: 44,
    seatsLeft: 8,
    seatsTotal: 30,
    cohortOffsets: [28, 56, 84],
    mentorId: 'sana-qureshi',
    popularity: 70,
    pattern: 'design',
    hue: ['#F47230', '#E5484D'],
    tools: ['Figma', 'Framer', 'Rive', 'Tokens Studio', 'Notion'],
    roles: ['Senior Product Designer', 'Design Systems Designer', 'Interaction Designer'],
    outcomes: [
      'Scale a design system with tokens and governance',
      'Prototype advanced interactions and motion',
      'Run design critiques and stakeholder workshops',
      'Measure design impact with product metrics',
      'Partner with engineering on implementation quality',
      'Craft a senior-level portfolio narrative',
    ],
    projects: [
      { title: 'Multi-brand Token System', desc: 'One system, three brands, light and dark themes.', stack: ['Figma variables', 'Tokens'] },
      { title: 'Motion Language', desc: 'Interaction principles and a library of production-ready transitions.', stack: ['Framer', 'Rive'] },
      { title: 'Design Impact Review', desc: 'Before/after metric story for a shipped feature.', stack: ['Analytics', 'Storytelling'] },
    ],
    modules: [],
  },
  {
    slug: 'machine-learning-mlops',
    title: 'Machine Learning & MLOps',
    short: 'MLOps',
    tagline: 'Take models from notebook to production with pipelines, monitoring and responsible AI practices.',
    category: 'Data & AI',
    level: 'Advanced',
    months: 6,
    hoursPerWeek: 12,
    mode: 'Live · Weekends',
    price: 119999,
    emiMonths: 12,
    rating: 4.8,
    reviews: 240,
    learners: 610,
    placementRate: 88,
    avgHike: 66,
    seatsLeft: 10,
    seatsTotal: 35,
    cohortOffsets: [40, 68, 96],
    mentorId: 'karthik-subramanian',
    popularity: 74,
    pattern: 'ai',
    hue: ['#2F5BFF', '#E5484D'],
    tools: ['Python', 'PyTorch', 'MLflow', 'Airflow', 'Docker', 'Kubernetes', 'Feast', 'Evidently'],
    roles: ['ML Engineer', 'MLOps Engineer', 'Applied Scientist'],
    outcomes: [
      'Design reproducible training pipelines',
      'Version data, features and models',
      'Serve models with low-latency APIs at scale',
      'Monitor drift and trigger retraining automatically',
      'Apply fairness and explainability checks',
      'Own an ML system end to end',
    ],
    projects: [
      { title: 'Fraud Scoring Service', desc: 'Real-time model serving with feature store and shadow deploys.', stack: ['Feast', 'FastAPI'] },
      { title: 'Retraining Pipeline', desc: 'Scheduled, tested pipeline with model registry promotion.', stack: ['Airflow', 'MLflow'] },
      { title: 'Drift Monitor', desc: 'Data and concept drift dashboards with alerts.', stack: ['Evidently', 'Grafana'] },
    ],
    modules: [],
  },
  {
    slug: 'cloud-security-fundamentals',
    title: 'Cloud Security Fundamentals',
    short: 'Cloud Security',
    tagline: 'Secure cloud workloads, identities and pipelines — a practical path into security engineering.',
    category: 'Cloud & DevOps',
    level: 'Beginner',
    months: 3,
    hoursPerWeek: 7,
    mode: 'Live · Weekday evenings',
    price: 44999,
    emiMonths: 6,
    rating: 4.6,
    reviews: 170,
    learners: 480,
    placementRate: 83,
    avgHike: 52,
    seatsLeft: 24,
    seatsTotal: 45,
    cohortOffsets: [14, 42, 70],
    mentorId: 'imran-sheikh',
    popularity: 66,
    pattern: 'cloud',
    hue: ['#00A888', '#7C5CFF'],
    tools: ['AWS IAM', 'Linux', 'Terraform', 'Wireshark', 'OWASP ZAP', 'Snyk'],
    roles: ['Cloud Security Analyst', 'Security Engineer', 'SOC Analyst'],
    outcomes: [
      'Understand shared responsibility and threat models',
      'Design least-privilege identity and access',
      'Harden networks, storage and compute',
      'Secure CI/CD and the software supply chain',
      'Detect and respond to common cloud incidents',
      'Map controls to compliance frameworks',
    ],
    projects: [
      { title: 'IAM Hardening Audit', desc: 'Find and fix privilege escalation paths in a sample account.', stack: ['AWS IAM', 'Policies'] },
      { title: 'Secure Pipeline', desc: 'Add SAST, secrets scanning and signing to a CI pipeline.', stack: ['Snyk', 'GitHub Actions'] },
      { title: 'Incident Tabletop', desc: 'Run and document a simulated credential-leak response.', stack: ['Runbooks', 'Forensics'] },
    ],
    modules: [],
  },
]

/* ───────── Curricula ───────── */
const curricula: Record<string, [string, string, string, string[]][]> = {
  'full-stack-web-development': [
    ['Web Foundations', 'Weeks 1–3', 'Semantic HTML, modern CSS layout and responsive design.', ['How the web works', 'Semantic HTML & accessibility', 'CSS layout: Flexbox & Grid', 'Responsive design systems', 'Lab: Build a landing page', 'Quiz: Web foundations']],
    ['JavaScript Deep Dive', 'Weeks 4–6', 'Language fundamentals, async patterns and the DOM.', ['Values, scope & closures', 'Arrays, objects & immutability', 'Async JavaScript & promises', 'Live: Debugging clinic', 'Lab: Interactive quiz app', 'Quiz: JavaScript core']],
    ['React & Modern UI', 'Weeks 7–10', 'Components, state, effects and data fetching.', ['Thinking in components', 'State & the useState hook', 'Effects and data fetching', 'Forms, validation & UX', 'Live: Component architecture review', 'Lab: Build a movie explorer', 'Quiz: React fundamentals']],
    ['Backend with Node.js', 'Weeks 11–14', 'REST APIs, auth and server architecture.', ['Node.js runtime & modules', 'Express routing & middleware', 'Authentication with JWT', 'Live: API design workshop', 'Lab: Notes API with auth']],
    ['Databases & Data Modelling', 'Weeks 15–17', 'Relational modelling, SQL and ORMs.', ['Relational modelling', 'SQL queries & joins', 'Prisma ORM & migrations', 'Lab: Model an e-commerce schema']],
    ['Testing, DevOps & Deployment', 'Weeks 18–21', 'Quality, containers and cloud deploys.', ['Unit & integration testing', 'Docker for developers', 'CI/CD with GitHub Actions', 'Live: Production readiness review']],
    ['Capstone & Career Sprint', 'Weeks 22–26', 'Ship your capstone and prepare for interviews.', ['Project: Realtime Kanban capstone', 'Resume & portfolio review', 'Live: Mock technical interview', 'Live: Demo day']],
  ],
  'data-science-ai': [
    ['Python for Data', 'Weeks 1–3', 'Python, NumPy and Pandas essentials.', ['Python refresher', 'NumPy arrays & vectorisation', 'Pandas dataframes', 'Lab: Clean a messy dataset', 'Quiz: Data wrangling']],
    ['Statistics & Experimentation', 'Weeks 4–6', 'Distributions, inference and A/B testing.', ['Descriptive statistics', 'Probability & distributions', 'Hypothesis testing', 'Live: A/B test teardown', 'Lab: Experiment analysis']],
    ['Machine Learning', 'Weeks 7–12', 'Supervised and unsupervised learning in practice.', ['Regression models', 'Classification & metrics', 'Trees, forests & boosting', 'Clustering & dimensionality reduction', 'Live: Feature engineering clinic', 'Lab: Churn prediction']],
    ['Deep Learning', 'Weeks 13–18', 'Neural networks with PyTorch.', ['Neural network fundamentals', 'Training loops in PyTorch', 'CNNs for vision', 'Transformers explained', 'Lab: Image classifier']],
    ['Applied AI & LLMs', 'Weeks 19–24', 'Embeddings, retrieval and evaluation.', ['Embeddings & vector search', 'Retrieval-augmented generation', 'Evaluating AI systems', 'Lab: Support copilot']],
    ['Deployment & Capstone', 'Weeks 25–30', 'Serve, monitor and present your work.', ['Serving models with FastAPI', 'Monitoring & drift', 'Project: Capstone build', 'Live: Demo day']],
  ],
  'ui-ux-design': [
    ['Design Thinking', 'Weeks 1–2', 'Problem framing and the design process.', ['What UX really is', 'Problem framing', 'Live: Critique 101', 'Quiz: Process basics']],
    ['User Research', 'Weeks 3–5', 'Interviews, synthesis and personas.', ['Planning research', 'Running interviews', 'Affinity mapping', 'Lab: Research sprint']],
    ['Information Architecture', 'Weeks 6–7', 'Flows, sitemaps and wireframes.', ['User flows & journeys', 'Sitemaps & card sorting', 'Wireframing', 'Lab: Wireframe an app']],
    ['Visual & Interface Design', 'Weeks 8–11', 'Type, colour, layout and components.', ['Typography & hierarchy', 'Colour & accessibility', 'Grids & spacing', 'Components & auto layout', 'Live: Visual design review']],
    ['Prototyping & Testing', 'Weeks 12–14', 'Interaction design and usability testing.', ['Interactive prototyping', 'Micro-interactions', 'Usability testing', 'Lab: Test and iterate']],
    ['Portfolio & Career', 'Weeks 15–17', 'Case studies and interview prep.', ['Project: Case study build', 'Portfolio storytelling', 'Live: Portfolio review']],
  ],
  'python-dsa-bootcamp': [
    ['Python Essentials', 'Weeks 1–2', 'Syntax, data types and idiomatic Python.', ['Variables, types & control flow', 'Functions & modules', 'Pythonic collections', 'Quiz: Python basics']],
    ['Complexity & Arrays', 'Weeks 3–4', 'Big-O, arrays, strings and hashing.', ['Big-O analysis', 'Arrays & strings', 'Hash maps & sets', 'Lab: Two-pointer patterns']],
    ['Linked Structures', 'Weeks 5–6', 'Linked lists, stacks and queues.', ['Linked lists', 'Stacks & queues', 'Live: Problem-solving clinic', 'Quiz: Linear structures']],
    ['Trees & Graphs', 'Weeks 7–10', 'Traversals, BSTs, heaps and graph search.', ['Binary trees & traversals', 'BSTs & heaps', 'Graph BFS & DFS', 'Shortest paths', 'Lab: Route planner']],
    ['Dynamic Programming', 'Weeks 11–13', 'Memoisation, tabulation and classic patterns.', ['Recursion to memoisation', 'Tabulation patterns', 'Live: DP pattern drill', 'Quiz: Dynamic programming']],
    ['Interview Sprint', 'Weeks 14–16', 'Timed mocks and final assessment.', ['Live: Mock interview round', 'Project: Interview prep tracker', 'Quiz: Final assessment']],
  ],
  'data-analytics': [
    ['Analytics Foundations', 'Weeks 1–2', 'Metrics, KPIs and the analyst mindset.', ['The analyst mindset', 'Metrics & KPIs', 'Excel essentials', 'Quiz: Foundations']],
    ['SQL for Analysis', 'Weeks 3–6', 'Queries, joins, CTEs and window functions.', ['SELECT & filtering', 'Joins & aggregations', 'CTEs & subqueries', 'Window functions', 'Lab: Funnel analysis in SQL']],
    ['Python for Analysts', 'Weeks 7–9', 'Pandas, visualisation and EDA.', ['Pandas for analysts', 'Visualisation basics', 'Exploratory data analysis', 'Lab: HR attrition EDA']],
    ['Power BI & Dashboards', 'Weeks 10–13', 'Data models, DAX and dashboard design.', ['Data modelling', 'DAX fundamentals', 'Dashboard design', 'Live: Dashboard critique', 'Lab: Sales command center']],
    ['Storytelling & Capstone', 'Weeks 14–17', 'Insight narratives and case presentations.', ['Data storytelling', 'Project: Business case study', 'Live: Stakeholder presentation']],
  ],
  'java-spring-boot': [
    ['Modern Java', 'Weeks 1–3', 'OOP, collections and modern language features.', ['OOP & interfaces', 'Collections & generics', 'Streams & lambdas', 'Records & virtual threads', 'Quiz: Java core']],
    ['Spring Boot Essentials', 'Weeks 4–7', 'Dependency injection, REST and validation.', ['Spring & dependency injection', 'Building REST controllers', 'Validation & error handling', 'Lab: Library API']],
    ['Data & Persistence', 'Weeks 8–10', 'JPA, transactions and performance.', ['JPA & entities', 'Transactions', 'Query tuning', 'Lab: Payments ledger']],
    ['Security & Messaging', 'Weeks 11–15', 'Spring Security, JWT and Kafka.', ['Spring Security & JWT', 'Kafka fundamentals', 'Event-driven design', 'Live: Architecture review']],
    ['Production & Capstone', 'Weeks 16–21', 'Testing, Docker, observability and capstone.', ['Testing with JUnit', 'Docker & observability', 'Project: Order events pipeline', 'Live: Demo day']],
  ],
  'generative-ai-engineering': [
    ['LLM Fundamentals', 'Weeks 1–2', 'Tokens, prompting and structured output.', ['How LLMs work', 'Prompt design patterns', 'Structured outputs', 'Quiz: LLM basics']],
    ['Retrieval Systems', 'Weeks 3–5', 'Embeddings, chunking and hybrid search.', ['Embeddings & similarity', 'Chunking strategies', 'Hybrid retrieval', 'Lab: Contract Q&A']],
    ['Agents & Tools', 'Weeks 6–8', 'Tool use, planning and guardrails.', ['Tool calling', 'Agent loops', 'Guardrails & safety', 'Live: Agent design review']],
    ['Evaluation & Production', 'Weeks 9–13', 'Evals, cost, latency and shipping.', ['Automated evals', 'Latency & cost optimisation', 'Project: GenAI capstone', 'Live: Demo day']],
  ],
  'devops-cloud-engineering': [
    ['Linux & Networking', 'Weeks 1–3', 'Shell, processes and networking basics.', ['Linux essentials', 'Shell scripting', 'Networking fundamentals', 'Quiz: Linux']],
    ['Containers', 'Weeks 4–6', 'Docker images, compose and registries.', ['Docker images', 'Compose & multi-service apps', 'Lab: Containerise an app']],
    ['Kubernetes', 'Weeks 7–10', 'Workloads, services and Helm.', ['Pods, deployments & services', 'Config, secrets & storage', 'Helm charts', 'Lab: Blue/green deploy']],
    ['IaC & CI/CD', 'Weeks 11–15', 'Terraform and pipelines with quality gates.', ['Terraform basics', 'Modules & state', 'CI/CD pipelines', 'Live: Pipeline review']],
    ['Reliability & Capstone', 'Weeks 16–21', 'Observability, SLOs and incident response.', ['Metrics & logging', 'SLOs & alerting', 'Project: Platform capstone', 'Live: Incident simulation']],
  ],
  'advanced-react-frontend': [
    ['Architecture at Scale', 'Weeks 1–3', 'Boundaries, state and data flow.', ['Feature-based architecture', 'State management trade-offs', 'Server components & caching', 'Quiz: Architecture']],
    ['Performance', 'Weeks 4–6', 'Profiling, rendering and bundles.', ['Profiling renders', 'Virtualisation', 'Bundle & network performance', 'Lab: Performance audit']],
    ['Design Systems', 'Weeks 7–9', 'Tokens, theming and accessibility.', ['Tokens & theming', 'Accessible primitives', 'Motion with purpose', 'Live: API design review']],
    ['Testing & Capstone', 'Weeks 10–13', 'Test strategy and capstone.', ['Testing strategy', 'E2E with Playwright', 'Project: Design system library']],
  ],
  'product-design-systems': [
    ['Systems Thinking', 'Weeks 1–3', 'Tokens, components and governance.', ['From screens to systems', 'Tokens & variables', 'Governance models', 'Quiz: Systems']],
    ['Advanced Prototyping', 'Weeks 4–7', 'Interaction and motion design.', ['Conditional prototyping', 'Motion principles', 'Lab: Motion language']],
    ['Design Leadership', 'Weeks 8–10', 'Critique, workshops and influence.', ['Running critiques', 'Stakeholder workshops', 'Live: Leadership roundtable']],
    ['Impact & Portfolio', 'Weeks 11–13', 'Measuring impact and senior storytelling.', ['Design metrics', 'Project: Impact review', 'Live: Portfolio review']],
  ],
  'machine-learning-mlops': [
    ['ML Refresher', 'Weeks 1–3', 'Core ML and experiment tracking.', ['Supervised learning recap', 'Experiment tracking', 'Quiz: ML basics']],
    ['Pipelines & Features', 'Weeks 4–8', 'Data versioning and feature stores.', ['Data versioning', 'Feature stores', 'Orchestration with Airflow', 'Lab: Retraining pipeline']],
    ['Serving at Scale', 'Weeks 9–14', 'APIs, batching and Kubernetes.', ['Model serving patterns', 'Batching & caching', 'Deploying on Kubernetes', 'Live: Serving review']],
    ['Monitoring & Responsible AI', 'Weeks 15–20', 'Drift, fairness and explainability.', ['Drift detection', 'Fairness & explainability', 'Lab: Drift monitor']],
    ['Capstone', 'Weeks 21–26', 'Own an ML system end to end.', ['Project: Fraud scoring service', 'Live: Demo day']],
  ],
  'cloud-security-fundamentals': [
    ['Security Foundations', 'Weeks 1–2', 'Threat models and shared responsibility.', ['Threat modelling', 'Shared responsibility', 'Quiz: Foundations']],
    ['Identity & Access', 'Weeks 3–5', 'IAM, least privilege and policies.', ['IAM deep dive', 'Least-privilege policies', 'Lab: IAM hardening']],
    ['Workload Security', 'Weeks 6–9', 'Network, storage and supply chain.', ['Network security', 'Data protection', 'Securing CI/CD', 'Live: Attack path walkthrough']],
    ['Detection & Response', 'Weeks 10–13', 'Logging, detection and incident response.', ['Logging & detection', 'Incident response', 'Project: Incident tabletop']],
  ],
}

for (const c of courses) c.modules = buildModules(c.slug, curricula[c.slug] ?? [])

export const categories: Category[] = ['Programming', 'Data & AI', 'Design', 'Cloud & DevOps']
export const levels: Level[] = ['Beginner', 'Intermediate', 'Advanced']
export const durationBuckets = [
  { id: 'short', label: 'Up to 3 months', test: (m: number) => m <= 3 },
  { id: 'mid', label: '4–5 months', test: (m: number) => m >= 4 && m <= 5 },
  { id: 'long', label: '6+ months', test: (m: number) => m >= 6 },
] as const

export const getCourse = (slug?: string) => courses.find((c) => c.slug === slug)

export const cohortDates = (c: Course) => c.cohortOffsets.map((d) => nextCohortDate(d))

export const totalLessons = (c: Course) => c.modules.reduce((n, m) => n + m.lessons.length, 0)

export const totalHours = (c: Course) => Math.round(c.modules.reduce((n, m) => n + m.lessons.reduce((a, l) => a + l.minutes, 0), 0) / 60)

export const emi = (c: Course) => Math.round(c.price / c.emiMonths / 10) * 10

export const allLessons = (c: Course) => c.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })))

export const featuredCourses = courses.filter((c) => c.featured)
