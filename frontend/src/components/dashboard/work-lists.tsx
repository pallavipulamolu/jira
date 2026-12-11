import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/states'
import { StatusDot } from '@/components/common/status-badge'
import { PriorityIcon } from '@/components/common/priority-icon'
import { Progress } from '@/components/ui/progress'
import { DueDate } from '@/components/tasks/task-meta'
import { cn } from '@/lib/utils'
import type { Project, Sprint, Task } from '@/types'
import { daysUntil, formatDate } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

export function TaskMiniList({
  tasks,
  projects,
  empty,
  limit = 5,
}: {
  tasks: Task[]
  projects: Project[]
  empty: string
  limit?: number
}) {
  if (tasks.length === 0)
    return <p className="px-3 py-4 text-center text-xs text-muted-foreground">{empty}</p>
  return (
    <ul className="divide-y">
      {tasks.slice(0, limit).map((task) => (
        <li key={task.id}>
          <Link
            to={`/projects/${task.projectId}/board?task=${task.id}`}
            className="flex items-center gap-2 px-3 py-1.5 text-sm transition-colors hover:bg-accent/50"
          >
            <StatusDot status={task.status} />
            <span className="font-mono text-2xs text-muted-foreground">{task.key}</span>
            <span className="min-w-0 flex-1 truncate">{task.title}</span>
            <span className="hidden text-2xs text-muted-foreground sm:inline">
              {projects.find((p) => p.id === task.projectId)?.key}
            </span>
            <PriorityIcon priority={task.priority} />
            <DueDate task={task} className="w-14 justify-end" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Current sprint information and upcoming deadlines for every active sprint. */
export function SprintPulse({
  sprints,
  tasks,
  projects,
}: {
  sprints: Sprint[]
  tasks: Task[]
  projects: Project[]
}) {
  const active = sprints
    .filter((s) => s.status === 'active')
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
  const upcoming = sprints
    .filter((s) => s.status === 'planned')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 2)
  if (active.length === 0 && upcoming.length === 0)
    return <EmptyState title="No active sprints" className="m-3" />
  return (
    <ul className="divide-y">
      {[...active, ...upcoming].map((sprint) => {
        const project = projects.find((p) => p.id === sprint.projectId)
        const stats = calcDelivery(tasks.filter((t) => t.sprintId === sprint.id))
        const left = daysUntil(sprint.endDate)
        const isActive = sprint.status === 'active'
        return (
          <li key={sprint.id} className="px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <Link
                to={`/projects/${sprint.projectId}/sprints`}
                className="group flex min-w-0 items-center gap-1 text-sm font-medium hover:text-primary"
              >
                <span className="truncate">
                  {project?.name} · {sprint.name}
                </span>
                <ArrowUpRight
                  className="size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </Link>
              <span
                className={cn(
                  'shrink-0 text-2xs font-medium',
                  !isActive
                    ? 'text-muted-foreground'
                    : left <= 1
                      ? 'text-status-critical'
                      : 'text-status-review',
                )}
              >
                {isActive
                  ? left < 0
                    ? `${-left}d overdue`
                    : left === 0
                      ? 'Ends today'
                      : `${left}d left`
                  : `Starts ${formatDate(sprint.startDate)}`}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">{sprint.goal}</p>
            {isActive && (
              <div className="mt-1.5 flex items-center gap-2">
                <Progress
                  value={stats.deliveryRate}
                  tone={stats.deliveryRate >= 70 ? 'success' : 'primary'}
                  label={`${sprint.name} progress`}
                />
                <span className="tabular w-16 shrink-0 text-right text-2xs text-muted-foreground">
                  {stats.completedPoints}/{stats.assignedPoints} pts
                </span>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
