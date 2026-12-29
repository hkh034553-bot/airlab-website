import type { AreaKey } from './site'

/**
 * Fixes for records that are incomplete or wrong in the live database.
 * Projects are matched by the start of their title. Every fix gives way to
 * the admin panel once the record is changed there.
 */
interface ProjectFix {
  match: string
  areas?: AreaKey[]
  /** Text to swap wherever it appears in the title and description. */
  rename?: [from: string, to: string]
  team?: string[]
  supervisor?: string
  coSupervisor?: string
  industryAdvisor?: string
  /** Swaps one stored picture for the lab's own, so a new upload in the admin panel ends the fix. */
  cover?: [stored: string, replacement: string]
}

export const PROJECT_FIXES: ProjectFix[] = [
  // Full teams. The database kept only the first member of each.
  { match: 'AutoGradeHub', cover: ['/api/media/blob/6afff8c7e161052f7c14fcbb', 'https://i.ibb.co/hx2y1jNQ/project-01.jpg'], team: ['Duaa Salman', 'Maryam Shaikh', 'Muhammad Ali', 'Zaid Rahman'] },
  { match: 'Strategic Agent', areas: ['agents'], cover: ['/api/media/blob/6afff8c8e161052f7c14fcbc', 'https://i.ibb.co/b5h1NMbT/project-03.jpg'], team: ['Syed Anas Ahmed', 'Fareeha Fatima', 'Faraz Ahmed', 'Sajeel Tariq'] },
  { match: 'Development of Voice Based Agent', areas: ['speech'], cover: ['/api/media/blob/6afff8cae161052f7c14fcc0', 'https://i.ibb.co/Ym6hVqj/project-02.jpg'], team: ['Hasan Mohi Uddin', 'Kumel Ahmed', 'Muhammad Azlan Asim', 'Shahzaib Ahmed'] },
  { match: 'An Agentic AI-Powered Tour Guide', areas: ['agents'], cover: ['/api/media/blob/6afff8cbe161052f7c14fcc1', 'https://i.ibb.co/7JvNqgD4/project-06.jpg'], team: ['Laibah Shahid', 'Tooba Kashaf', 'Haiqa Siddiqua', 'Muhammad Zohaib Khan'] },
  { match: 'ScholarX', areas: ['slm', 'language'], supervisor: 'Dr. Murk Marvi', team: ['Muhammad Ahmed Hasan', 'Muhammad Raahim Rizwan', 'Muhammad Huzaifa Baig', 'Muhammad Uzaim Naseem'] },
  // Supervisor, advisor and team: the project's own poster.
  { match: 'Familiar', areas: ['vision'], supervisor: 'Dr. Murk Marvi', team: ['Muhammad Obaid', 'Akhyar Ahmed Turk', 'Muhammad Rehan', 'Qazi Asim Kamal'] },
  {
    match: 'Naqshkaar',
    areas: ['vision'],
    supervisor: 'Dr. Murk Marvi',
    industryAdvisor: 'Muzammil Jethwa, Mazik Global',
    team: ['Mureed Hussain', 'Muhammad Sameed', 'Faiq Ahmed', 'Muhammad Sami'],
  },
  // MemTrace is now called Provenix.
  {
    match: 'MemTrace',
    areas: ['security', 'agents'],
    rename: ['MemTrace', 'Provenix'],
    supervisor: 'Dr. Murk Marvi',
    coSupervisor: 'Ms. Dua Agha',
    team: ['Rameen', 'Tooba Rehman', 'Fatima', 'Huda Imran'],
  },
  { match: 'CORTEX', areas: ['language'], supervisor: 'Dr. Murk Marvi' },
  { match: 'Taleem-e-Aam', areas: ['slm', 'language'], supervisor: 'Dr. Murk Marvi' },
  { match: 'Connected Identity', areas: ['language', 'vision'], cover: ['/api/media/blob/6afff8cbe161052f7c14fcc4', 'https://i.ibb.co/0pLB2b49/project-04.jpg'] },
  { match: 'Integrated Information Discovery', cover: ['/api/media/blob/6afff8cbe161052f7c14fcc5', 'https://i.ibb.co/gML0Tzsv/project-05.jpg'] },
]

