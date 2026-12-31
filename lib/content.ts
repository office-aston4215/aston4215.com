// What the public pages say, except the Clark page and the privacy policy, which keep their text beside its layout.

import type { ContactIcon } from './icons'

export type Link = { label: string; href: string }

export type Publication = {
  title: string
  authors: string
  venue: string
  year: number
  type: 'Journal' | 'Conference' | 'Preprint'
  /** Where the figure, the title and View details lead: a page about the paper, here or elsewhere. */
  href: string
  /** A figure from the paper, in /public, for example "/publications/name.webp". Shown whole at 16:9. */
  image: string
  links: Link[]
  bibtex?: string
  featured?: boolean
}

type Project = {
  title: string
  /** The heading it stands under on /projects, and a filter there. Categories keep the order they first appear in. */
  category: string
  summary: string
  /** Where the picture, the title and View details lead. */
  href: string
  /** File in /public, for example "/projects/name.webp" */
  image?: string
  links: Link[]
}

export type CvEntry = {
  title: string
  period?: string
  /** A \n breaks the line on the home page and is a space elsewhere. */
  detail: string
  points?: string[]
  href?: string
  /** File in /public. */
  logo?: string
}

export const profile = {
  name: 'Tae-Yoon Kim',
  /** One line each on the home page. */
  role: ['Computer science undergraduate at KAIST', 'AI & Information Security Researcher'],
  /** The text under the home page's title in search results. Keep it under about 155 characters. */
  searchDescription: 'Tae-Yoon Kim is a computer science undergraduate at KAIST who researches artificial intelligence and information security. See research, projects and CV.',
  email: 'aston4215@kaist.ac.kr',
  /** For everything but research. The privacy policy gives it too. */
  generalEmail: 'office.aston4215@gmail.com',
  facts: [
    { label: 'Education', value: 'B.S. in Computer Science, KAIST' },
    { label: 'Exchange', value: 'University of California, Berkeley, Jan to May 2027' },
  ],
  interests: ['Artificial Intelligence', 'Information Security', 'Cyber-Physical Systems'],
  /** A file in /public. Set to undefined to hide the download button. */
  cvPdf: '/Tae-Yoon-Kim-CV.pdf' as string | undefined,
}

/** Shown on /contacts, `mailto:` links under Email and the rest under Profiles. `icon` is a name in lib/icons.ts. */
export const contacts: { label: string; handle: string; href: string; icon: ContactIcon }[] = [
  { label: 'Academic', handle: profile.email, href: `mailto:${profile.email}`, icon: 'mail' },
  { label: 'General', handle: profile.generalEmail, href: `mailto:${profile.generalEmail}`, icon: 'mail' },
  { label: 'GitHub', handle: 'office-aston4215', href: 'https://github.com/office-aston4215', icon: 'github' },
  { label: 'LinkedIn', handle: 'taeyoon-kim-aston4215', href: 'https://www.linkedin.com/in/taeyoon-kim-aston4215', icon: 'linkedin' },
  { label: 'Instagram', handle: '@aston._.4215', href: 'https://www.instagram.com/aston._.4215/', icon: 'instagram' },
]

/** The home page under the profile. Current research there is the first entry of `research`. */
export const home = {
  about: 'I am an undergraduate student in computer science at KAIST, currently on exchange at the University of California, Berkeley. I conduct research in artificial intelligence and information security.',
  /** Newest first. Keep about four, and drop the oldest when adding one. */
  news: [
    { date: 'Jan 2027', text: 'Exchange semester at UC Berkeley, until May' },
    { date: 'Sep 2026', text: 'Joined the Machine Learning & Vision Lab' },
    { date: 'Mar 2026', text: 'Received the Freshman Oblige Project Dean’s Award' },
    { date: 'Fall 2025', text: 'Named to the Dean’s List, School of Freshman' },
  ],
}

