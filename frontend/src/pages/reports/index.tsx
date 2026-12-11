import { ProjectScopedPage } from '@/components/common/project-scoped-page'
import { ProjectReport } from '@/components/reports/project-report'

export default function ReportsPage() {
  return (
    <ProjectScopedPage>
      {(d) => (
        <ProjectReport
          project={d.project}
          tasks={d.tasks}
          sprints={d.sprints}
          members={d.members}
        />
      )}
    </ProjectScopedPage>
  )
}