/** Not in the database yet. Delete once it is added there. */
export const MISSING_PROJECTS = [
  {
    id: 'taleem-e-aam',
    title: 'Taleem-e-Aam (Model-Craft)',
    category: 'Undergraduate',
    status: 'Ongoing',
    startDate: 'Aug 26-May 27',
    description:
      'Taleem-e-Aam is an AI-powered educational project that adapts a small, open-source language model to improve Urdu understanding and address the linguistic and cultural needs of Pakistani students. Using efficient fine-tuning techniques such as LoRA/QLoRA and reinforcement learning, the project aims to develop an educational application that provides accessible, accurate, and contextually relevant Urdu-based learning support.',
    coverImage: '/projects/taleem-e-aam.jpg',
  },
]

/** Typos and repetition in published records. */
export const TEXT_FIXES: [from: string, to: string][] = [
  ['Qunatumn', 'Quantum'],
  ['DomainAdaptive', 'Domain-Adaptive'],
  ['Intellignece', 'Intelligence'],
  ['Maachine', 'Machine'],
  ['Web & mob development', 'Web and mobile development'],
  ['Using small LLMs locally by Sami Haroon from Providus.', 'By Sami Haroon, Providus'],
]

/**
 * Research interests as in the lab's data sheet, by stored value. The stored ones left some out and added
 * others; the last few are the sheet's own wording, tidied. Editing the record in the admin panel ends the fix.
 */
export const FOCUS_FIXES: Record<string, string> = {
  'Wireless Security, Software-Defined Radio, RF Intelligence': 'Wireless Security, Software-Defined Radio',
  'Computer Vision, NLP & LLMs, Multimodal AI, RAG': 'Computer Vision, Natural Language Processing, Multimodal AI, Retrieval-Augmented Generation',
  'Artificial Intelligence, Machine Learning, Generative AI, Data Science & RAG': 'Artificial Intelligence, Machine Learning, Data Science, Generative AI, Retrieval-Augmented Generation, Predictive Analytics',
  'NLP & LLMs, Computer Vision': 'Natural Language Processing, Computer Vision',
  'AI Agents, Autonomous Systems, Machine Learning': 'Artificial Intelligence, AI Agents',
  'Machine Learning, Deep Learning, Pipelines': 'Artificial Intelligence, Machine Learning',
  'Malware Analysis, Reverse Engineering, Multi-Agent Frameworks, Cyberthreat Intelligence': 'Malware Analysis, Reverse Engineering, Multi-Agent Frameworks, Cyberthreat Intelligence, Vulnerability Research',
  'Deep Learning, Multi-Agent Systems, Distributed Systems, Data Engineering': 'Deep Learning, Machine Learning, Multi-Agent Systems, Distributed Systems, Data Engineering',
  'Data Science, RAG Systems, Agentic AI, AI Engineering': 'Data Science, RAG Systems, Agentic AI, Machine Learning, AI Engineering',
  'Cybersecurity, Adversarial ML, Machine Learning, Network Security': 'Cybersecurity, Artificial Intelligence, Machine Learning, Adversarial Machine Learning, Network Security',
  'Wireless Security, SDR': 'Wireless Security, Software-Defined Radio',
  'Artificial Intelligence, Machine learning': 'Artificial Intelligence, Machine Learning',
  'Malware Analyst and reverse engineering, multi agent pipeline and framework, cyberthreat intelligence, vulnerability research': 'Malware Analysis, Reverse Engineering, Multi-Agent Frameworks, Cyberthreat Intelligence, Vulnerability Research',
  'Deep Learning, Machine Learning, multi agent systems, distributed systems, data engineering': 'Deep Learning, Machine Learning, Multi-Agent Systems, Distributed Systems, Data Engineering',
  'Data Science, RAG system, Agentic AI, Machine Learning, AI Engineering': 'Data Science, RAG Systems, Agentic AI, Machine Learning, AI Engineering',
  'Cybersecurity, Artificial Intelligence, Machine learning, Adversarial Machine Learning, Network Security': 'Cybersecurity, Artificial Intelligence, Machine Learning, Adversarial Machine Learning, Network Security',
}

/** Shorter titles for albums, by stored title: renaming one in the admin panel ends the fix. */
export const GALLERY_TITLES: Record<string, string> = {
  'AIR Lab Facilities & Research Environment': 'Inside the lab',
}
