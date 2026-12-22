// Every word on the site lives here. All of it comes from the existing
// portfolio; nothing is invented. Anything she still has to supply is marked
// `placeholder` and rendered as a visible placeholder.

export const profile = {
  name: 'NAGA NIKITHA SANAKA',
  nameLines: ['Naga Nikitha', 'Sanaka'],
  role: 'Creative Technologist / AI Engineer / Multidisciplinary Thinker',
  tagline: 'Compiling my own standards.',
  about:
    'A multidisciplinary mind navigating the intersection of technology, innovation and creative expression. Driven by curiosity, I turn complex ideas into thoughtful solutions, bringing together analytical precision and an instinct for the unconventional.',
  aboutLead: 'Half engineer, half art director. The whole point is that the two halves never split.',
  email: 'nikithasanaka@gmail.com',
  github: 'https://github.com/n1k1tHa-dotcom',
  githubHandle: '@n1k1tHa-dotcom',
  linkedin: 'https://www.linkedin.com/in/nikitha-sanaka-9a8b18385',
  linkedinHandle: 'nikitha-sanaka',
  location: 'Bangalore, Karnataka',
  availability: 'Open to internships, collaborations and strange ideas.',
  education: {
    degree: 'B.Tech — CSE (AI & ML)',
    school: 'School of Engineering and Sciences · SRM University',
    meta: 'CGPA 8.8 · 2025 — 2029',
  },
}

export interface Station {
  id: string
  code: string
  label: string
  note: string
}

/** The stations along the tunnel. Order = travel order. */
export const stations: Station[] = [
  { id: 'about', code: '01', label: 'About', note: 'Identity' },
  { id: 'work', code: '02', label: 'Projects', note: 'Selected work' },
  { id: 'skills', code: '03', label: 'Skills', note: 'The system' },
  { id: 'log', code: '04', label: 'Experience', note: 'Flight log' },
  { id: 'achievements', code: '05', label: 'Achievements', note: 'The receipts' },
  { id: 'contact', code: '06', label: 'Contact', note: 'Open a channel' },
]

export interface SkillGroup {
  title: string
  code: string
  hue: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    title: 'TECH & DEVELOPMENT',
    code: 'SYS.01',
    hue: '#e8b84a',
    items: [
      'Python',
      'Java',
      'C / C++',
      'Machine Learning',
      'Artificial Intelligence',
      'Data Structures & Algorithms',
      'Git & GitHub',
    ],
  },
  {
    title: 'CREATIVE & DESIGN',
    code: 'SYS.02',
    hue: '#ff8fb1',
    items: ['Creative Direction', 'Visual Design', 'UI/UX Thinking', 'Aesthetic Curation', 'Digital Storytelling'],
  },
  {
    title: 'STRATEGY & LEADERSHIP',
    code: 'SYS.03',
    hue: '#3fb6a8',
    items: [
      'Team Leadership',
      'Project Management',
      'Strategic Thinking',
      'Event Management',
      'Marketing & Outreach',
      'Communication',
    ],
  },
  {
    title: 'EMERGING INTERESTS',
    code: 'SYS.04',
    hue: '#cfe3ff',
    items: ['Quantum Computing', 'Product Innovation', 'Entrepreneurship', 'Creative Technology'],
  },
]

export type ProjectArt = 'pipeline' | 'journal' | 'scatter' | 'serpent' | 'magazine'

export interface Project {
  code: string
  title: string
  stack: string[]
  summary: string
  detail: string
  link?: string
  href?: string
  art?: ProjectArt
  /** Real screenshot for the card and the case file. */
  image?: string
  imageAlt?: string
  placeholder?: boolean
}

