import { ProjectReport } from '@/components/reports/project-report'
import { useProjectContext } from '@/hooks/use-project-context'

export default function ProjectReportsTab() {
  const { project, tasks, sprints, members } = useProjectContext()
  return <ProjectReport project={project} tasks={tasks} sprints={sprints} members={members} />
}
