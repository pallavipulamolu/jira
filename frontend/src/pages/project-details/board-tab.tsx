import { BoardView } from '@/components/tasks/board-view'
import { useProjectContext } from '@/hooks/use-project-context'

export default function ProjectBoardTab() {
  const { project, tasks, sprints, members } = useProjectContext()
  return <BoardView projectId={project.id} tasks={tasks} sprints={sprints} members={members} />
}