export const projects: Project[] = [
  {
    code: 'MISSION.01',
    title: 'Face ID & Blockchain Verification Pipeline',
    stack: ['Python', 'OpenCV', 'Ethereum', 'Solidity', 'SHA-256'],
    summary:
      'Developed an end-to-end verification pipeline integrating facial detection, reverse image search, and blockchain-based data anchoring to establish tamper-evident, independently verifiable digital records.',
    detail:
      'Facial detection feeds a reverse image search, and each verified record is anchored on-chain — so a record can be checked independently instead of trusted on sight. Built to answer one question: is this image, and this claim, the one that was actually signed?',
    href: 'https://github.com/n1k1tHa-dotcom/face-blockchain-pipeline',
    art: 'pipeline',
    image: '/media/face-pipeline.webp',
    imageAlt:
      'Pipeline diagram: face scan input, then face detection and crop, web and social-media search, blockchain upload, and re-verification.',
  },
  {
    code: 'MISSION.02',
    title: 'Daybook',
    stack: ['React', 'TypeScript', 'tRPC', 'MySQL', 'Drizzle ORM'],
    summary:
      'Digital scrapbook journal and planner. Engineered a full-stack journaling and productivity platform with interactive scrapbook interfaces, photo memories, personalised planners and persistent data management.',
    detail:
      'A journal that behaves like paper: photos can be pinned and rearranged, pages keep their own layouts, and the planner stays in sync with what was actually written. The interesting part was making a playful interface sit on solid, persistent data.',
    href: 'https://github.com/n1k1tHa-dotcom/daybook',
    art: 'journal',
    image: '/media/daybook.webp',
    imageAlt:
      'Daybook screen: a scrapbook page for 3 October 2026 with pinned photo cards, a daily plan and a progress list.',
  },
  {
    code: 'MISSION.03',
    title: 'Logistic Regression from Scratch',
    stack: ['Python', 'NumPy', 'Pandas', 'Matplotlib'],
    summary:
      'Built a binary classification model from scratch using gradient descent — training, probabilistic predictions and decision boundary visualisation, with no high-level ML libraries.',
    detail:
      'The whole model is written out by hand: the sigmoid, the loss, the gradients, the descent, the probability threshold. The point was to see the decision boundary move, rather than call `.fit()` and accept the result.',
    href: 'https://github.com/n1k1tHa-dotcom/Logistic-Regression-From-Scratch',
    art: 'scatter',
    image: '/media/logistic-regression.png',
    imageAlt:
      'Chart from the project: log loss falls from 0.693 to 0.0081 over 200 gradient-descent iterations, and a gold dashed decision boundary separates fail and pass points on two DMV test scores. The test point (50, 79) sits on the fail side with P(pass) = 0.05.',
  },
  {
    code: 'MISSION.04',
    title: 'Echo Serpent',
    stack: ['TypeScript', 'Canvas', 'Vite'],
    summary:
      'Neon, synthwave-style snake arcade game for the browser. Loop your own tail to claim territory, spend body length on dashes, time freezes and walls, and dodge ghosts replaying your past runs. Four modes — Endless, Classic, Maze, Timed — with random rule changes every five foods.',
    detail:
      'A twist on classic snake: your tail becomes claimable territory, abilities cost body length, and ghosts replay your past runs so you end up dodging yourself. Built with TypeScript, Canvas and Vite.',
    href: 'https://github.com/n1k1tHa-dotcom/echo_serpent',
    link: 'https://n1k1tha-dotcom.github.io/echo_serpent/',
    art: 'serpent',
    image: '/media/echo-serpent.png',
    imageAlt:
      'Echo Serpent start screen: the four modes — Endless, Classic, Maze and Timed — with the pickup legend and controls below.',
  },
  {
    code: 'MISSION.05',
    title: 'Life Simulator',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Framer Motion'],
    summary:
      'Personal decision-making app where you create two or three possible paths for a choice — like starting a business now or waiting. It simulates how each could unfold over 6 months to 10 years, with best, expected and worst-case ranges you can adjust. A private magazine-style diary sits alongside it, turning real memories into monthly editions you can swipe through like a photo book.',
    detail:
      'Two or three paths per decision, simulated across 6 months to 10 years with adjustable best, expected and worst-case ranges. The diary turns real memories into monthly magazine editions you swipe through like a photo book.',
    href: 'https://github.com/n1k1tHa-dotcom/life-simulator',
    link: 'https://n1k1tha-dotcom.github.io/life-simulator/',
    art: 'magazine',
    image: '/media/life-simulator.png',
    imageAlt:
      'Life Simulator landing page: “Your life as a trail you can explore.” beside a trail map that forks into three paths — A (own thing), B (study) and C (stay).',
  },
]

export interface LogEntry {
  code: string
  title: string
  detail: string
  meta: string
  placeholder?: boolean
}

// Every entry below is supplied content. Nothing is invented.
export const flightLog: LogEntry[] = [
  {
    code: 'LOG.01',
    title: 'SRM UNIVERSITY · B.TECH CSE (AI & ML)',
    detail:
      'School of Engineering and Sciences. CGPA 8.8 — studying at the intersection of artificial intelligence, machine learning and creative technology.',
    meta: '2025 — 2029 · EDUCATION',
  },
  {
    code: 'LOG.02',
    title: 'ENTREPRENEURSHIP CELL, SRMAP',
    detail:
      'Events and Management Member — spearheading strategic initiatives and leading high-performing teams, driving end-to-end campaign execution while aligning outreach and brand strategy with organisational growth.',
    meta: 'SEP 2026 — PRESENT · LEADERSHIP',
  },
  {
    code: 'LOG.03',
    title: 'IBM QISKIT FALL FEST 2026',
    detail:
      'Head of Documentation & Strategic Communications — directed documentation and institutional communications for a university-wide IBM Quantum initiative: official correspondence, stakeholder engagement, cross-functional coordination and event reporting.',
    meta: 'SEP 2026 — OCT 2026 · LEADERSHIP',
  },
  {
    code: 'LOG.04',
    title: 'ACM STUDENT CHAPTER, SRMAP',
    detail:
      'Events and Management Member — strategic event management through budget optimisation, market intelligence and data-informed decision-making to maximise resource efficiency and organisational impact.',
    meta: 'JAN 2026 — SEP 2026 · LEADERSHIP',
  },
  {
    code: 'LOG.05',
    title: 'PLEDGE A SMILE',
    detail:
      'Summer Intern — strengthened external stakeholder relationships and partnership networks, supporting collaborative initiatives and elevating outreach and brand presence.',
    meta: 'JAN 2026 — FEB 2026 · INTERNSHIP',
  },
]

