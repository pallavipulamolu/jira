import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { STATUS_META, TASK_STATUSES } from '@/constants'
import { useCreateColumn, useDeleteColumn, useRenameColumn } from '@/hooks/use-data'
import type { BoardColumn, TaskStatus } from '@/types'

/** Column names are unique per project, ignoring case. */
function nameSchema(taken: string[]) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Column name is required')
      .max(30, 'Keep it under 30 characters')
      .refine(
        (value) => !taken.some((t) => t.toLowerCase() === value.toLowerCase()),
        'A column with this name already exists',
      ),
    category: z.enum(['todo', 'in_progress', 'in_review', 'done']),
  })
}
type NameValues = z.infer<ReturnType<typeof nameSchema>>

interface AddProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  existingNames: string[]
}

export function AddColumnDialog({ open, onOpenChange, projectId, existingNames }: AddProps) {
  const create = useCreateColumn(projectId)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NameValues>({
    resolver: zodResolver(nameSchema(existingNames)),
    defaultValues: { name: '', category: 'in_progress' },
  })
  const close = () => {
    reset()
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add column</DialogTitle>
          <DialogDescription>
            For example QA Testing, Blocked or Ready for Deployment.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="space-y-3"
          onSubmit={handleSubmit((values) =>
            create.mutate(
              { name: values.name.trim(), category: values.category as TaskStatus },
              { onSuccess: close },
            ),
          )}
        >
          <FormField label="Column name" htmlFor="col-name" error={errors.name?.message}>
            <Input
              id="col-name"
              autoFocus
              maxLength={40}
              aria-invalid={!!errors.name}
              placeholder="e.g. QA Testing"
              {...register('name')}
            />
          </FormField>
          <FormField label="Counts as" htmlFor="col-category">
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select
                  id="col-category"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={TASK_STATUSES}
                />
              )}
            />
          </FormField>
          <p className="text-2xs text-muted-foreground">
            Decides how tasks in this column count in progress, burndown and reports. Optional;
            defaults to In Progress.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              Create Column
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function RenameColumnDialog({
  column,
  existingNames,
  onClose,
}: {
  column: BoardColumn | null
  /** Names of the other columns. */
  existingNames: string[]
  onClose: () => void
}) {
  const rename = useRenameColumn()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NameValues>({
    resolver: zodResolver(nameSchema(existingNames)),
    values: { name: column?.name ?? '', category: column?.category ?? 'todo' },
  })
  return (
    <Dialog
      open={!!column}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Rename column</DialogTitle>
          <DialogDescription>Tasks, comments and history are not affected.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="space-y-3"
          onSubmit={handleSubmit(
            (values) =>
              column &&
              rename.mutate({ id: column.id, name: values.name.trim() }, { onSuccess: onClose }),
          )}
        >
          <FormField label="Column name" htmlFor="col-rename" error={errors.name?.message}>
            <Input
              id="col-rename"
              autoFocus
              maxLength={40}
              aria-invalid={!!errors.name}
              {...register('name')}
            />
          </FormField>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={rename.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface DeleteProps {
  column: BoardColumn | null
  columns: BoardColumn[]
  /** Every task in the column, including ones hidden by sprint scope or filters. */
  taskCount: number
  onClose: () => void
}

/** A column holding tasks cannot be deleted until the user picks where every one of them goes. */
export function DeleteColumnDialog({ column, columns, taskCount, onClose }: DeleteProps) {
  const remove = useDeleteColumn()
  const [moveToId, setMoveToId] = useState('')
  const targets = columns.filter((c) => c.id !== column?.id)
  const onlyColumn = targets.length === 0
  const needsTarget = taskCount > 0
  const blocked = onlyColumn || (needsTarget && !moveToId)
  const target = targets.find((c) => c.id === moveToId)

  const close = () => {
    setMoveToId('')
    onClose()
  }

  return (
    <Dialog
      open={!!column}
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete “{column?.name}”?</DialogTitle>
          <DialogDescription>
            {onlyColumn
              ? 'This is the last column. A board needs at least one column.'
              : needsTarget
                ? `This column has ${taskCount} task${taskCount === 1 ? '' : 's'} (including any in other sprints or the backlog). Tasks are never deleted: choose where they go first.`
                : 'This column is empty, so nothing will be moved.'}
          </DialogDescription>
        </DialogHeader>
        {needsTarget && !onlyColumn && (
          <div className="space-y-2">
            <FormField label="Move tasks to" htmlFor="col-move-to">
              <Select
                id="col-move-to"
                value={moveToId}
                onValueChange={setMoveToId}
                placeholder="Choose a column…"
                options={targets.map((c) => ({ value: c.id, label: c.name }))}
              />
            </FormField>
            {target && target.category !== column?.category && (
              <p className="flex items-start gap-1.5 rounded-md bg-status-review/10 px-2 py-1.5 text-xs text-status-review">
                <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
                Tasks will count as “{STATUS_META[target.category].label}” instead of “
                {STATUS_META[column?.category ?? 'todo'].label}”.
              </p>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={blocked || remove.isPending}
            onClick={() =>
              column &&
              remove.mutate(
                { id: column.id, moveToId: needsTarget ? moveToId : null },
                { onSuccess: close },
              )
            }
          >
            {needsTarget
              ? `Move ${taskCount} task${taskCount === 1 ? '' : 's'} & delete`
              : 'Delete column'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
