import { addDays, isSameDay, parseISO, subDays } from 'date-fns'
import { AlertTriangle, CalendarClock, CalendarDays, CheckCircle2, ListTodo } from 'lucide-react'
import { useMemo } from 'react'
import { ActivityList } from '@/components/common/activity-list'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { EmptyState, ErrorState, PageLoading } from '@/components/common/states'
import { TaskMiniList, SprintPulse } from '@/components/dashboard/work-lists'
import { CommitList } from '@/components/github/activity-tables'
import { MockDataBanner } from '@/components/github/mock-banner'
import { CompletionChart } from '@/components/reports/charts'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CURRENT_USER_ID } from '@/constants'
import {
  useActivity,
  useCommits,
  useMembers,
  useProjects,
  useSprints,
  useTasks,
} from '@/hooks/use-data'
import { buildWeeklyCompletion } from '@/utils/analytics'
import { today } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

export default function MyWorkPage() {
  const tasks = useTasks()
  const projects = useProjects()
  const sprints = useSprints()
  const members = useMembers()
  const commits = useCommits()
  const activity = useActivity()
  const queries = [tasks, projects, sprints, members]

  const mine = useMemo(
    () => (tasks.data ?? []).filter((t) => t.assigneeId === CURRENT_USER_ID),
    [tasks.data],
  )

  if (queries.some((q) => q.isLoading)) return <PageLoading />
  if (queries.some((q) => q.isError))
    return <ErrorState onRetry={() => queries.forEach((q) => void q.refetch())} />

  const now = today()
  const open = mine.filter((t) => t.status !== 'done')
  const due = (t: (typeof mine)[number]) => (t.dueDate ? parseISO(t.dueDate) : null)
  const byDue = (a: (typeof mine)[number], b: (typeof mine)[number]) =>
    (a.dueDate ?? '9').localeCompare(b.dueDate ?? '9')
  const dueToday = open.filter((t) => {
    const d = due(t)
    return d && isSameDay(d, now)
  })
  const overdue = open
    .filter((t) => {
      const d = due(t)
      return d && d < now && !isSameDay(d, now)
    })
    .sort(byDue)
  const upcoming = open
    .filter((t) => {
      const d = due(t)
      return d && d > now && d <= addDays(now, 7) && !isSameDay(d, now)
    })
    .sort(byDue)
  const weekAgo = subDays(now, 7).toISOString()
  const doneWeek = mine.filter(
    (t) => t.status === 'done' && t.completedAt && t.completedAt >= weekAgo,
  )
  const activeSprints = (sprints.data ?? []).filter(
    (s) => s.status === 'active' && mine.some((t) => t.sprintId === s.id),
  )
  const sprintIds = new Set(activeSprints.map((s) => s.id))
  const sprintStats = calcDelivery(mine.filter((t) => t.sprintId && sprintIds.has(t.sprintId)))
  const projectList = projects.data ?? []
  const myCommits = (commits.data ?? []).filter((c) => c.authorId === CURRENT_USER_ID)

  if (mine.length === 0)
    return (
      <EmptyState
        title="Nothing assigned to you"
        description="Tasks assigned to you will show up here."
      />
    )

  const tab = (value: string, list: typeof mine, empty: string) => (
    <TabsContent value={value} className="mt-0 max-h-72 overflow-y-auto">
      <TaskMiniList tasks={list} projects={projectList} empty={empty} limit={50} />
    </TabsContent>
  )

  return (
    <div className="space-y-3">
      <StatStrip cols="xl:grid-cols-5">
        <StatTile
          icon={ListTodo}
          label="Open tasks"
          value={open.length}
          tone="primary"
          hint={`${open.reduce((s, t) => s + t.storyPoints, 0)} story points`}
        />
        <StatTile icon={CalendarDays} label="Due today" value={dueToday.length} tone="info" />
        <StatTile
          icon={AlertTriangle}
          label="Overdue"
          value={overdue.length}
          tone={overdue.length ? 'danger' : 'neutral'}
        />
        <StatTile
          icon={CalendarClock}
          label="Due this week"
          value={upcoming.length}
          tone="warning"
        />
        <StatTile
          icon={CheckCircle2}
          label="Done (7 days)"
          value={doneWeek.length}
          tone="success"
          hint={`${doneWeek.reduce((s, t) => s + t.storyPoints, 0)} pts`}
        />
      </StatStrip>

      <div className="grid gap-3 lg:grid-cols-12">
        <Panel className="lg:col-span-7" title="My tasks" flush>
          <Tabs defaultValue={overdue.length ? 'overdue' : dueToday.length ? 'today' : 'all'}>
            <div className="px-3 pt-2.5">
              <TabsList>
                <TabsTrigger value="today">Today ({dueToday.length})</TabsTrigger>
                <TabsTrigger value="overdue">Overdue ({overdue.length})</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
                <TabsTrigger value="all">All ({open.length})</TabsTrigger>
              </TabsList>
            </div>
            <div className="mt-2 border-t" />
            {tab('today', dueToday, 'Nothing due today.')}
            {tab('overdue', overdue, 'No overdue tasks. Nice.')}
            {tab('upcoming', upcoming, 'No deadlines in the next 7 days.')}
            {tab('all', [...open].sort(byDue), 'No open tasks.')}
          </Tabs>
        </Panel>
        <div className="space-y-3 lg:col-span-5">
          <Panel title="Weekly progress" description="Story points delivered">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Progress
                  value={sprintStats.deliveryRate}
                  tone="success"
                  label="My sprint delivery"
                  className="h-2"
                />
                <span className="tabular text-sm font-semibold">{sprintStats.deliveryRate}%</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {sprintStats.completedPoints}/{sprintStats.assignedPoints} pts in{' '}
                {activeSprints.map((s) => s.name).join(', ') || 'no active sprint'}
              </p>
              <CompletionChart data={buildWeeklyCompletion(mine, 7)} height={110} />
            </div>
          </Panel>
          <Panel title="Current sprint" flush>
            <SprintPulse sprints={activeSprints} tasks={mine} projects={projectList} />
          </Panel>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="My activity">
          <ActivityList
            entries={(activity.data ?? []).filter((a) => a.actorId === CURRENT_USER_ID)}
            members={members.data ?? []}
            limit={5}
          />
        </Panel>
        <Panel
          title="Recent GitHub activity"
          description="Demo data, not live repository activity"
          flush
        >
          <div className="p-2.5">
            <MockDataBanner />
          </div>
          <CommitList commits={myCommits.slice(0, 4)} members={members.data ?? []} />
        </Panel>
      </div>
    </div>
  )
}
