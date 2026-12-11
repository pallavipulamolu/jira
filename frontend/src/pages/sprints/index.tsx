import { ProjectScopedPage } from '@/components/common/project-scoped-page'
import { SprintManager } from '@/components/sprints/sprint-manager'

export default function SprintsPage() {
  return (
    <ProjectScopedPage>
      {(d) => (
        <SprintManager
          projectId={d.project.id}
          sprints={d.sprints}
          tasks={d.tasks}
          members={d.members}
        />
      )}
    </ProjectScopedPage>
  )
}
