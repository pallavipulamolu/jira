import { SprintManager } from '@/components/sprints/sprint-manager'
import { useProjectContext } from '@/hooks/use-project-context'

export default function ProjectSprintsTab() {
  const { project, tasks, sprints, members } = useProjectContext()
  return <SprintManager projectId={project.id} sprints={sprints} tasks={tasks} members={members} />
}
