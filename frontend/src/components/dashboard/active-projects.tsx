import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import { ProjectStatusBadge } from '@/components/common/status-badge'
import { EmptyState } from '@/components/common/states'
import { AvatarStack } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import type { Member, Project, Task } from '@/types'
import { calcDelivery } from '@/utils/performance'

export function ActiveProjectsTable({
  projects,
  members,
  tasks,
}: {
  projects: Project[]
  members: Member[]
  tasks: Task[]
}) {
  if (projects.length === 0) return <EmptyState title="No active projects" className="m-3" />
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[520px]">
        <thead>
          <tr>
            <th>Project</th>
            <th>Status</th>
            <th className="w-40">Progress</th>
            <th>Team</th>
            <th className="w-20" />
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const rate = calcDelivery(tasks.filter((t) => t.projectId === project.id)).deliveryRate
            return (
              <tr key={project.id}>
                <td>
                  <Link
                    to={`/projects/${project.id}/overview`}
                    className="flex items-center gap-2 font-medium hover:text-primary"
                  >
                    <ProjectMark project={project} />
                    {project.name}
                  </Link>
                </td>
                <td>
                  <ProjectStatusBadge status={project.status} />
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <Progress value={rate} label={`${project.name} progress`} />
                    <span className="tabular w-8 text-right text-xs">{rate}%</span>
                  </div>
                </td>
                <td>
                  <AvatarStack
                    members={members.filter((m) => project.memberIds.includes(m.id))}
                    max={3}
                  />
                </td>
                <td className="text-right">
                  <Button asChild variant="soft" size="sm">
                    <Link to={`/projects/${project.id}/board`}>
                      Board
                      <ArrowRight />
                    </Link>
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
