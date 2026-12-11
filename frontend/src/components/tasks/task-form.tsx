import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { STORY_POINT_OPTIONS, TASK_PRIORITIES, TASK_STATUSES } from '@/constants'
import type { TaskInput } from '@/services/tasks.service'
import type { Member, Sprint, Task, TaskPriority, TaskStatus } from '@/types'

const schema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
    description: z.string().max(2000),
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    assigneeId: z.string(),
    storyPoints: z.string(),
    startDate: z.string(),
    dueDate: z.string(),
    sprintId: z.string(),
    labels: z.string(),
  })
  .refine((v) => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, {
    path: ['dueDate'],
    message: 'Due date must be on or after the start date',
  })

type FormValues = z.infer<typeof schema>

const NONE = 'none'

function toDefaults(task?: Task, sprintId?: string | null): FormValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
    assigneeId: task?.assigneeId ?? NONE,
    storyPoints: String(task?.storyPoints ?? 3),
    startDate: task?.startDate ?? '',
    dueDate: task?.dueDate ?? '',
    sprintId: task ? (task.sprintId ?? NONE) : (sprintId ?? NONE),
    labels: task?.labels.join(', ') ?? '',
  }
}

interface TaskFormProps {
  task?: Task
  defaultSprintId?: string | null
  members: Member[]
  sprints: Sprint[]
  reporterId: string
  submitLabel: string
  isSubmitting?: boolean
  onSubmit: (input: TaskInput) => void
  onCancel?: () => void
}

export function TaskForm({
  task,
  defaultSprintId,
  members,
  sprints,
  reporterId,
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toDefaults(task, defaultSprintId),
  })

  const submit = (values: FormValues) =>
    onSubmit({
      title: values.title.trim(),
      description: values.description,
      status: values.status as TaskStatus,
      priority: values.priority as TaskPriority,
      assigneeId: values.assigneeId === NONE ? null : values.assigneeId,
      reporterId: task?.reporterId ?? reporterId,
      storyPoints: Number(values.storyPoints),
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
      sprintId: values.sprintId === NONE ? null : values.sprintId,
      labels: values.labels
        .split(',')
        .map((label) => label.trim())
        .filter(Boolean),
    })

  const sprintOptions = [
    { value: NONE, label: 'Backlog (no sprint)' },
    ...sprints
      .filter((s) => s.status !== 'completed' || s.id === task?.sprintId)
      .map((s) => ({ value: s.id, label: s.name })),
  ]

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
      <FormField label="Title" htmlFor="task-title" error={errors.title?.message}>
        <Input id="task-title" aria-invalid={!!errors.title} {...register('title')} />
      </FormField>
      <FormField label="Description" htmlFor="task-description" error={errors.description?.message}>
        <Textarea id="task-description" rows={4} {...register('description')} />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Status" htmlFor="task-status">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                id="task-status"
                value={field.value}
                onValueChange={field.onChange}
                options={TASK_STATUSES}
              />
            )}
          />
        </FormField>
        <FormField label="Priority" htmlFor="task-priority">
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select
                id="task-priority"
                value={field.value}
                onValueChange={field.onChange}
                options={TASK_PRIORITIES}
              />
            )}
          />
        </FormField>
        <FormField label="Assignee" htmlFor="task-assignee">
          <Controller
            control={control}
            name="assigneeId"
            render={({ field }) => (
              <Select
                id="task-assignee"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: NONE, label: 'Unassigned' },
                  ...members.map((m) => ({ value: m.id, label: m.name })),
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Story points" htmlFor="task-points">
          <Controller
            control={control}
            name="storyPoints"
            render={({ field }) => (
              <Select
                id="task-points"
                value={field.value}
                onValueChange={field.onChange}
                options={STORY_POINT_OPTIONS.map((p) => ({ value: String(p), label: `${p} pt` }))}
              />
            )}
          />
        </FormField>
        <FormField label="Start date" htmlFor="task-start" error={errors.startDate?.message}>
          <Input id="task-start" type="date" {...register('startDate')} />
        </FormField>
        <FormField label="Due date" htmlFor="task-due" error={errors.dueDate?.message}>
          <Input
            id="task-due"
            type="date"
            aria-invalid={!!errors.dueDate}
            {...register('dueDate')}
          />
        </FormField>
        <FormField label="Sprint" htmlFor="task-sprint">
          <Controller
            control={control}
            name="sprintId"
            render={({ field }) => (
              <Select
                id="task-sprint"
                value={field.value}
                onValueChange={field.onChange}
                options={sprintOptions}
              />
            )}
          />
        </FormField>
        <FormField label="Labels (comma separated)" htmlFor="task-labels">
          <Input id="task-labels" placeholder="frontend, bug" {...register('labels')} />
        </FormField>
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
