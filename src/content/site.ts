/** Approved copy. Do not reword without the lab's sign-off. */

export const ABOUT = [
  'AIR Lab, the artificial intelligence research lab at NED University, turns cutting-edge research into production-ready systems. We build models, fine-tune and optimize open-source ones to run on local hardware, and gather the data to teach them Pakistan’s languages and realities.',
  'Our work spans cybersecurity and adversarial AI, small language models, computer vision, natural language processing, speech-based agents, and agentic AI. We don’t stop at papers and prototypes. We engineer, test, and deploy systems that people and institutions can use. Every project begins with one question: what do the people of Pakistan need?',
]

export const VISION =
  'To make Pakistan a builder of AI, not just a consumer of it, with solutions designed around our people, our languages, and our values.'

export const MISSION =
  'To conduct cutting-edge AI research and turn it into secure, production-ready systems built around the languages, data, and needs of the people of Pakistan, while training the next generation of AI researchers and engineers.'

export const AIMS = [
  'Advance AI research in security, language, speech, and vision, with a focus on problems that matter locally.',
  'Build practical, efficient AI that works within the data, language, and resource realities of Pakistan.',
  'Close the gap between academic research and real-world deployment.',
]

export const OBJECTIVES = [
  'Conduct and publish original research in adversarial AI, NLP, computer vision, and agentic systems.',
  'Develop AI solutions that fit local languages, data, and resource constraints.',
  'Build and share datasets, benchmarks, and tools that reflect Pakistani contexts and users.',
  'Turn research into practical, privacy-preserving prototypes that address real local needs.',
  'Train students through projects, competitions, and mentorship.',
  'Collaborate with industry, government, and academia on locally driven problems.',
]

export const LAB_PUNCHLINE = ['Research-grade minds.', 'Production-ready systems.', 'Built for Pakistan.']
export const TEAM_PUNCHLINE = 'Guided by faculty, driven by students, built for Pakistan.'
export const TEAM_LINE = 'Behind every system is a team that cares about Pakistan.'
export const PROJECTS_PUNCHLINE =
  'From funded research to student-built systems, every project at AIR Lab is designed to solve a real problem for the people of Pakistan.'

/** The six areas named in the approved About text. */
export const AREAS = [
  { key: 'security', name: 'Cybersecurity and adversarial AI' },
  { key: 'slm', name: 'Small language models' },
  { key: 'vision', name: 'Computer vision' },
  { key: 'language', name: 'Natural language processing' },
  { key: 'speech', name: 'Speech-based agents' },
  { key: 'agents', name: 'Agentic AI' },
] as const

export type AreaKey = (typeof AREAS)[number]['key']

/** Hero: each need is answered by a real project. A need is hidden if its project is unpublished. */
export const NEEDS = [
  { key: 'education', label: 'Education', project: 'AutoGradeHub' },
  { key: 'health', label: 'Health', project: 'Development of Voice Based Agent' },
  { key: 'identity', label: 'Identity', project: 'Connected Identity' },
  { key: 'home', label: 'Home', project: 'Naqshkaar' },
  { key: 'travel', label: 'Travel', project: 'An Agentic AI-Powered Tour Guide' },
] as const

export type NeedKey = (typeof NEEDS)[number]['key']

/** From the official NED pages: cct.neduet.edu.pk/team and /contact-us. */
export const CONTACT = {
  person: 'Dr. Murk Marvi, Faculty Coordinator',
  email: 'marvi@cloud.neduet.edu.pk',
  phone: '+92 21 99261261, ext. 2399',
  phoneHref: 'tel:+922199261261',
  address: ['Department of Computer Science and Information Technology', 'NED University of Engineering and Technology', 'University Road, Karachi 75270, Pakistan'],
  map: 'https://www.google.com/maps/search/?api=1&query=NED+University+of+Engineering+and+Technology+Karachi',
  department: 'https://cct.neduet.edu.pk/AIR',
}
