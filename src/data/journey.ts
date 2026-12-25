export type Stage = 'completed' | 'ongoing' | 'planned'

/** Ordered from first to next. Add `when` (for example '2025') to show a date. */
export const journey: { stage: Stage; title: string; body: string; challenge?: string; to?: string; linkText?: string; when?: string }[] = [
  { stage: 'completed', title: 'The foundations', body: 'HTML, CSS and JavaScript, learned by building with them.', challenge: 'Going from a page that looks right to a page that works.' },
  { stage: 'completed', title: 'Safe Paws', body: 'A pet rescue and adoption platform in PHP and MySQL, from stray reports to medical passports.', challenge: 'Keeping one animal’s many records in step.', to: '/work/safe-paws', linkText: 'Read the Safe Paws case study' },
  { stage: 'completed', title: 'CODEX7', body: 'A library system on Node.js and Express.js, with a REST API and an AI assistant named CODY.', challenge: 'Separating the interface from the data with an API.', to: '/work/codex7', linkText: 'Read the CODEX7 case study' },
  { stage: 'completed', title: 'Solo Living Schedule', body: 'A life-management app with accounts and a partner mode. It is live, and anyone can sign up.', challenge: 'Keeping one person’s records private from the other.', to: '/work/solo-living-schedule', linkText: 'Read the Solo Living Schedule case study' },
  { stage: 'ongoing', title: 'Echo Atlas', body: 'A knowledge system in eight phases. Two are built.', to: '/work/echo-atlas', linkText: 'Read the Echo Atlas case study' },
  { stage: 'ongoing', title: 'Guinea Pig Bot HQ', body: 'An automation project: bots that help publish short videos.', to: '/work/guinea-pig-bot-hq', linkText: 'Read the Bot HQ case study' },
  { stage: 'ongoing', title: 'This portfolio', body: 'Version 2, rebuilt from nothing in React and TypeScript.', to: '/lab', linkText: 'See the lab' },
  { stage: 'ongoing', title: 'Motion and 3D', body: 'GSAP, Three.js, Framer Motion and Blender: learning how things move and how light behaves.' },
  { stage: 'ongoing', title: 'Building with AI', body: 'Using AI as a development partner, and learning to question what it gives me.' },
  { stage: 'planned', title: 'React and TypeScript', body: 'Knowing the tools under this site well enough to write the next one myself.' },
  { stage: 'planned', title: 'Full-stack developer', body: 'Comfortable at every layer, from the database to the interface.' },
]
