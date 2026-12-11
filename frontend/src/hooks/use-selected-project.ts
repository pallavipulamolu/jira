import { useSearchParams } from 'react-router-dom'
import { useProjects } from '@/hooks/use-data'

/** Project picker state kept in the URL (?project=) for pages that are not project-scoped. */
export function useSelectedProject() {
  const [params, setParams] = useSearchParams()
  const projects = (useProjects().data ?? []).filter((project) => !project.archived)
  const selected = projects.find((project) => project.id === params.get('project')) ?? projects[0]
  const select = (id: string) => setParams({ project: id }, { replace: true })
  return { projects, selected, select }
}