/** Shown in the CV. The first entry is also the current lab on the home page. */
export const research: CvEntry[] = [
  {
    title: 'Machine Learning & Vision Lab, KAIST',
    period: 'Sep 2026 to present',
    detail: 'Undergraduate research student, individual study.\nAdvisor: Prof. Hyunwoo J. Kim',
    points: [
      'Developing Gramian SVD Checkpoint Compaction, a low-rank state compression method for prefix caching in linear-attention models, with GPU experiments toward a paper submission.',
      'Learned modern LLM inference design by studying frontier architectures and FlashAttention, covering KV caching, sparse attention and MoE routing; tested a self-proposed KV cache–sparse indexer design and ruled it out through analysis and small-scale experiments.',
    ],
    href: 'https://mlv.kaist.ac.kr/',
    logo: '/labs/mlv.webp',
  },
  {
    title: 'Urban Robotics Lab, KAIST',
    period: 'Jun 2026 to Aug 2026',
    detail: 'Undergraduate research student, individual study.\nAdvisor: Prof. Hyun Myung',
    points: [
      'Learned the ROS development workflow: building nodes in Docker, simulating a TurtleBot3 in Gazebo, and visualizing LiDAR, IMU and RGB-D streams in RViz.',
      'Gained hands-on experience with LiDAR SLAM (GMapping, Hector) and autonomous navigation, and with classical vs. learned feature matching by benchmarking seven keypoint pipelines from ORB and SIFT to SuperPoint.',
    ],
    href: 'https://urobot.kaist.ac.kr/',
    logo: '/labs/url.webp',
  },
]

/** Add papers here. Those with `featured: true` also appear on the home page. */
export const publications: Publication[] = []

/** Whether /publications and /projects show the made-up entries below. They are kept for trying out the layout. */
export const showSamples: boolean = false

/** Made-up papers that hold the places on /publications, the first one under In progress too. They disappear with the first real paper above. */
export const publicationPlaceholders: Publication[] = [
  {
    title: 'Sample paper one: a long title that runs over three lines in a narrow card',
    authors: 'First Author, Tae-Yoon Kim, Third Author, Fourth Author, Fifth Author',
    venue: 'Sample Venue', year: 2027, type: 'Conference', href: '#', image: '/opengraph-image.png',
    links: [{ label: 'Paper', href: '#' }, { label: 'Code', href: '#' }],
    bibtex: '@misc{sample1, title={Sample paper one}}',
  },
  {
    title: 'Sample paper two',
    authors: 'Tae-Yoon Kim',
    venue: 'Sample Venue', year: 2027, type: 'Preprint', href: '#', image: '/opengraph-image.png',
    links: [{ label: 'Paper', href: '#' }],
    bibtex: '@misc{sample2, title={Sample paper two}}',
  },
  {
    title: 'Sample paper three: a middling title',
    authors: 'First Author, Tae-Yoon Kim',
    venue: 'Sample Venue', year: 2027, type: 'Conference', href: '#', image: '/opengraph-image.png',
    links: [{ label: 'Paper', href: '#' }, { label: 'Project page', href: '#' }, { label: 'Code', href: '#' }],
    bibtex: '@misc{sample3, title={Sample paper three}}',
  },
]

/** The home page shows only the first project. */
export const projects: Project[] = [
  { title: 'Clark', category: 'Source Available', summary: 'A personal assistant for advanced AI users. Clark works across all of your devices simultaneously until the task is done. Talk to it anytime.', image: '/projects/clark.svg', href: '/projects/clark', links: [{ label: 'GitHub', href: 'https://github.com/office-aston4215/clark' }] },
]

/** Made-up projects that hold the places in a second category on /projects. Each real project added above takes the place of one. */
export const projectPlaceholders: Project[] = [
  { title: 'Sample project one', category: 'Sample Category', summary: 'A sample summary that says in two or three lines what the project does and who it is for.', href: '#', image: '/opengraph-image.png', links: [{ label: 'GitHub', href: '#' }] },
  { title: 'Sample project two: a longer title over two lines', category: 'Sample Category', summary: 'A shorter sample summary in one or two lines.', href: '#', image: '/opengraph-image.png', links: [{ label: 'GitHub', href: '#' }] },
  { title: 'Sample project three', category: 'Sample Category', summary: 'A sample summary of middling length that only shows how the card looks.', href: '#', image: '/opengraph-image.png', links: [{ label: 'GitHub', href: '#' }] },
]

