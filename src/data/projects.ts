export type ProjectSlug = 'safe-paws' | 'codex7'

export interface Project {
  slug: ProjectSlug
  name: string
  kind: string
  /** Its hologram and the colour of the console while it is open. */
  shape: 'paw' | 'book'
  colour: string
  slogan?: string
  summary: string
  problem: string
  solution: string
  features: { name: string; note: string }[]
  flowTitle: string
  flow: { name: string; note: string }[]
  tech: string[]
  process: { name: string; note: string }[]
  challenges: { name: string; note: string }[]
  status: string
  liveUrl: string | null
  /** Real captures only. Put files in /public/projects/<slug>/ and list them here; they are shown in the case study. */
  screenshots: { src: string; alt: string; width: number; height: number }[]
}

export const projects: Project[] = [
  {
    slug: 'safe-paws', name: 'Safe Paws', kind: 'Pet rescue and adoption management platform', shape: 'paw', colour: '#ffb02e',
    slogan: 'Every Paw Deserves a Safe Home.',
    summary: 'One place for the whole rescue: strays are reported, animals are cared for, and people apply to give them a home.',
    problem: 'A stray report, a vet record and an adoption form are usually three separate pieces of paper. When they live apart, it is hard to say where an animal is, what care it has had, or who has asked to adopt it.',
    solution: 'Safe Paws gives every animal a single profile and follows it from first report to new home. Shelter staff manage the work from an admin dashboard, and the public sees the animals who are ready.',
    features: [
      { name: 'Pet adoption', note: 'Browse animals who are looking for a home.' },
      { name: 'Stray animal reporting', note: 'Tell the shelter about an animal that needs help.' },
      { name: 'Pet profile management', note: 'Keep one up-to-date profile for each animal.' },
      { name: 'Adoption applications', note: 'Apply for a pet and have the request reviewed.' },
      { name: 'Shelter management', note: 'Organise the shelter and the animals in its care.' },
      { name: 'Admin dashboard', note: 'See and manage the platform from one screen.' },
      { name: 'Animal lifecycle', note: 'Track the stage each animal has reached.' },
      { name: 'Medical passport', note: 'Carry health records along with the animal.' },
    ],
    flowTitle: 'Follow one animal',
    flow: [
      { name: 'Reported', note: 'Someone sees a stray and files a report.' },
      { name: 'In care', note: 'The shelter takes the animal in and opens its profile.' },
      { name: 'Medical passport', note: 'Health records are added and stay with the animal.' },
      { name: 'Ready to adopt', note: 'The profile is shown to people looking for a pet.' },
      { name: 'Application', note: 'A person applies, and an administrator reviews the request.' },
      { name: 'Safe home', note: 'The adoption is recorded and the lifecycle is complete.' },
    ],
    tech: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    process: [
      { name: 'Data first', note: 'Animals, reports, medical records and applications are stored in MySQL.' },
      { name: 'Then the logic', note: 'PHP handles requests and decides what each kind of user can do.' },
      { name: 'Then the face', note: 'HTML, CSS and JavaScript turn the records into pages people can use.' },
    ],
    challenges: [
      { name: 'One animal, many records', note: 'Reports, medical entries and applications all have to point to the same profile and stay in step.' },
      { name: 'Two very different users', note: 'An adopter needs a simple path; an administrator needs the whole picture.' },
      { name: 'Stages that make sense', note: 'An animal should only move to a stage it is ready for, so the lifecycle needs clear rules.' },
    ],
    status: 'Built. No public link yet.', liveUrl: null, screenshots: [],
  },
  {
    slug: 'codex7', name: 'CODEX7', kind: 'Smart library management system', shape: 'book', colour: '#35e0a1',
    summary: 'A library desk in the browser: books, students and loans in one system, with an AI assistant named CODY.',
    problem: 'A library has to know three things at any moment: what it owns, who its readers are, and which book is with whom. Kept by hand, those lists drift apart, and a simple question takes a search through all of them.',
    solution: 'CODEX7 keeps books, students and loans in one database behind a REST API. Staff can search, lend, receive returns and pull reports from the same interface, and ask CODY for help along the way.',
    features: [
      { name: 'Book management', note: 'Add, update and organise the collection.' },
      { name: 'Student management', note: 'Keep a record of every reader.' },
      { name: 'Borrowing and returning', note: 'Record who has a book and when it comes back.' },
      { name: 'Search', note: 'Find a book or a student quickly.' },
      { name: 'Library reports', note: 'Turn the records into readable summaries.' },
      { name: 'REST API', note: 'A clean line between interface and data.' },
      { name: 'Database integration', note: 'Everything is stored in MySQL.' },
      { name: 'CODY', note: 'An AI assistant inside the library system.' },
    ],
    flowTitle: 'Follow one loan',
    flow: [
      { name: 'Search', note: 'Staff look up a title in the collection.' },
      { name: 'Request', note: 'The interface asks the REST API about the book.' },
      { name: 'Borrow', note: 'The loan is saved against the student and the book.' },
      { name: 'Return', note: 'The book comes back and is available again.' },
      { name: 'Report', note: 'The loan becomes part of the library reports.' },
    ],
    tech: ['Node.js', 'Express.js', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    process: [
      { name: 'Model the library', note: 'Books, students and loans become related MySQL tables.' },
      { name: 'Open the API', note: 'Express.js routes let the interface read and change those records.' },
      { name: 'Add the assistant', note: 'CODY joins a system that already knows its own books.' },
    ],
    challenges: [
      { name: 'Keeping availability honest', note: 'Borrowing changes a loan and a book together. If only one is saved, the shelf and the screen disagree.' },
      { name: 'A clear contract', note: 'The interface and the server only meet at the API, so its answers must be predictable, errors included.' },
      { name: 'Fitting AI into a real task', note: 'An assistant is only useful in a library system if it helps with library work.' },
    ],
    status: 'Built. No public link yet.', liveUrl: null, screenshots: [],
  },
]

export const findProject = (slug?: string) => projects.find((p) => p.slug === slug)
