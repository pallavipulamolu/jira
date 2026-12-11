import {
  ArrowRight,
  CalendarDays,
  MoreHorizontal,
  Pencil,
  Plus,
  Repeat,
  Undo2,
  UserRound,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Segmented } from '@/components/common/segmented'
import { EmptyState } from '@/components/common/states'
import { Toolbar } from '@/components/common/toolbar'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { TaskTable, type ColumnId } from '@/components/tasks/task-table'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Select } from '@/components/ui/select'
import { useAssignTasksToSprint, useCarryOverTasks, useUpdateTask } from '@/hooks/use-data'
import type { Member, Sprint, Task } from '@/types'
import { formatDate } from '@/utils/format'

/** Column order: (checkbox) ID, Title, Assignee, Priority, Status, Points, Due, (actions). */
const COLUMNS: ColumnId[] = ['key', 'title', 'assignee', 'priorityBadge', 'status', 'points', 'due']

type Scope = 'sprint' | 'backlog' | 'carry'

interface Props {
  sprints: Sprint[]
  tasks: Task[]
  members: Member[]
  onOpen: (task: Task) => void
  onCreateSprint: () => void
}

export function NextSprintBacklog({ sprints, tasks, members, onOpen, onCreateSprint }: Props) {
  const assignMany = useAssignTasksToSprint()
  const carry = useCarryOverTasks()
  const update = useUpdateTask()
  const [targetId, setTargetId] = useState('')
  const [scope, setScope] = useState<Scope>('backlog')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [pendingCarry, setPendingCarry] = useState<string[] | null>(null)

  const planned = useMemo(
    () =>
      sprints
        .filter((s) => s.status === 'planned')
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [sprints],
  )
  const target = planned.find((s) => s.id === targetId) ?? planned[0]
  const source = sprints.find((s) => s.status === 'active')

  const pools = useMemo(
    () => ({
      sprint: target ? tasks.filter((t) => t.sprintId === target.id) : [],
      backlog: tasks.filter((t) => t.sprintId === null && t.status !== 'done'),
      carry: source ? tasks.filter((t) => t.sprintId === source.id && t.status !== 'done') : [],
    }),
    [tasks, target, source],
  )
  const activeScope: Scope = scope === 'carry' && !source ? 'backlog' : scope
  const visible = useMemo(
    () => applyTaskFilters(pools[activeScope], filters),
    [pools, activeScope, filters],
  )
  const chosen = visible.filter((t) => selected.has(t.id)).map((t) => t.id)
  const points = pools.sprint.reduce((s, t) => s + t.storyPoints, 0)

  if (!target) {
    return (
      <Panel title="Next sprint backlog">
        <EmptyState
          title="No upcoming sprint"
          description="Create a planned sprint to start choosing what goes into it."
          action={
            <Button onClick={onCreateSprint}>
              <Plus />
              Create sprint
            </Button>
          }
        />
      </Panel>
    )
  }

  const clear = () => setSelected(new Set())
  const changeScope = (next: Scope) => {
    setScope(next)
    clear()
  }
  const addToSprint = (ids: string[]) =>
    assignMany.mutate({ taskIds: ids, sprintId: target.id }, { onSuccess: clear })
  const removeFromSprint = (ids: string[]) =>
    assignMany.mutate({ taskIds: ids, sprintId: null }, { onSuccess: clear })
  const confirmCarry = () => {
    if (!source || !pendingCarry) return
    carry.mutate(
      { taskIds: pendingCarry, fromSprintId: source.id, toSprintId: target.id },
      { onSuccess: clear },
    )
    setPendingCarry(null)
  }

  const rowMenu = (task: Task) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${task.key}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem onSelect={() => onOpen(task)}>
          <Pencil />
          Edit task
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Assign to</DropdownMenuLabel>
        {[...members, null].map((m) => (
          <DropdownMenuItem
            key={m?.id ?? 'none'}
            disabled={task.assigneeId === (m?.id ?? null)}
            onSelect={() => update.mutate({ id: task.id, patch: { assigneeId: m?.id ?? null } })}
          >
            {m ? <MemberAvatar member={m} className="size-4 text-[8px]" /> : <UserRound />}
            <span className="truncate">{m?.name ?? 'Unassigned'}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        {activeScope === 'sprint' && (
          <DropdownMenuItem onSelect={() => removeFromSprint([task.id])}>
            <Undo2 />
            Remove from {target.name}
          </DropdownMenuItem>
        )}
        {activeScope === 'backlog' && (
          <DropdownMenuItem onSelect={() => addToSprint([task.id])}>
            <ArrowRight />
            Add to {target.name}
          </DropdownMenuItem>
        )}
        {activeScope === 'carry' && (
          <DropdownMenuItem onSelect={() => setPendingCarry([task.id])}>
            <Repeat />
            Carry over to {target.name}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const emptyCopy: Record<Scope, string> = {
    sprint: `Nothing planned for ${target.name} yet. Add tasks from the backlog.`,
    backlog: 'No unscheduled tasks. Unfinished work from completed sprints lands here.',
    carry: source ? `Everything in ${source.name} is done. Nothing to carry over.` : '',
  }

  return (
    <Panel
      title={`Next sprint backlog · ${target.name}`}
      description={`${formatDate(target.startDate)} – ${formatDate(target.endDate)} · ${pools.sprint.length} tasks · ${points} pts planned`}
      actions={
        planned.length > 1 && (
          <Select
            size="sm"
            aria-label="Next sprint"
            className="w-36"
            value={target.id}
            onValueChange={(id) => {
              setTargetId(id)
              clear()
            }}
            options={planned.map((s) => ({ value: s.id, label: s.name }))}
          />
        )
      }
      flush
    >
      <div className="space-y-2 border-b p-2.5">
        <Toolbar>
          <Segmented<Scope>
            label="Task source"
            value={activeScope}
            onChange={changeScope}
            options={[
              {
                value: 'sprint',
                label: `In Sprint (${pools.sprint.length})`,
                icon: CalendarDays,
              },
              { value: 'backlog', label: `Backlog (${pools.backlog.length})` },
              ...(source
                ? [
                    {
                      value: 'carry' as const,
                      label: `Unfinished in Previous Sprint (${pools.carry.length})`,
                      icon: Repeat,
                    },
                  ]
                : []),
            ]}
          />
          <TaskFilters value={filters} onChange={setFilters} members={members} hideStatus />
        </Toolbar>
        {chosen.length > 0 && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-2 rounded-md bg-accent px-2.5 py-1.5 text-sm"
          >
            <strong className="tabular">{chosen.length} selected</strong>
            {activeScope === 'backlog' && (
              <Button size="sm" disabled={assignMany.isPending} onClick={() => addToSprint(chosen)}>
                <ArrowRight />
                Add to {target.name}
              </Button>
            )}
            {activeScope === 'carry' && (
              <Button size="sm" disabled={carry.isPending} onClick={() => setPendingCarry(chosen)}>
                <Repeat />
                Carry over to {target.name}
              </Button>
            )}
            {activeScope === 'sprint' && (
              <Button
                size="sm"
                variant="outline"
                disabled={assignMany.isPending}
                onClick={() => removeFromSprint(chosen)}
              >
                <Undo2 />
                Remove from sprint
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={clear}>
              <X />
              Clear
            </Button>
            <span className="text-xs text-muted-foreground">
              Statuses are never changed by these actions.
            </span>
          </div>
        )}
      </div>
      <TaskTable
        tasks={visible}
        members={members}
        sprints={sprints}
        onOpen={onOpen}
        columns={COLUMNS}
        selection={{ selected, onChange: setSelected }}
        renderAction={rowMenu}
        actionLabel="Actions"
        emptyTitle={pools[activeScope].length === 0 ? 'Nothing here' : 'No tasks match'}
        emptyDescription={
          pools[activeScope].length === 0 ? emptyCopy[activeScope] : 'Adjust the search or filters.'
        }
      />
      <ConfirmDialog
        open={!!pendingCarry}
        onOpenChange={(open) => {
          if (!open) setPendingCarry(null)
        }}
        title={`Carry over ${pendingCarry?.length ?? 0} task${pendingCarry?.length === 1 ? '' : 's'}?`}
        description={`The selected unfinished tasks move from ${source?.name} to ${target.name}. They keep their IDs, status and history, and are not marked as done.`}
        confirmLabel="Carry over"
        onConfirm={confirmCarry}
      />
    </Panel>
  )
}
