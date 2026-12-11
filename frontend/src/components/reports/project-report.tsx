import { Activity, CheckCircle2, GitMerge, Layers, Repeat, Target } from 'lucide-react'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { MockDataBanner } from '@/components/github/mock-banner'
import { useCommits, usePullRequests } from '@/hooks/use-data'
import type { Member, Project, Sprint, Task } from '@/types'
import {
  buildBurndown,
  buildDailyActivity,
  buildVelocity,
  buildWeeklyCompletion,
  buildWorkload,
  completionRate,
} from '@/utils/analytics'
import { buildDeveloperReports, sprintDeliveryRate } from '@/utils/performance'
import {
  ActivityChart,
  BurndownChart,
  CarryOverChart,
  CompletionChart,
  VelocityChart,
  WorkloadChart,
} from './charts'
import { DeveloperPerformanceTable } from './developer-performance'

interface Props {
  project: Project
  tasks: Task[]
  sprints: Sprint[]
  members: Member[]
}

export function ProjectReport({ project, tasks, sprints, members }: Props) {
  const commits = useCommits(project.id).data ?? []
  const prs = usePullRequests(project.id).data ?? []
  const active = sprints.find((s) => s.status === 'active')
  const velocity = buildVelocity(sprints, tasks)
  const completed = sprints.filter((s) => s.status === 'completed')
  const avgVelocity =
    completed.length === 0
      ? 0
      : Math.round(completed.reduce((s, sp) => s + (sp.completedPoints ?? 0), 0) / completed.length)
  const sprintTasks = active ? tasks.filter((t) => t.sprintId === active.id) : tasks
  const reports = buildDeveloperReports(members, sprintTasks, commits, prs)
  const carried = completed.reduce((s, sp) => s + (sp.carriedOverCount ?? 0), 0)

  return (
    <div className="space-y-3">
      <StatStrip cols="xl:grid-cols-6">
        <StatTile
          icon={CheckCircle2}
          label="Task completion"
          value={`${completionRate(sprintTasks)}%`}
          tone="success"
          meter={completionRate(sprintTasks)}
          hint={active ? active.name : 'All tasks'}
        />
        <StatTile
          icon={Target}
          label="Sprint delivery"
          value={active ? `${sprintDeliveryRate(active, tasks)}%` : '—'}
          tone="primary"
          hint="Points delivered / planned"
        />
        <StatTile
          icon={Layers}
          label="Avg. velocity"
          value={`${avgVelocity} pts`}
          tone="info"
          hint={`${completed.length} completed sprints`}
        />
        <StatTile
          icon={Repeat}
          label="Carried over"
          value={carried}
          tone="warning"
          hint="Tasks, completed sprints"
        />
        <StatTile
          icon={Activity}
          label="Commits"
          value={commits.length}
          tone="neutral"
          hint="GitHub activity · demo"
        />
        <StatTile
          icon={GitMerge}
          label="Merged PRs"
          value={prs.filter((p) => p.status === 'merged').length}
          tone="neutral"
          hint="GitHub activity · demo"
        />
      </StatStrip>

      <Panel
        title="Developer performance"
        description="Delivery = completed story points / assigned. GitHub activity is shown separately and never changes the delivery percentage."
        flush
      >
        <DeveloperPerformanceTable reports={reports} />
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        <Panel title="Sprint velocity" description="Planned vs completed points">
          <VelocityChart data={velocity} />
        </Panel>
        <Panel title={active ? `Burndown · ${active.name}` : 'Sprint burndown'}>
          {active ? (
            <BurndownChart data={buildBurndown(active, tasks)} />
          ) : (
            <p className="py-10 text-center text-xs text-muted-foreground">No active sprint.</p>
          )}
        </Panel>
        <Panel title="Weekly performance" description="Tasks completed per day, last 14 days">
          <CompletionChart data={buildWeeklyCompletion(tasks, 14)} />
        </Panel>
        <Panel title="Workload distribution" description="Story points by assignee and status">
          <WorkloadChart data={buildWorkload(members, tasks)} />
        </Panel>
        <Panel title="Carried-over tasks" description="Moved to the next sprint at completion">
          <CarryOverChart data={velocity} />
        </Panel>
        <Panel title="Commits & pull requests" description="Last 7 days · GitHub activity (demo)">
          <ActivityChart data={buildDailyActivity(commits, prs)} />
        </Panel>
      </div>
      <MockDataBanner />
    </div>
  )
}
