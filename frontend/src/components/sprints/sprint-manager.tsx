import { CalendarDays, CheckCircle2, Play, Plus, Repeat, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Panel } from '@/components/common/panel'
import { EmptyState } from '@/components/common/states'
import { SprintStatusBadge, TaskStatusBadge } from '@/components/common/status-badge'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { PriorityIcon } from '@/components/common/priority-icon'
import { BurndownChart } from '@/components/reports/charts'
import { PointsPill } from '@/components/tasks/task-meta'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { useAssignTaskToSprint, useStartSprint, useUpdateTask } from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import type { Member, Sprint, Task, TaskStatus } from '@/types'
import { buildBurndown } from '@/utils/analytics'
import { daysUntil, formatDate } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'
import { TASK_STATUSES } from '@/constants'
import { CompleteSprintDialog } from './complete-sprint-dialog'
import { SprintFormDialog } from './sprint-form-dialog'

interface Props {
  projectId: string
  sprints: Sprint[]
  tasks: Task[]
  members: Member[]
}

function snapshot(sprint: Sprint, tasks: Task[]) {
  const live = calcDelivery(tasks.filter((t) => t.sprintId === sprint.id))
  const planned = sprint.plannedPoints ?? live.assignedPoints
  const completed = sprint.completedPoints ?? live.completedPoints
  return {
    planned,
    completed,
    rate: planned === 0 ? 0 : Math.round((completed / planned) * 100),
    live,
  }
}

function Mini({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="min-w-[84px] rounded-md bg-muted/60 px-2.5 py-1">
      <p className="tabular text-base font-semibold leading-tight">{value}</p>
      <p className="text-2xs text-muted-foreground">
        {label}
        {hint && <span className="text-muted-foreground/70"> · {hint}</span>}
      </p>
    </div>
  )
}

