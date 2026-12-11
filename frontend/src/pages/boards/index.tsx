import { ProjectScopedPage } from '@/components/common/project-scoped-page'
import { BoardView } from '@/components/tasks/board-view'

export default function BoardsPage() {
  return (
    <ProjectScopedPage fill>
      {(d) => (
        <BoardView
          projectId={d.project.id}
          tasks={d.tasks}
          sprints={d.sprints}
          members={d.members}
        />
      )}
    </ProjectScopedPage>
  )
}
