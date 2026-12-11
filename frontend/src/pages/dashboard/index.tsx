import { CheckCircle2, FolderKanban, ListTodo, Loader, Rocket, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState, PageLoading } from '@/components/common/states'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { ActiveProjectsTable } from '@/components/dashboard/active-projects'
import { ActivityTabs } from '@/components/dashboard/activity-tabs'
import { SprintPulse, TaskMiniList } from '@/components/dashboard/work-lists'
import {
  BurndownChart,
  CompletionChart,
  StatusDonut,
  WorkloadChart,
} from '@/components/reports/charts'
import { Select } from '@/components/ui/select'
import {
  useActivity,
  useCommits,
  useMembers,
  useProjects,
  useSprints,
  useTasks,
} from '@/hooks/use-data'
import {
  buildBurndown,
  buildWeeklyCompletion,
  buildWorkload,
  statusDistribution,
  weeklyCompletionTrend,
} from '@/utils/analytics'
import { daysUntil } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

export default function DashboardPage() {
  const projects = useProjects()
  const tasks = useTasks()
  const sprints = useSprints()
  const members = useMembers()
  const activity = useActivity()
  const commits = useCommits()
  const [burnProject, setBurnProject] = useState('')

  const queries = [projects, tasks, sprints, members, activity, commits]
  const live = useMemo(() => (projects.data ?? []).filter((p) => !p.archived), [projects.data])
  const liveIds = useMemo(() => new Set(live.map((p) => p.id)), [live])
  const allTasks = useMemo(
    () => (tasks.data ?? []).filter((t) => liveIds.has(t.projectId)),
    [tasks.data, liveIds],
  )
  const allSprints = useMemo(
    () => (sprints.data ?? []).filter((s) => liveIds.has(s.projectId)),
    [sprints.data, liveIds],
  )

  if (queries.some((q) => q.isLoading)) return <PageLoading />
  if (queries.some((q) => q.isError))
    return <ErrorState onRetry={() => queries.forEach((q) => void q.refetch())} />

  const delivery = calcDelivery(allTasks)
  const activeSprints = allSprints.filter((s) => s.status === 'active')
  const burnSprint = activeSprints.find((s) => s.projectId === burnProject) ?? activeSprints[0]
  const open = allTasks.filter((t) => t.status !== 'done')
  const overdue = open
    .filter((t) => t.dueDate && daysUntil(t.dueDate) < 0)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
  const upcoming = open
    .filter((t) => t.dueDate && daysUntil(t.dueDate) >= 0 && daysUntil(t.dueDate) <= 7)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
  const activeProjects = live.filter((p) => p.status === 'active')
  const trend = weeklyCompletionTrend(allTasks)

  return (
    <div className="space-y-3">
      <StatStrip>
        <StatTile
          icon={FolderKanban}
          label="Total projects"
          value={live.length}
          tone="primary"
          hint={`${live.filter((p) => p.status === 'planning').length} in planning`}
        />
        <StatTile
          icon={Rocket}
          label="Active projects"
          value={activeProjects.length}
          tone="success"
          meter={live.length ? (activeProjects.length / live.length) * 100 : 0}
        />
        <StatTile
          icon={ListTodo}
          label="Total tasks"
          value={allTasks.length}
          tone="neutral"
          hint={`${open.length} open`}
        />
        <StatTile
          icon={CheckCircle2}
          label="Completed"
          value={delivery.tasksCompleted}
          tone="success"
          trend={{ delta: trend, suffix: ' wk' }}
        />
        <StatTile
          icon={Loader}
          label="In progress"
          value={allTasks.filter((t) => t.status === 'in_progress').length}
          tone="info"
          hint={`${allTasks.filter((t) => t.status === 'in_review').length} in review`}
        />
        <StatTile
          icon={TrendingUp}
          label="Team productivity"
          value={`${delivery.deliveryRate}%`}
          tone="primary"
          meter={delivery.deliveryRate}
          hint="Points delivered / assigned"
        />
      </StatStrip>

      <div className="grid gap-3 lg:grid-cols-12">
        <Panel
          className="lg:col-span-8"
          title={burnSprint ? `Sprint burndown · ${burnSprint.name}` : 'Sprint burndown'}
          actions={
            activeSprints.length > 1 && (
              <Select
                size="sm"
                aria-label="Burndown project"
                className="w-40"
                value={burnSprint?.projectId ?? ''}
                onValueChange={setBurnProject}
                options={activeSprints.map((s) => ({
                  value: s.projectId,
                  label: live.find((p) => p.id === s.projectId)?.name ?? s.name,
                }))}
              />
            )
          }
        >
          {burnSprint ? (
            <BurndownChart data={buildBurndown(burnSprint, allTasks)} height={200} />
          ) : (
            <p className="py-10 text-center text-xs text-muted-foreground">
              No active sprint to chart.
            </p>
          )}
        </Panel>
        <Panel
          className="lg:col-span-4"
          title="Current sprints"
          flush
          actions={
            <Link to="/sprints" className="text-xs font-medium text-primary hover:underline">
              Manage
            </Link>
          }
        >
          <SprintPulse sprints={allSprints} tasks={allTasks} projects={live} />
        </Panel>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Panel title="Team workload" description="Story points by status">
          <WorkloadChart data={buildWorkload(members.data ?? [], allTasks)} height={190} />
        </Panel>
        <Panel title="Weekly task completion" description="Last 14 days">
          <CompletionChart data={buildWeeklyCompletion(allTasks, 14)} height={190} />
        </Panel>
        <Panel
          title="Progress distribution"
          description="All tasks by status"
          className="md:col-span-2 lg:col-span-1"
          bodyClassName="flex items-center"
        >
          <StatusDonut data={statusDistribution(allTasks)} />
        </Panel>
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          title="Active projects"
          flush
          actions={
            <Link to="/projects" className="text-xs font-medium text-primary hover:underline">
              All projects
            </Link>
          }
        >
          <ActiveProjectsTable
            projects={activeProjects}
            members={members.data ?? []}
            tasks={allTasks}
          />
        </Panel>
        <Panel className="lg:col-span-5" title="Recent activity" flush>
          <ActivityTabs
            activity={(activity.data ?? []).filter((a) => liveIds.has(a.projectId))}
            commits={commits.data ?? []}
            members={members.data ?? []}
          />
        </Panel>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Panel title={`Overdue tasks${overdue.length ? ` · ${overdue.length}` : ''}`} flush>
          <TaskMiniList tasks={overdue} projects={live} empty="Nothing overdue. Nice." />
        </Panel>
        <Panel
          title={`Due in the next 7 days${upcoming.length ? ` · ${upcoming.length}` : ''}`}
          flush
        >
          <TaskMiniList tasks={upcoming} projects={live} empty="No upcoming deadlines this week." />
        </Panel>
      </div>
    </div>
  )
}
