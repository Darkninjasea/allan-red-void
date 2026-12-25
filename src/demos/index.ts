import { lazy } from 'react'
import type { ProjectSlug } from '@/data/projects'

/** Small working versions made for this portfolio, with sample data. Projects without one show their real screens. */
export const demos: Partial<Record<ProjectSlug, React.LazyExoticComponent<React.ComponentType<{ auto?: boolean }>>>> = {
  'safe-paws': lazy(() => import('./SafePawsDemo')),
  codex7: lazy(() => import('./Codex7Demo')),
}
