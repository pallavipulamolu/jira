import { useOutletContext } from 'react-router-dom'
import type { ProjectData } from '@/hooks/use-project-data'

/** Data shared by all project workspace tabs via the layout's <Outlet context>. */
export type ProjectContext = Omit<ProjectData, 'project'> & {
  project: NonNullable<ProjectData['project']>
}

export const useProjectContext = () => useOutletContext<ProjectContext>()