/** Pages with made-up entries or none at all. Search engines are told to leave them out until there are real ones. */
export const samplePages = [
  ...(publications.length ? [] : ['/publications']),
  ...(!showSamples || projects.length > projectPlaceholders.length ? [] : ['/projects']),
]

/** Each file needs a public address, such as a release of the repository. A button without one is off. */
export const clark = {
  version: '1.0.0',
  repo: 'https://github.com/office-aston4215/clark',
  downloads: {
    windows: 'https://github.com/office-aston4215/clark/releases/download/v1.0.0/Clark-Setup-1.0.0.exe',
    android: 'https://github.com/office-aston4215/clark/releases/download/v1.0.0/Clark-Phone-1.0.0.apk',
    wear: 'https://github.com/office-aston4215/clark/releases/download/v1.0.0/Clark-Watch-1.0.0.apk',
  } as Record<'windows' | 'android' | 'wear', string | undefined>,
}

/** `dated` sections are short lists with the dates in their own column. */
export const cv: { id: string; heading: string; dated?: boolean; entries: CvEntry[] }[] = [
  { id: 'education', heading: 'Education', entries: [
    { title: 'Korea Advanced Institute of Science and Technology (KAIST)', period: 'Expected Feb 2029', detail: 'B.S. in Computer Science, School of Computing. Daejeon, Korea', points: [
      'GPA: 4.11 / 4.3',
      'Coursework: Machine Learning, Introduction to Artificial Intelligence, Computer Organization, System Programming, Data Structures',
    ] },
    { title: 'University of California, Berkeley', period: 'Jan 2027 to May 2027', detail: 'Exchange student, UCEAP Reciprocity Program. Berkeley, CA, USA' },
    { title: 'Gwangju Seongdeok High School', period: 'Graduated Jan 2025', detail: 'High school diploma; study abroad at St. Francis Catholic Secondary School, Ontario, Canada (January 2023). Gwangju, Korea' },
  ] },
  { id: 'research', heading: 'Research experience', entries: research },
  { id: 'awards', heading: 'Honors and awards', dated: true, entries: [
    { title: 'Freshman Oblige Project Dean’s Award', period: 'Mar 2026', detail: 'KAIST' },
    { title: 'Color Your 2025 Project Dean’s Award', period: 'Dec 2025', detail: 'KAIST' },
    { title: 'Dean’s List, School of Freshman', period: 'Fall 2025', detail: 'KAIST' },
    { title: 'Highest Honor for Academic Excellence', period: 'Jan 2025', detail: 'Gwangju Seongdeok High School' },
    { title: 'Meritorious Service Award', period: 'Jan 2025', detail: 'Gwangju Seongdeok High School' },
  ] },
  { id: 'teaching', heading: 'Teaching', entries: [
    { title: 'JuniorKAIST Teaching Tutor', period: 'Mar 2026 to present', detail: 'Global Institute For Talented EDucation (GIFTED), KAIST', points: ['Lead C programming sessions and review students’ assignments.'] },
    { title: 'Undergraduate Teaching Assistant', period: 'Feb 2026 to present', detail: 'Introduction to Programming (CS.10001), KAIST', points: ['Support Python instruction for first-year students through Q&A.'] },
  ] },
  { id: 'leadership', heading: 'Leadership and service', entries: [
    { title: 'President, Club Association', period: 'Mar 2023 to Feb 2024', detail: 'Student Council, Gwangju Seongdeok High School' },
    { title: 'President, Student System Programming Committee', period: 'Mar 2023 to Feb 2024', detail: 'Club Association, Gwangju Seongdeok High School' },
  ] },
  { id: 'skills', heading: 'Skills', entries: [
    { title: 'Programming', detail: 'C, Python, Java, JavaScript, PHP, MySQL' },
    { title: 'Tools', detail: 'ROS, Gazebo, Docker' },
    { title: 'Languages', detail: 'Korean (native), English (TOEIC 880, DET 115)' },
  ] },
]
