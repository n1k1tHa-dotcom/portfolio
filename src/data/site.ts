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
  { id: 'log', code: '04', label: 'Experience', note: 'Work history' },
  { id: 'activities', code: '05', label: 'Activities', note: 'Extracurricular' },
  { id: 'github', code: '06', label: 'GitHub', note: 'Live activity' },
  { id: 'achievements', code: '07', label: 'Achievements', note: 'The receipts' },
  { id: 'contact', code: '08', label: 'Contact', note: 'Open a channel' },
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

export interface WorkRole {
  code: string
  title: string
  kind: string
  company: string
  place: string
  period: string
  points: string[]
  summary?: string
}

/** Work experience, copied from the supplied work-experience list, newest first. */
export const workExperience: WorkRole[] = [
  {
    code: 'WORK.01',
    title: 'Fundraising Intern',
    kind: 'Internship',
    company: 'Women First India Foundation',
    place: 'Noida',
    period: 'Dec 2026 - Present',
    points: [
      'Contributing to fundraising and outreach initiatives through strategic networking, stakeholder engagement, and donor-facing communication.',
      'Developing practical exposure to fundraising strategy, resource mobilisation, and relationship management within a purpose-driven organisation.',
      'Leveraging communication and interpersonal skills to strengthen outreach efforts, cultivate potential donor relationships, and support organisational fundraising objectives.',
      'Gaining hands-on insight into campaign outreach, value-driven engagement, and the intersection of business development and social impact.',
    ],
  },
  {
    code: 'WORK.02',
    title: 'InvestTech Operations Analyst',
    kind: 'Internship',
    company: 'ZeTheta Algorithms Private Limited',
    place: 'Virtual',
    period: 'Dec 2026',
    points: [
      'Completed an intensive project-based engagement focused on algorithmic trading, market microstructure, and trade execution analytics.',
      'Gained practical exposure to order-book dynamics, slippage analysis, and execution optimisation methodologies, including VWAP and TWAP.',
      'Developed analytical insight into trading efficiency, execution strategies, and data-driven financial decision-making.',
    ],
  },
  {
    code: 'WORK.03',
    title: 'Artificial Intelligence Intern',
    kind: 'Internship',
    company: 'Nexorabloom Solutions',
    place: 'Virtual',
    period: 'Dec 2026 - Present',
    points: [
      'Gaining hands-on exposure to applied AI development, intelligent systems, and industry-oriented technical workflows.',
      'Engaging in project-based development, solution conceptualisation, implementation, and technical evaluation across diverse AI applications.',
      'Developing proficiency in translating theoretical concepts into practical solutions while gaining exposure to professional development and client-oriented project environments.',
    ],
  },
  {
    code: 'WORK.04',
    title: 'Digital Marketing',
    kind: 'Internship',
    company: 'Pledge A Smile',
    place: 'Virtual',
    period: 'Jan 2026 - Feb 2026',
    points: [],
    summary:
      'Contributing to social impact initiatives through technical and non-technical support. Developing communication, teamwork, and responsibility skills in a real-world setting. Collaborating with team members to assist in organizing and managing projects real-world setting.',
  },
]

export const nextChapter = {
  code: 'LOG.06',
  title: 'EN ROUTE TO AN EMPIRE',
  detail:
    'Where this flight points next: a business of my own, a luxury fashion label, and engineering — AI and prompt engineering at the highest level. A talented vibe coder with range.',
  meta: 'IN FLIGHT · WHAT COMES NEXT',
}

export interface Activity {
  code: string
  name: string
  role: string
  period: string
  detail: string
}

/** Extracurricular activities, copied from the supplied list. */
export const activityPoints: string[] = [
  'Played an active role in the execution of multiple institutional events, contributing to large-scale event coordination, cross-functional collaboration, stakeholder engagement, and seamless on-ground operations.',
  'Active learner in AI/ML and Data Science domains.',
  'Participated in academic and skill-development programs.',
]

export const activities: Activity[] = [
  {
    code: 'ACT.01',
    name: 'AWS SBG, SRMAP',
    role: 'Events and Management Member',
    period: 'Aug 2026 - Present',
    detail:
      'Actively contribute to the AWS Student Builders community, collaborating on cloud-focused initiatives, exploring emerging technologies, and driving technical engagement through peer learning, innovation, and knowledge-sharing.',
  },
  {
    code: 'ACT.02',
    name: 'Entrepreneurship Cell, SRMAP',
    role: 'Events and Management Member',
    period: 'Sep 2026 - Present',
    detail:
      'Spearhead strategic initiatives and lead high performing teams, driving end-to-end campaign execution while aligning outreach and brand strategy with organisational growth objectives.',
  },
  {
    code: 'ACT.03',
    name: 'ACM Student Chapter, SRMAP',
    role: 'Events and Management Member',
    period: 'Jan 2026 - Sep 2026',
    detail:
      'Contributed to strategic event management through budget optimisation, market intelligence, and data-informed decision-making to maximise resource efficiency and organisational impact.',
  },
  {
    code: 'ACT.04',
    name: 'IBM QISKIT FALL FEST 2026',
    role: 'Head of Documentation & Strategic Communications',
    period: 'Sep 2026 - Oct 2026',
    detail:
      'Directed end-to-end documentation and institutional communications for a university-wide IBM Quantum initiative, overseeing official correspondence, stakeholder engagement, cross functional coordination, and comprehensive event reporting while leading the documentation team through execution.',
  },
]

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
