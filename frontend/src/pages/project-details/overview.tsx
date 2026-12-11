import { AlertTriangle, CheckCircle2, Eye, ListTodo, Loader, Flag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActivityList } from '@/components/common/activity-list'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { SprintStatusBadge } from '@/components/common/status-badge'
import { TaskMiniList } from '@/components/dashboard/work-lists'
import { DeveloperPerformanceTable } from '@/components/reports/developer-performance'
import { BurndownChart, StatusDonut, WorkloadChart } from '@/components/reports/charts'
import { Progress } from '@/components/ui/progress'
import { useActivity, useCommits, useMilestones, usePullRequests } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { buildBurndown, buildWorkload, statusDistribution } from '@/utils/analytics'
import { daysUntil, formatDate } from '@/utils/format'
import { buildDeveloperReports, calcDelivery } from '@/utils/performance'

export default function ProjectOverviewPage() {
  const { project, tasks, projects, members, allMembers, activeSprint } = useProjectContext()
  const activity = useActivity(project.id).data ?? []
  const commits = useCommits(project.id).data ?? []
  const prs = usePullRequests(project.id).data ?? []
  const milestones = (useMilestones(project.id).data ?? [])
    .filter((m) => daysUntil(m.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  const sprintTasks = activeSprint ? tasks.filter((t) => t.sprintId === activeSprint.id) : []
  const sprintStats = calcDelivery(sprintTasks)
  const open = tasks.filter((t) => t.status !== 'done')
  const overdue = open.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0)
  const upcoming = open
    .filter((t) => t.dueDate && daysUntil(t.dueDate) >= 0 && daysUntil(t.dueDate) <= 7)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
  const base = `/projects/${project.id}`

  return (
    <div className="space-y-3">
      <StatStrip cols="xl:grid-cols-6">
        <StatTile icon={ListTodo} label="Total tasks" value={tasks.length} tone="neutral" />
        <StatTile
          icon={Loader}
          label="In progress"
          value={tasks.filter((t) => t.status === 'in_progress').length}
          tone="info"
        />
        <StatTile
          icon={Eye}
          label="In review"
          value={tasks.filter((t) => t.status === 'in_review').length}
          tone="warning"
        />
        <StatTile
          icon={CheckCircle2}
          label="Done"
          value={tasks.filter((t) => t.status === 'done').length}
          tone="success"
        />
        <StatTile
          icon={AlertTriangle}
          label="Overdue"
          value={overdue.length}
          tone={overdue.length ? 'danger' : 'neutral'}
        />
        <StatTile
          icon={Flag}
          label="Next milestone"
          value={milestones[0] ? `${daysUntil(milestones[0].date)}d` : '—'}
          tone="primary"
          hint={milestones[0]?.name ?? 'None scheduled'}
        />
      </StatStrip>

      <div className="grid gap-3 lg:grid-cols-12">
        <Panel
          className="lg:col-span-4"
          title="Current sprint"
          actions={activeSprint && <SprintStatusBadge status="active" />}
        >
          {activeSprint ? (
            <div className="space-y-2">
              <Link to={`${base}/sprints`} className="text-sm font-semibold hover:text-primary">
                {activeSprint.name}
              </Link>
              <p className="text-xs text-muted-foreground">{activeSprint.goal}</p>
              <p className="text-2xs text-muted-foreground">
                {formatDate(activeSprint.startDate)} – {formatDate(activeSprint.endDate)}
              </p>
              <Progress
                value={sprintStats.deliveryRate}
                label="Sprint progress"
                tone={sprintStats.deliveryRate >= 70 ? 'success' : 'primary'}
              />
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                {[
                  ['Points', `${sprintStats.completedPoints}/${sprintStats.assignedPoints}`],
                  ['Tasks', `${sprintStats.tasksCompleted}/${sprintStats.tasksAssigned}`],
                  ['Delivery', `${sprintStats.deliveryRate}%`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-md bg-muted/60 py-1">
                    <p className="tabular text-sm font-semibold">{v}</p>
                    <p className="text-2xs text-muted-foreground">{k}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No active sprint.{' '}
              <Link to={`${base}/sprints`} className="font-medium text-primary hover:underline">
                Plan one
              </Link>
              .
            </p>
          )}
        </Panel>
        <Panel
          className="lg:col-span-8"
          title={activeSprint ? `Burndown · ${activeSprint.name}` : 'Sprint burndown'}
        >
          {activeSprint ? (
            <BurndownChart data={buildBurndown(activeSprint, tasks)} height={170} />
          ) : (
            <p className="py-8 text-center text-xs text-muted-foreground">
              Start a sprint to see its burndown.
            </p>
          )}
        </Panel>
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <Panel
          className="lg:col-span-8"
          title="Team performance"
          description="Delivery by story points. Commits and PRs are separate GitHub activity (demo data)."
          flush
        >
          <DeveloperPerformanceTable
            reports={buildDeveloperReports(
              members,
              activeSprint ? sprintTasks : tasks,
              commits,
              prs,
            )}
          />
        </Panel>
        <Panel
          className="lg:col-span-4"
          title="Status distribution"
          bodyClassName="flex items-center"
        >
          <StatusDonut data={statusDistribution(tasks)} height={130} />
        </Panel>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Panel title="Workload">
          <WorkloadChart data={buildWorkload(members, tasks)} height={170} />
        </Panel>
        <Panel title="Upcoming deadlines" flush>
          <TaskMiniList
            tasks={[...overdue, ...upcoming]}
            projects={projects}
            empty="No overdue or upcoming tasks."
            limit={6}
          />
        </Panel>
        <Panel title="Recent activity">
          <ActivityList entries={activity} members={allMembers} limit={5} />
        </Panel>
      </div>
    </div>
  )
}
