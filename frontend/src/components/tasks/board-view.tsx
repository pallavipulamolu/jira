import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { CURRENT_USER_ID } from '@/constants'
import { useCreateTask, useUpdateTask } from '@/hooks/use-data'
import { useTaskDrawer } from '@/hooks/use-task-drawer'
import type { Member, Sprint, Task, TaskStatus } from '@/types'
import { KanbanBoard } from './kanban-board'
import { TaskCreateDialog } from './task-create-dialog'
import { TaskDrawer } from './task-drawer'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from './task-filters'

interface Props {
  projectId: string
  tasks: Task[]
  sprints: Sprint[]
  members: Member[]
}

/** Full board experience: sprint scope, filters, drag and drop, quick create and detail drawer. */
export function BoardView({ projectId, tasks, sprints, members }: Props) {
  const drawer = useTaskDrawer(tasks)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [scope, setScope] = useState<string>('active')
  const [creating, setCreating] = useState(false)
  const move = useUpdateTask(true)
  const create = useCreateTask(projectId)

  const activeSprint = sprints.find((s) => s.status === 'active')
  const scopeSprintId = scope === 'active' ? activeSprint?.id : scope === 'all' ? undefined : scope
  const scoped = useMemo(
    () =>
      scope === 'all' ? tasks : tasks.filter((t) => t.sprintId === (scopeSprintId ?? '__none__')),
    [tasks, scope, scopeSprintId],
  )
  const visible = useMemo(() => applyTaskFilters(scoped, filters), [scoped, filters])

  const quickAdd = (status: TaskStatus, title: string) =>
    create.mutate({
      title,
      description: '',
      status,
      priority: 'medium',
      assigneeId: null,
      reporterId: CURRENT_USER_ID,
      storyPoints: 3,
      startDate: null,
      dueDate: null,
      sprintId: scopeSprintId ?? null,
      labels: [],
    })

  return (
    <div className="space-y-2.5">
      <Toolbar>
        <Select
          size="sm"
          aria-label="Sprint scope"
          className="w-44"
          value={scope}
          onValueChange={setScope}
          options={[
            {
              value: 'active',
              label: activeSprint ? `Active: ${activeSprint.name}` : 'No active sprint',
            },
            { value: 'all', label: 'All tasks' },
            ...sprints.map((s) => ({ value: s.id, label: s.name })),
          ]}
        />
        <TaskFilters value={filters} onChange={setFilters} members={members} />
        <ToolbarSpacer />
        <span className="tabular text-xs text-muted-foreground">
          {visible.length} of {scoped.length} tasks
        </span>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Create task
        </Button>
      </Toolbar>
      {scope === 'active' && !activeSprint && (
        <p className="rounded-md border border-dashed bg-card px-3 py-2 text-xs text-muted-foreground">
          No sprint is active. Start one from the Sprints tab, or switch the scope above.
        </p>
      )}
      <KanbanBoard
        tasks={visible}
        members={members}
        onOpen={drawer.open}
        onQuickAdd={quickAdd}
        onMove={(task, status) => move.mutate({ id: task.id, patch: { status } })}
      />
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
      <TaskCreateDialog
        open={creating}
        onOpenChange={setCreating}
        projectId={projectId}
        members={members}
        sprints={sprints}
        defaultSprintId={scopeSprintId ?? null}
      />
    </div>
  )
}
