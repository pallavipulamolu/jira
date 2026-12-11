import { BoardView } from '@/components/tasks/board-view'
import { useProjectContext } from '@/hooks/use-project-context'

export default function ProjectBoardTab() {
  const { project, tasks, sprints, members } = useProjectContext()
  // Keyed by project: opening a board (or switching project) mounts fresh, so the entrance animation runs once.
  return (
    <BoardView
      key={project.id}
      projectId={project.id}
      tasks={tasks}
      sprints={sprints}
      members={members}
    />
  )
}