function SprintHistory({
  sprints,
  tasks,
  selectedId,
  onSelect,
}: {
  sprints: Sprint[]
  tasks: Task[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const ordered = [...sprints].sort((a, b) => b.startDate.localeCompare(a.startDate))
  return (
    <ul className="divide-y">
      {ordered.map((sprint) => {
        const { planned, completed, rate } = snapshot(sprint, tasks)
        return (
          <li key={sprint.id}>
            <button
              type="button"
              onClick={() => onSelect(sprint.id)}
              aria-current={selectedId === sprint.id}
              className={cn(
                'w-full px-3 py-2 text-left transition-colors hover:bg-accent/50',
                selectedId === sprint.id && 'bg-accent/60',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{sprint.name}</span>
                <SprintStatusBadge status={sprint.status} />
                <span className="tabular ml-auto text-xs font-semibold">{rate}%</span>
              </div>
              <p className="truncate text-2xs text-muted-foreground">
                {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)} · {completed}/
                {planned} pts
                {sprint.carriedOverCount ? ` · ${sprint.carriedOverCount} carried over` : ''}
              </p>
              <Progress
                className="mt-1 h-1"
                value={rate}
                tone={sprint.status === 'completed' ? 'success' : 'primary'}
                label={`${sprint.name} delivery`}
              />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function SprintTasks({
  sprint,
  tasks,
  members,
  backlog,
  editable,
}: {
  sprint: Sprint
  tasks: Task[]
  members: Member[]
  backlog: Task[]
  editable: boolean
}) {
  const assign = useAssignTaskToSprint()
  const update = useUpdateTask(true)
  const inSprint = tasks.filter((t) => t.sprintId === sprint.id)
  return (
    <Panel
      title={`Sprint backlog · ${inSprint.length} tasks`}
      flush
      actions={
        editable &&
        backlog.length > 0 && (
          <Select
            size="sm"
            aria-label="Add task from backlog"
            className="w-48"
            value=""
            placeholder="Add from backlog…"
            onValueChange={(taskId) => assign.mutate({ taskId, sprintId: sprint.id })}
            options={backlog.map((t) => ({ value: t.id, label: `${t.key} · ${t.title}` }))}
          />
        )
      }
    >
      {inSprint.length === 0 ? (
        <EmptyState
          title="No tasks in this sprint"
          description={editable ? 'Add tasks from the backlog to plan it.' : undefined}
          className="m-3"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table min-w-[560px]">
            <thead>
              <tr>
                <th>Task</th>
                <th className="w-8" />
                <th className="w-24">Assignee</th>
                <th className="w-32">Status</th>
                <th className="w-12 text-right">Pts</th>
                {editable && <th className="w-8" />}
              </tr>
            </thead>
            <tbody>
              {inSprint.map((task) => (
                <tr key={task.id}>
                  <td>
                    <Link
                      to={`/projects/${task.projectId}/board?task=${task.id}`}
                      className="flex items-center gap-2 hover:text-primary"
                    >
                      <span className="font-mono text-2xs text-muted-foreground">{task.key}</span>
                      <span className="truncate">{task.title}</span>
                      {task.carriedOverFrom.length > 0 && (
                        <Repeat
                          className="size-3 shrink-0 text-status-review"
                          aria-label="Carried over"
                        />
                      )}
                    </Link>
                  </td>
                  <td>
                    <PriorityIcon priority={task.priority} />
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <MemberAvatar
                        member={members.find((m) => m.id === task.assigneeId)}
                        className="size-5"
                      />
                      <span className="truncate text-xs">
                        {members
                          .find((m) => m.id === task.assigneeId)
                          ?.name.split(' ')
                          .slice(-1)[0] ?? '—'}
                      </span>
                    </div>
                  </td>
                  <td>
                    {sprint.status === 'completed' ? (
                      <TaskStatusBadge status={task.status} />
                    ) : (
                      <Select
                        size="sm"
                        aria-label={`Status of ${task.key}`}
                        className="w-28"
                        value={task.status}
                        onValueChange={(status) =>
                          update.mutate({ id: task.id, patch: { status: status as TaskStatus } })
                        }
                        options={TASK_STATUSES}
                      />
                    )}
                  </td>
                  <td className="text-right">
                    <PointsPill points={task.storyPoints} />
                  </td>
                  {editable && (
                    <td>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${task.key} from sprint`}
                        onClick={() => assign.mutate({ taskId: task.id, sprintId: null })}
                      >
                        <X />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

export function SprintManager({ projectId, sprints, tasks, members }: Props) {
  const start = useStartSprint()
  const ordered = useMemo(
    () => [...sprints].sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [sprints],
  )
  const [picked, setPicked] = useState('')
  const [creating, setCreating] = useState(false)
  const [completing, setCompleting] = useState<Sprint | null>(null)
  const selected =
    sprints.find((s) => s.id === picked) ?? sprints.find((s) => s.status === 'active') ?? ordered[0]

  const nextNumber = Math.max(0, ...sprints.map((s) => Number(s.name.match(/\d+/)?.[0]) || 0)) + 1
  const last = ordered[0]
  const suggestedStart = last
    ? new Date(new Date(last.endDate).getTime() + 86_400_000).toISOString().slice(0, 10)
    : ''
  const backlog = tasks.filter((t) => t.sprintId === null && t.status !== 'done')

  const createDialog = (
    <SprintFormDialog
      open={creating}
      onOpenChange={setCreating}
      projectId={projectId}
      suggestedName={`Sprint ${nextNumber}`}
      suggestedStart={suggestedStart}
    />
  )

  if (!selected) {
    return (
      <div className="space-y-3">
        <Toolbar>
          <ToolbarSpacer />
          <Button onClick={() => setCreating(true)}>
            <Plus />
            Create sprint
          </Button>
        </Toolbar>
        <EmptyState
          title="No sprints yet"
          description="Create your first weekly sprint to start planning."
        />
        {createDialog}
      </div>
    )
  }

  const { planned, completed, rate, live } = snapshot(selected, tasks)
  const left = daysUntil(selected.endDate)
  const carriedIn = tasks.filter(
    (t) => t.sprintId === selected.id && t.carriedOverFrom.length > 0,
  ).length
  const hasActive = sprints.some((s) => s.status === 'active')
  const editable = selected.status !== 'completed'

  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-card p-2.5 shadow-card">
        <Toolbar>
          <Select
            size="sm"
            aria-label="Select sprint"
            className="w-36"
            value={selected.id}
            onValueChange={setPicked}
            options={ordered.map((s) => ({ value: s.id, label: s.name }))}
          />
          <SprintStatusBadge status={selected.status} />
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatDate(selected.startDate)} – {formatDate(selected.endDate)}
          </span>
          {selected.status === 'active' && (
            <span
              className={cn(
                'text-xs font-medium',
                left <= 1 ? 'text-status-critical' : 'text-status-review',
              )}
            >
              {left < 0 ? `${-left}d overdue` : left === 0 ? 'Ends today' : `${left}d left`}
            </span>
          )}
          <p className="hidden min-w-0 flex-1 truncate text-xs text-muted-foreground xl:block">
            “{selected.goal}”
          </p>
          <ToolbarSpacer />
          <Button variant="outline" size="sm" onClick={() => setCreating(true)}>
            <Plus />
            Create sprint
          </Button>
          {selected.status === 'planned' && (
            <Button
              size="sm"
              disabled={start.isPending || hasActive}
              title={hasActive ? 'Complete the active sprint first' : undefined}
              onClick={() => start.mutate(selected.id)}
            >
              <Play />
              Start sprint
            </Button>
          )}
          {selected.status === 'active' && (
            <Button size="sm" onClick={() => setCompleting(selected)}>
              <CheckCircle2 />
              Complete sprint
            </Button>
          )}
        </Toolbar>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div className="flex min-w-48 flex-1 items-center gap-2">
            <Progress
              value={rate}
              tone={rate >= 70 ? 'success' : 'primary'}
              label="Sprint progress"
              className="h-2"
            />
            <span className="tabular w-9 text-right text-sm font-semibold">{rate}%</span>
          </div>
          <Mini label="Planned pts" value={planned} />
          <Mini label="Completed pts" value={completed} />
          <Mini label="Tasks done" value={`${live.tasksCompleted}/${live.tasksAssigned}`} />
          <Mini label="Carried in" value={carriedIn} />
          {selected.status === 'completed' && (
            <Mini label="Carried out" value={selected.carriedOverCount ?? 0} />
          )}
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <div className="min-w-0 space-y-3 xl:col-span-8">
          <SprintTasks
            sprint={selected}
            tasks={tasks}
            members={members}
            backlog={backlog}
            editable={editable}
          />
          <Panel title="Burndown">
            {selected.status === 'planned' ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                Burndown starts once the sprint is active.
              </p>
            ) : (
              <BurndownChart data={buildBurndown(selected, tasks)} height={170} />
            )}
          </Panel>
        </div>
        <Panel className="self-start xl:col-span-4" title="Sprint history" flush>
          <SprintHistory
            sprints={sprints}
            tasks={tasks}
            selectedId={selected.id}
            onSelect={setPicked}
          />
        </Panel>
      </div>
      {createDialog}
      <CompleteSprintDialog
        key={completing?.id ?? 'none'}
        sprint={completing}
        sprints={sprints}
        tasks={tasks}
        onClose={() => setCompleting(null)}
      />
    </div>
  )
}
