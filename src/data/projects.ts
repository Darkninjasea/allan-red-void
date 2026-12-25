export type ProjectSlug = 'safe-paws' | 'codex7' | 'solo-living-schedule' | 'echo-atlas' | 'my-digital-twin' | 'guinea-pig-bot-hq' | 'pocket-planet'

export interface Project {
  slug: ProjectSlug
  name: string
  kind: string
  /** A few words for the list on the home screen. */
  hint: string
  /** Its hologram and the colour of the console while it is open. */
  shape: 'paw' | 'book' | 'dial' | 'isles' | 'twin' | 'pig' | 'planet'
  colour: string
  slogan?: string
  /** One line that says why it exists. Shown as the large quote in its case study. */
  line: string
  stage: 'live' | 'building' | 'working' | 'built'
  /** The small picture on the home screen. */
  thumb: string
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
  /** How it was made, when AI wrote code with me. */
  madeWith?: string
  /** Real captures only, 1280 x 800, in /public/projects. The first one is also the picture on the Work page when there is no demo. */
  screenshots: { src: string; alt: string; width: number; height: number }[]
}

export const projects: Project[] = [
  {
    slug: 'safe-paws', name: 'Safe Paws', kind: 'Pet rescue and adoption management platform', hint: 'Pet rescue and adoption', shape: 'paw', colour: '#ffb02e',
    slogan: 'Every Paw Deserves a Safe Home.',
    line: 'Every animal deserves one story, not a stack of papers.', stage: 'built', thumb: 'projects/safe-paws-demo.webp',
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
    slug: 'codex7', name: 'CODEX7', kind: 'Smart library management system', hint: 'Library management', shape: 'book', colour: '#35e0a1',
    line: 'A good library always knows where its books are.', stage: 'built', thumb: 'projects/codex7-demo.webp',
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
  {
    slug: 'solo-living-schedule', name: "Solo Living Schedule", kind: "Personal life-management app", hint: "Run a life in one app", shape: 'dial', colour: '#2ee6ff',
    slogan: "Your day. Your money. Your life.",
    line: 'Living alone is easier when your day, your money and your dinner know about each other.', stage: 'live', thumb: 'projects/solo-living-1.webp',
    summary: "Schedule, tasks, money, meals, sleep and habits in one private place, for one person or two people who share a home.",
    problem: "Living alone means being your own calendar, accountant, cook and reminder. Most people spread that over many apps that know nothing about each other, so the day, the budget and the groceries never meet.",
    solution: "Solo Living Schedule puts them on one dashboard that runs on Manila time and counts in pesos. It starts in Solo mode, where everything is private. Partner mode connects a second account, which can only see and do what the owner allows.",
    features: [{ name: "Daily schedule", note: "A calendar, and a dial that shows how much of the day has passed." }, { name: "Tasks and habits", note: "What to do today, and what to keep doing." }, { name: "Money", note: "Budget, bills, savings goals and a daily allowance." }, { name: "Kitchen", note: "Meal plans, recipes, nutrition and groceries." }, { name: "Sleep and health", note: "Nights logged and appointments kept in view." }, { name: "Household", note: "Chores and the things a home needs." }, { name: "Partner mode", note: "Two accounts, with permissions the owner grants." }, { name: "Backup and restore", note: "The data can be saved to a file and brought back." }],
    flowTitle: "Follow one day",
    flow: [{ name: "Morning", note: "The dashboard opens on today: schedule, tasks and meals." }, { name: "Spend", note: "An expense changes what is left for the day." }, { name: "Do", note: "Tasks and habits are checked off." }, { name: "Share", note: "A partner sees the parts that were shared." }, { name: "Night", note: "Sleep is logged and tomorrow is planned." }],
    tech: ["React", "TypeScript", "Node.js", "Express.js", "MySQL"],
    process: [{ name: "Phase by phase", note: "I wrote the plan as phases, and each one had to work before the next began." }, { name: "Three homes", note: "It began as a page, became an app that saves on the device, then a server with accounts." }, { name: "Many redesigns", note: "I tried several looks, and kept the one I liked best: dark glass around a clock." }],
    challenges: [{ name: "Privacy between two people", note: "Every record needs an owner, and the server has to check it each time, not only the screen." }, { name: "One time, one currency", note: "Everything follows Manila time and pesos, wherever the server is." }, { name: "Knowing when to go back", note: "I tried a 3D room as the dashboard, did not like it, and went back to the version before." }],
    status: "Live. Anyone can sign up.", liveUrl: "https://solo-living-app.vercel.app", madeWith: 'My plan and direction, with Claude writing code beside me',
    screenshots: [{ src: 'projects/solo-living-1.webp', alt: "The dashboard: the day as a dial, and a card for each part of life.", width: 1280, height: 800 }, { src: 'projects/solo-living-2.webp', alt: "The welcome screen, where people choose Solo or Partner mode.", width: 1280, height: 800 }],
  },
  {
    slug: 'echo-atlas', name: "Echo Atlas", kind: "Personal knowledge system", hint: "Knowledge as a world", shape: 'isles', colour: '#a08bff',
    line: 'Ideas should be somewhere you can walk to.', stage: 'building', thumb: 'projects/echo-atlas-1.webp',
    summary: "A private library for documents and ideas, shown as a world of districts that light up when they hold something real.",
    problem: "Notes, PDFs and saved pages pile up in folders. Finding something again means remembering what it was called, and nothing shows how one idea relates to another.",
    solution: "Echo Atlas keeps the originals, reads the text inside them and lets me search by words or by meaning. The home screen is an isometric world with seven districts. The search model runs on my own computer, so documents stay private.",
    features: [{ name: "Atlas World", note: "Seven districts in 3D, with a plain list for when 3D is not wanted." }, { name: "Projects", note: "Each project is a building that grows as it is revised." }, { name: "Import", note: "PDFs, Word files, text, images, ZIPs and web pages." }, { name: "Text from images", note: "Words inside pictures are read and become searchable." }, { name: "Search by meaning", note: "Finds a passage even when the words are different." }, { name: "Versions", note: "Originals are kept, and every edit is a new version." }],
    flowTitle: "Follow one document",
    flow: [{ name: "Import", note: "A file is dropped into Memory." }, { name: "Read", note: "Its text is taken out, even from a picture." }, { name: "Split", note: "The text is cut into passages." }, { name: "Index", note: "A local model turns each passage into numbers it can compare." }, { name: "Find", note: "A search opens the document at the exact passage." }],
    tech: ["Next.js", "React", "TypeScript", "Express.js", "MySQL", "Python"],
    process: [{ name: "Eight phases on paper", note: "I planned the whole system first, then started from the foundation." }, { name: "Data before magic", note: "The database and accounts came first, so the world only shows real records." }, { name: "Local by choice", note: "I chose a free model on my own computer over a paid one online." }],
    challenges: [{ name: "A beautiful screen that stays honest", note: "A district stays dark until it holds something. Nothing is decoration." }, { name: "Many parts at once", note: "A site, an API, a worker, an AI service and a vector store all have to agree." }, { name: "Failing softly", note: "If the AI service is off, search by words still works and indexing finishes later." }],
    status: "In progress. Two of eight phases are built.", liveUrl: null, madeWith: 'My plan and direction, with Claude writing code beside me',
    screenshots: [{ src: 'projects/echo-atlas-1.webp', alt: "Atlas World, the home screen, before anything is added. Districts light up when they hold records.", width: 1280, height: 800 }, { src: 'projects/echo-atlas-2.webp', alt: "The Index: the same world as a list.", width: 1280, height: 800 }],
  },
  {
    slug: 'my-digital-twin', name: "My Digital Twin V2", kind: "AI companion and life simulator", hint: "A virtual me at work", shape: 'twin', colour: '#ff5470',
    line: 'A to-do list, with a heartbeat.', stage: 'working', thumb: 'projects/digital-twin-1.webp',
    summary: "A virtual version of me who lives in an illustrated apartment, works through my task list and sleeps on a routine, with a robot beside him.",
    problem: "A to-do list is easy to ignore. It does not show what is happening now, what comes next, or that rest is part of the plan too.",
    solution: "My Digital Twin turns the list into someone. He walks to the desk when there is work, studies, eats, plays and goes to bed. Fixed rules decide what he does, and a panel always explains why. AI only helps with writing and understanding.",
    features: [{ name: "Virtual office", note: "Eight rooms the twin walks between." }, { name: "Tasks", note: "Let AI draft it, do it together on a timer, or simulate it." }, { name: "Automation brain", note: "Shows which rule chose the current activity." }, { name: "Daily routine", note: "A schedule for work, meals, exercise and sleep." }, { name: "AI study center", note: "Flashcards and quizzes from my own notes." }, { name: "Byte", note: "A robot assistant who stays beside the twin." }],
    flowTitle: "Follow one task",
    flow: [{ name: "Add", note: "A task joins the queue with a priority." }, { name: "Choose", note: "The rules decide if now is the time." }, { name: "Work", note: "The twin sits down and the task runs." }, { name: "Approve", note: "Anything important waits for my yes." }, { name: "Done", note: "It is recorded, and he moves on with the day." }],
    tech: ["React", "JavaScript", "CSS"],
    process: [{ name: "Engines first", note: "Routine, tasks, automation and character are separate parts that pass messages." }, { name: "Then the drawing", note: "The twin and the rooms are vector art, so they stay sharp on any screen." }, { name: "Then the life", note: "Time can run live, or 120 times faster to test a whole day." }],
    challenges: [{ name: "Rules people can read", note: "Every automatic choice has a reason on screen, and an emergency stop." }, { name: "A page that sleeps", note: "Nothing runs while it is closed, so it catches up on the routine when it opens." }, { name: "Honest limits", note: "Classroom is not connected yet, so its courses are labelled as samples." }],
    status: "Working prototype. Not public yet.", liveUrl: null, madeWith: 'My plan and direction, with Claude writing code beside me',
    screenshots: [{ src: 'projects/digital-twin-1.webp', alt: "The twin at his workstation, with the queue beside him. The tasks are samples.", width: 1280, height: 800 }, { src: 'projects/digital-twin-2.webp', alt: "The virtual office, with a map of the apartment.", width: 1280, height: 800 }, { src: 'projects/digital-twin-3.webp', alt: "The automation brain, showing which rule is in charge.", width: 1280, height: 800 }],
  },
  {
    slug: 'guinea-pig-bot-hq', name: "Guinea Pig Bot HQ", kind: "Content automation for short videos", hint: "Video bots with fur", shape: 'pig', colour: '#ff9ad5',
    line: 'Small paws. Serious pipeline.', stage: 'working', thumb: 'projects/guinea-pig-hq-1.webp',
    summary: "An office of guinea pig bots who help make, check, caption and schedule short videos. Each pig has one job.",
    problem: "A short video is one minute to watch and a long list to publish: check it, cut it, choose a cover, write the caption, pick a time and post it on every platform.",
    solution: "Every step belongs to a guinea pig with a desk under a glass dome. A video goes in at the Hay Chute and passes from pig to pig, and nothing is posted until I approve it. Autonomy starts at zero and has to be earned.",
    features: [{ name: "The Burrow", note: "Twelve rooms where the pigs can be seen working." }, { name: "Studio", note: "Turns a script into a video, edits clips, or cuts a long video." }, { name: "Automation canvas", note: "The whole pipeline as connected steps." }, { name: "Captions", note: "Written in Taglish, English, Filipino or Cebuano." }, { name: "Forecasts", note: "Simulated viewers test a video before it goes out." }, { name: "Launch Bay", note: "Made to schedule through Buffer, with videos kept in Google Drive." }],
    flowTitle: "Follow one video",
    flow: [{ name: "Hay Chute", note: "A video is dropped in." }, { name: "Check", note: "Pixel looks at the quality." }, { name: "Cut and cover", note: "Chomp finds clips and Snap picks the cover." }, { name: "Caption", note: "Wheek writes it and Clock picks a time." }, { name: "Review", note: "Boss reviews it, then it waits for me." }, { name: "Launch", note: "Post books it." }],
    tech: ["JavaScript", "HTML", "CSS"],
    process: [{ name: "One job each", note: "I split the work into steps, then gave each step a character." }, { name: "Drawn in code", note: "The office is an isometric world on a canvas, with no picture files." }, { name: "A pipeline I can see", note: "Every pig reports what it did and why." }],
    challenges: [{ name: "Automation that asks first", note: "The default is manual. More freedom is a setting, never a surprise." }, { name: "Video inside a browser", note: "Scenes, captions and music are rendered to a real file on the device." }, { name: "Many services, one flow", note: "If posting is not connected, the pigs fall back to reminders." }],
    status: "Working in the browser. I am still improving it.", liveUrl: "https://claude.ai/artifact/TaigAQC9Aot2dbLfm6X5CZ", madeWith: 'My plan and direction, with Claude writing code beside me',
    screenshots: [{ src: 'projects/guinea-pig-hq-1.webp', alt: "The Burrow, with every pig at a desk.", width: 1280, height: 800 }, { src: 'projects/guinea-pig-hq-2.webp', alt: "The automation canvas, from the Hay Chute to the Launch Pad.", width: 1280, height: 800 }, { src: 'projects/guinea-pig-hq-3.webp', alt: "The Studio, where a script becomes a video.", width: 1280, height: 800 }],
  },
  {
    slug: 'pocket-planet', name: "Pocket Planet", kind: "Interactive 3D toy", hint: "A world to spin", shape: 'planet', colour: '#4fd8b8',
    line: 'A whole world, made of nothing but numbers.', stage: 'working', thumb: 'projects/pocket-planet-1.webp',
    summary: "A small planet that can be spun, flooded, frozen or melted. Every new world gets its own name and its own land.",
    problem: "How much of a world can be made without a single picture? Land, sea, clouds and city lights all have to come from numbers.",
    solution: "Pocket Planet draws everything with a shader, a small program that runs on the graphics chip. Four sliders change the climate, and a tap drops a meteor.",
    features: [{ name: "New worlds", note: "One button makes another planet." }, { name: "Six climates", note: "Garden, Islands, Desert, Frozen, Molten and Nightside." }, { name: "Four sliders", note: "Sea level, temperature, clouds and sunlight." }, { name: "Meteors", note: "Tap the planet to drop one." }],
    flowTitle: "Follow one world",
    flow: [{ name: "Seed", note: "A number decides the whole planet." }, { name: "Land", note: "Layers of noise raise mountains and sink seas." }, { name: "Climate", note: "Temperature paints forest, sand, ice or lava." }, { name: "Light", note: "Sun, clouds and city lights finish it." }],
    tech: ["JavaScript", "HTML", "CSS"],
    process: [{ name: "Start with a ball", note: "Every pixel asks one question: does it hit the planet, and where?" }, { name: "Add one layer at a time", note: "The answer goes through land, water, clouds and then light." }],
    challenges: [{ name: "Detail without files", note: "Mountains and clouds are calculated for every pixel, many times a second." }, { name: "Running on a phone", note: "The same planet has to stay smooth on a small device." }],
    status: "Working. Not public yet.", liveUrl: null, madeWith: 'My plan and direction, with Claude writing code beside me',
    screenshots: [{ src: 'projects/pocket-planet-1.webp', alt: "A garden world, with city lights on its night side.", width: 1280, height: 800 }, { src: 'projects/pocket-planet-2.webp', alt: "Islands.", width: 1280, height: 800 }, { src: 'projects/pocket-planet-3.webp', alt: "Molten.", width: 1280, height: 800 }],
  },
]

export const findProject = (slug?: string) => projects.find((p) => p.slug === slug)
