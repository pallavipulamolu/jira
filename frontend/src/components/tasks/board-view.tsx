import { Columns3, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageLoading } from '@/components/common/states'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { useBoardColumns, useMoveTask } from '@/hooks/use-data'
import { useTaskDrawer } from '@/hooks/use-task-drawer'
import type { BoardColumn, Member, Sprint, Task } from '@/types'
import { sortColumns } from '@/utils/board'
import { AddColumnDialog, DeleteColumnDialog, RenameColumnDialog } from './column-dialogs'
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

/**
 * Board experience: toolbar (fixed), then columns that fill the remaining height.
 * The root is `h-full min-h-0` so the page never scrolls; each column scrolls its own tasks.
 */
export function BoardView({ projectId, tasks, sprints, members }: Props) {
  const drawer = useTaskDrawer(tasks)
  const columnsQuery = useBoardColumns(projectId)
  const move = useMoveTask(projectId)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [scope, setScope] = useState<string>('active')
  const [creating, setCreating] = useState<{ columnId?: string } | null>(null)
  const [addingColumn, setAddingColumn] = useState(false)
  const [renaming, setRenaming] = useState<BoardColumn | null>(null)
  const [deleting, setDeleting] = useState<BoardColumn | null>(null)

  const columns = useMemo(() => sortColumns(columnsQuery.data ?? []), [columnsQuery.data])
  const activeSprint = sprints.find((s) => s.status === 'active')
  const scopeSprintId = scope === 'active' ? activeSprint?.id : scope === 'all' ? undefined : scope
  const scoped = useMemo(
    () =>
      scope === 'all' ? tasks : tasks.filter((t) => t.sprintId === (scopeSprintId ?? '__none__')),
    [tasks, scope, scopeSprintId],
  )
  const visible = useMemo(() => applyTaskFilters(scoped, filters), [scoped, filters])

  if (columnsQuery.isLoading) return <PageLoading rows={1} />

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <Toolbar className="shrink-0">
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
        <Button variant="outline" onClick={() => setAddingColumn(true)}>
          <Columns3 className="text-primary" />
          Add Column
        </Button>
        <Button onClick={() => setCreating({})}>
          <Plus />
          Create task
        </Button>
      </Toolbar>
      {scope === 'active' && !activeSprint && (
        <p className="shrink-0 rounded-md border border-dashed bg-card px-3 py-2 text-xs text-muted-foreground">
          No sprint is active. Start one from the Sprints tab, or switch the scope above.
        </p>
      )}
      <KanbanBoard
        columns={columns}
        tasks={visible}
        members={members}
        filtered={scoped.length > 0}
        onOpen={drawer.open}
        onAddTask={(columnId) => setCreating({ columnId })}
        onRenameColumn={setRenaming}
        onDeleteColumn={setDeleting}
        onMove={(taskId, columnId, beforeId) => move.mutate({ taskId, columnId, beforeId })}
      />
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
      <TaskCreateDialog
        open={!!creating}
        onOpenChange={(open) => {
          if (!open) setCreating(null)
        }}
        projectId={projectId}
        members={members}
        sprints={sprints}
        defaultSprintId={scopeSprintId ?? null}
        defaultColumnId={creating?.columnId}
      />
      <AddColumnDialog
        open={addingColumn}
        onOpenChange={setAddingColumn}
        projectId={projectId}
        existingNames={columns.map((c) => c.name)}
      />
      <RenameColumnDialog
        key={renaming?.id ?? 'none'}
        column={renaming}
        existingNames={columns.filter((c) => c.id !== renaming?.id).map((c) => c.name)}
        onClose={() => setRenaming(null)}
      />
      <DeleteColumnDialog
        key={deleting?.id ?? 'none'}
        column={deleting}
        columns={columns}
        taskCount={tasks.filter((t) => t.columnId === deleting?.id).length}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}