export const nextChapter = {
  code: 'LOG.06',
  title: 'EN ROUTE TO AN EMPIRE',
  detail:
    'Where this flight points next: a business of my own, a luxury fashion label, and engineering — AI and prompt engineering at the highest level. A talented vibe coder with range.',
  meta: 'IN FLIGHT · WHAT COMES NEXT',
}

export interface Achievement {
  code: string
  title: string
  role: string
  meta: string
}

/** Drawn from the same supplied history as the flight log. */
export const achievements: Achievement[] = [
  {
    code: 'HON.01',
    title: 'IBM Qiskit Fall Fest 2026',
    role: 'Organised the university-wide IBM Quantum initiative at SRM University-AP, as Head of Documentation & Strategic Communications.',
    meta: 'SRM UNIVERSITY-AP · 2026',
  },
  {
    code: 'HON.02',
    title: 'ACM Student Chapter',
    role: 'Active member of the campus ACM chapter — events and management, from budget to programme.',
    meta: 'SRMAP · 2026',
  },
  {
    code: 'HON.03',
    title: 'Entrepreneurship Cell, SRMAP',
    role: 'Events and Management Member, leading campaign execution and outreach strategy.',
    meta: 'SRMAP · 2026 — PRESENT',
  },
  {
    code: 'HON.04',
    title: 'CGPA 8.8',
    role: 'B.Tech CSE (AI & ML) at the School of Engineering and Sciences.',
    meta: 'SRM UNIVERSITY-AP · 2025 — 2029',
  },
]

export interface Certification {
  title: string
  issuer: string
  date?: string
  note?: string
  href?: string
}

/** Every entry in the Licenses & certifications section of her LinkedIn, newest first. */
export const certifications: Certification[] = [
  {
    title: 'INSIDE LVMH CERTIFICATE',
    issuer: 'LVMH',
    date: 'NOV 2026',
    note: 'Operations & Supply Chain, Retail & Client Experience',
    href: 'https://www.lvmh.com/certificate/3633eae2-70bd-49dc-8c7b-fccbb029e38c',
  },
  {
    title: 'Certificate of Professional Experience — Documentation & Records Management',
    issuer: 'Mavericks Media',
    date: 'SEP 2026',
    note: 'Credential MG-MM-2026-011',
  },
  {
    title: 'Data Analysis with Spreadsheets and SQL',
    issuer: 'Meta',
    date: 'JAN 2026',
    href: 'https://www.coursera.org/account/accomplishments/records/RBC7VEH1R91Z',
  },
  {
    title: 'AI Tools Workshop',
    issuer: 'Be10x',
    date: 'DEC 2025',
    href: 'https://certx.in/certificate/0270772f-3809-4400-b29b-1e1c61cd0997845869',
  },
  {
    title: 'Data Science & Machine Learning Fundamentals',
    issuer: 'HCL GUVI',
    date: 'DEC 2025',
    href: 'https://www.guvi.in/share-certificate/3Q01U7646cM716Dv58',
  },
  {
    title: 'Foundations: Data, Data, Everywhere',
    issuer: 'Google',
    date: 'DEC 2025',
    href: 'https://www.coursera.org/account/accomplishments/records/7SJHQJYZJY6F',
  },
  {
    title: 'Introduction to Data Analytics',
    issuer: 'Meta',
    date: 'DEC 2025',
    href: 'https://www.coursera.org/account/accomplishments/verify/NE5UXZF6HH88',
  },
  {
    title: 'Logistic Regression with NumPy and Python',
    issuer: 'Coursera',
    date: 'DEC 2025',
    href: 'https://www.coursera.org/account/accomplishments/records/LW3I5IPPXJLL',
  },
  {
    title: 'Power BI Workshop',
    issuer: 'Be10x',
    date: 'DEC 2025',
    href: 'https://certx.in/certificate/36a28147-6eed-47a5-8342-e5f926ebba61872095',
  },
  {
    // LinkedIn lists no date for this one.
    title: 'ML handsOn',
    issuer: 'Coursera',
    href: 'https://www.coursera.org/account/accomplishments/badge/MlDPHnq3Qu2Qzx56t6LtcQ',
  },
]

export const traits = ['AI / ML', 'Creative dev', 'Visual design', 'Entrepreneurship']

export const credits = [
  { label: 'Tunnel', note: 'custom shader, written for this site' },
  { label: 'Three.js', note: 'MIT' },
  { label: 'Type', note: 'Cormorant Garamond, Inter, JetBrains Mono — SIL OFL' },
]
