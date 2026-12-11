import { AlertOctagon, Bug, CheckCircle2, Clock } from 'lucide-react'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Segmented } from '@/components/common/segmented'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { TaskDrawer } from '@/components/tasks/task-drawer'
import { TaskTable } from '@/components/tasks/task-table'
import { Button } from '@/components/ui/button'
import { useUpdateTask } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { useTaskDrawer } from '@/hooks/use-task-drawer'
import type { Task } from '@/types'
import { today } from '@/utils/format'

type Scope = 'all' | 'bugs' | 'severe' | 'resolved'

/** An "issue" is a bug-labelled task or any critical/high priority task. */
const isIssue = (t: Task): boolean =>
  t.labels.includes('bug') || t.priority === 'critical' || t.priority === 'high'

export default function IssuesPage() {
  const { tasks, sprints, members } = useProjectContext()
  const update = useUpdateTask()
  const drawer = useTaskDrawer(tasks)
  const [scope, setScope] = useState<Scope>('all')
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  const issues = useMemo(() => tasks.filter(isIssue), [tasks])
  const unresolved = issues.filter((t) => t.status !== 'done')
  const scoped = useMemo(() => {
    const list = scope === 'resolved' ? issues.filter((t) => t.status === 'done') : unresolved
    return applyTaskFilters(
      scope === 'bugs'
        ? list.filter((t) => t.labels.includes('bug'))
        : scope === 'severe'
          ? list.filter((t) => t.priority === 'critical' || t.priority === 'high')
          : list,
      filters,
    )
  }, [issues, unresolved, scope, filters])
  const avgAge = unresolved.length
    ? Math.round(
        unresolved.reduce(
          (s, t) => s + differenceInCalendarDays(today(), parseISO(t.createdAt)),
          0,
        ) / unresolved.length,
      )
    : 0

  return (
    <div className="space-y-3">
      <StatStrip cols="xl:grid-cols-4">
        <StatTile
          icon={AlertOctagon}
          label="Open issues"
          value={unresolved.length}
          tone={unresolved.length ? 'warning' : 'success'}
          hint="Bugs and high-severity tasks"
        />
        <StatTile
          icon={AlertOctagon}
          label="Critical"
          value={unresolved.filter((t) => t.priority === 'critical').length}
          tone="danger"
        />
        <StatTile
          icon={Bug}
          label="Open bugs"
          value={unresolved.filter((t) => t.labels.includes('bug')).length}
          tone="info"
        />
        <StatTile
          icon={Clock}
          label="Avg. age (days)"
          value={avgAge}
          tone="neutral"
          hint={`${issues.length - unresolved.length} resolved`}
        />
      </StatStrip>
      <Toolbar>
        <Segmented<Scope>
          label="Issue scope"
          value={scope}
          onChange={setScope}
          options={[
            { value: 'all', label: 'Open' },
            { value: 'bugs', label: 'Bugs' },
            { value: 'severe', label: 'Critical & High' },
            { value: 'resolved', label: 'Resolved' },
          ]}
        />
        <TaskFilters value={filters} onChange={setFilters} members={members} hideStatus />
        <ToolbarSpacer />
        <span className="tabular text-xs text-muted-foreground">{scoped.length} shown</span>
      </Toolbar>
      <Panel flush>
        <TaskTable
          tasks={scoped}
          members={members}
          sprints={sprints}
          onOpen={drawer.open}
          actionLabel="Action"
          renderAction={(task) =>
            task.status === 'done' ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => update.mutate({ id: task.id, patch: { status: 'todo' } })}
              >
                Reopen
              </Button>
            ) : (
              <Button
                size="sm"
                variant="soft"
                onClick={() => update.mutate({ id: task.id, patch: { status: 'done' } })}
              >
                <CheckCircle2 />
                Resolve
              </Button>
            )
          }
        />
      </Panel>
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
    </div>
  )
}
