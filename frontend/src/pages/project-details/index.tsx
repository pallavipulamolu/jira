import { CalendarClock } from 'lucide-react'
import { useMemo } from 'react'
import { NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import { ProjectSwitcher } from '@/components/projects/project-switcher'
import { ErrorState, PageLoading } from '@/components/common/states'
import { ProjectStatusBadge } from '@/components/common/status-badge'
import { AvatarStack } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import type { ProjectContext } from '@/hooks/use-project-context'
import { useProjectData } from '@/hooks/use-project-data'
import { cn } from '@/lib/utils'
import { daysUntil, formatDate } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

const TABS = [
  'overview',
  'board',
  'list',
  'timeline',
  'calendar',
  'sprints',
  'backlog',
  'issues',
  'team',
  'github',
  'reports',
  'settings',
]
const label = (tab: string) => (tab === 'github' ? 'GitHub' : tab[0].toUpperCase() + tab.slice(1))

export default function ProjectDetailsLayout() {
  const { projectId = '' } = useParams()
  // The board fills the viewport and scrolls per column; every other tab scrolls as a normal page.
  const isBoard = useLocation().pathname.endsWith('/board')
  const data = useProjectData(projectId)
  const sprintStats = useMemo(
    () =>
      data.activeSprint
        ? calcDelivery(data.tasks.filter((t) => t.sprintId === data.activeSprint?.id))
        : null,
    [data.activeSprint, data.tasks],
  )

  if (data.isLoading) return <PageLoading />
  if (data.isError || !data.project)
    return <ErrorState message="This project could not be found." onRetry={data.refetch} />
  const { project, activeSprint } = data
  const context: ProjectContext = { ...data, project }
  const left = activeSprint ? daysUntil(activeSprint.endDate) : 0

  return (
    <div className={cn('flex flex-col gap-3', isBoard ? 'h-full min-h-0' : 'min-h-full')}>
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
        <ProjectMark project={project} className="size-8 text-xs" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg font-semibold leading-tight">{project.name}</h1>
            <ProjectSwitcher currentId={project.id} />
            <ProjectStatusBadge status={project.status} />
            {project.archived && <span className="text-xs text-muted-foreground">Archived</span>}
          </div>
          <p className="text-2xs text-muted-foreground">
            {project.key} · {formatDate(project.startDate, 'MMM d')} →{' '}
            {formatDate(project.endDate, 'MMM d, yyyy')}
          </p>
        </div>
        <AvatarStack members={data.members} max={5} className="ml-1" />
        {activeSprint && sprintStats && (
          <div className="ml-auto flex items-center gap-2.5 rounded-lg border bg-card px-2.5 py-1.5 shadow-card">
            <CalendarClock className="size-4 text-primary" aria-hidden="true" />
            <div className="text-xs leading-tight">
              <p className="font-medium">
                {activeSprint.name}{' '}
                <span className="font-normal text-muted-foreground">
                  · {left < 0 ? `${-left}d overdue` : left === 0 ? 'ends today' : `${left}d left`}
                </span>
              </p>
              <p className="text-2xs text-muted-foreground">
                {sprintStats.completedPoints}/{sprintStats.assignedPoints} pts
              </p>
            </div>
            <Progress
              className="w-20"
              value={sprintStats.deliveryRate}
              label="Current sprint progress"
            />
            <span className="tabular text-xs font-semibold">{sprintStats.deliveryRate}%</span>
          </div>
        )}
      </div>
      <nav
        aria-label="Project"
        className="-mx-3 flex shrink-0 gap-0.5 overflow-x-auto border-b px-3 lg:-mx-4 lg:px-4"
      >
        {TABS.map((tab) => (
          <NavLink
            key={tab}
            to={tab}
            className={({ isActive }) =>
              cn(
                'relative whitespace-nowrap px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                isActive &&
                  'text-primary after:absolute after:inset-x-1.5 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary',
              )
            }
          >
            {label(tab)}
          </NavLink>
        ))}
      </nav>
      <div className={cn('min-w-0 flex-1', isBoard && 'flex min-h-0 flex-col')}>
        <Outlet context={context} />
      </div>
    </div>
  )
}
