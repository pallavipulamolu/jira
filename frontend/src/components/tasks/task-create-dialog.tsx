import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CURRENT_USER_ID } from '@/constants'
import { useBoardColumns, useCreateTask } from '@/hooks/use-data'
import type { Member, Sprint } from '@/types'
import { TaskForm } from './task-form'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  members: Member[]
  sprints: Sprint[]
  defaultSprintId?: string | null
  /** Column preselected in the form, e.g. the column whose "Add Task" was clicked. */
  defaultColumnId?: string
}

export function TaskCreateDialog({
  open,
  onOpenChange,
  projectId,
  members,
  sprints,
  defaultSprintId,
  defaultColumnId,
}: Props) {
  const create = useCreateTask(projectId)
  const columns = useBoardColumns(projectId).data ?? []
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>Add a task to this project's board or backlog.</DialogDescription>
        </DialogHeader>
        {/* Keyed so the preselected column always matches the Add Task button that was clicked. */}
        <TaskForm
          key={defaultColumnId ?? 'default'}
          members={members}
          sprints={sprints}
          columns={columns}
          defaultColumnId={defaultColumnId}
          defaultSprintId={defaultSprintId}
          reporterId={CURRENT_USER_ID}
          submitLabel="Create task"
          isSubmitting={create.isPending}
          onCancel={() => onOpenChange(false)}
          onSubmit={(input) => create.mutate(input, { onSuccess: () => onOpenChange(false) })}
        />
      </DialogContent>
    </Dialog>
  )
}
