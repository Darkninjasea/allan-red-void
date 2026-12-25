export interface Tech { name: string; note: string; usedIn: ('Safe Paws' | 'CODEX7' | 'This site')[]; exploring?: boolean }

export const skills: { id: string; name: string; tech: Tech[] }[] = [
  { id: 'frontend', name: 'Front end', tech: [
    { name: 'HTML', note: 'Structure and meaning.', usedIn: ['Safe Paws', 'CODEX7', 'This site'] },
    { name: 'CSS', note: 'Layout and type.', usedIn: ['Safe Paws', 'CODEX7', 'This site'] },
    { name: 'JavaScript', note: 'Everything that responds.', usedIn: ['Safe Paws', 'CODEX7', 'This site'] },
  ] },
  { id: 'backend', name: 'Back end', tech: [
    { name: 'PHP', note: 'Server logic for the rescue platform.', usedIn: ['Safe Paws'] },
    { name: 'Node.js', note: 'JavaScript on the server.', usedIn: ['CODEX7'] },
    { name: 'Express.js', note: 'Routes for the library REST API.', usedIn: ['CODEX7'] },
  ] },
  { id: 'database', name: 'Database', tech: [
    { name: 'MySQL', note: 'Animals, adoptions, books and loans.', usedIn: ['Safe Paws', 'CODEX7'] },
  ] },
  { id: 'creative', name: 'Creative', tech: [
    { name: 'GSAP', note: 'Animation timelines.', usedIn: ['This site'], exploring: true },
    { name: 'Three.js', note: 'The 3D mask in the lab.', usedIn: ['This site'], exploring: true },
    { name: 'Framer Motion', note: 'Animation for component interfaces.', usedIn: [], exploring: true },
    { name: 'Blender', note: 'Modelling and rendering in 3D.', usedIn: [], exploring: true },
  ] },
  { id: 'tools', name: 'Tools', tech: [
    { name: 'Visual Studio Code', note: 'Where the code is written.', usedIn: [] },
    { name: 'XAMPP', note: 'PHP and MySQL on my own machine.', usedIn: [] },
    { name: 'npm', note: 'Packages and scripts.', usedIn: ['CODEX7', 'This site'] },
  ] },
]

export const nextTech = [
  { name: 'React', note: 'This site is built from React components, so its source code is where I start.' },
  { name: 'TypeScript', note: 'JavaScript that checks itself before the visitor does.' },
  { name: 'Shaders', note: 'Small graphics programs, for more control over 3D surfaces.' },
]
