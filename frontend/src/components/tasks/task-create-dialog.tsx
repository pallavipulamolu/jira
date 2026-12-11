import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CURRENT_USER_ID } from '@/constants'
import { useCreateTask } from '@/hooks/use-data'
import type { Member, Sprint } from '@/types'
import { TaskForm } from './task-form'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  members: Member[]
  sprints: Sprint[]
  defaultSprintId?: string | null
}

export function TaskCreateDialog({
  open,
  onOpenChange,
  projectId,
  members,
  sprints,
  defaultSprintId,
}: Props) {
  const create = useCreateTask(projectId)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>Add a task to this project's board or backlog.</DialogDescription>
        </DialogHeader>
        <TaskForm
          members={members}
          sprints={sprints}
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
