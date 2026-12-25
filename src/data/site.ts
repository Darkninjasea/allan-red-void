/** Everything factual about Allan lives in this folder. Edit here; the pages follow. */

export const site = {
  name: 'ALLAN.RED VOID',
  version: 'V2',
  tagline: 'Beyond the code.',
  person: {
    name: 'Allan E. Arcilla Jr.',
    fullName: 'Allan E. Arcilla Jr.',
    birthday: '2005-01-04',
    location: 'Antipolo City, Philippines',
    identity: 'Creative Developer',
    direction: 'Aspiring Full-Stack Developer',
    experience: 'Beginner Vibe Coder',
  },
  email: 'allanarcilla29@gmail.com',
  /** Put a photo in /public and set its name here. Null = no photo is shown. */
  portrait: { src: 'allan.webp', alt: 'Allan at a cafe table, looking over the top of his glasses with his hands pressed together' } as null | { src: string; alt: string },
  /** Add real profile URLs only, for example { label: 'GitHub', url: 'https://…' }. Empty = nothing is shown. */
  socials: [] as { label: string; url: string }[],
  /** For example 'Open to school and freelance projects'. Null = nothing is shown. */
  availability: null as null | string,
}

export interface RouteInfo { path: string; label: string; title: string; description: string }

export const routes: RouteInfo[] = [
  { path: '/', label: 'Home', title: 'Allan E. Arcilla Jr., creative developer',
    description: 'Portfolio of Allan E. Arcilla Jr., a creative developer in Antipolo City, Philippines. Case studies of Safe Paws, CODEX7, Solo Living Schedule, Echo Atlas and more.' },
  { path: '/work', label: 'Work', title: 'Work | Allan E. Arcilla Jr.',
    description: 'Seven projects by Allan E. Arcilla Jr., from a pet rescue platform to a life-management app.' },
  { path: '/about', label: 'About', title: 'About | Allan E. Arcilla Jr.',
    description: 'Who Allan E. Arcilla Jr. is, how he works, what he has built and what he is learning next.' },
  { path: '/skills', label: 'Skills', title: 'Skills | Allan E. Arcilla Jr.',
    description: 'The languages, frameworks and tools Allan works with, and the project each one was used in.' },
  { path: '/lab', label: 'Lab', title: 'Lab | Allan E. Arcilla Jr.',
    description: 'Small interactive experiments in 3D, type and creative coding.' },
  { path: '/contact', label: 'Contact', title: 'Contact | Allan E. Arcilla Jr.',
    description: 'Write to Allan about a project, a collaboration or an opportunity.' },
]

export const navRoutes = routes.slice(1)

/** Addresses from earlier versions of this site, so old links keep working. */
export const moved: Record<string, string> = {
  '/creator': '/about', '/evolution': '/about', '/arsenal': '/skills', '/archive': '/work', '/laboratory': '/lab', '/connection': '/contact',
  '/archive/safe-paws': '/work/safe-paws', '/archive/codex7': '/work/codex7',
}
