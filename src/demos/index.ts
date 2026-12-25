import { lazy } from 'react'
import type { ProjectSlug } from '@/data/projects'

/** Small working versions made for this portfolio, with sample data. */
export const demos: Record<ProjectSlug, React.LazyExoticComponent<React.ComponentType<{ auto?: boolean }>>> = {
  'safe-paws': lazy(() => import('./SafePawsDemo')),
  codex7: lazy(() => import('./Codex7Demo')),
}
