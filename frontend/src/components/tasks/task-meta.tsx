import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task } from '@/types'
import { daysUntil, formatDate } from '@/utils/format'

export const isOverdue = (task: Pick<Task, 'dueDate' | 'status'>): boolean =>
  !!task.dueDate && task.status !== 'done' && daysUntil(task.dueDate) < 0

/** Due date chip; turns red when the task is overdue. */
export function DueDate({
  task,
  className,
}: {
  task: Pick<Task, 'dueDate' | 'status'>
  className?: string
}) {
  if (!task.dueDate)
    return <span className={cn('text-xs text-muted-foreground', className)}>—</span>
  const overdue = isOverdue(task)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs',
        overdue ? 'font-medium text-status-critical' : 'text-muted-foreground',
        className,
      )}
    >
      <CalendarDays className="size-3" aria-hidden="true" />
      {formatDate(task.dueDate)}
    </span>
  )
}

export const PointsPill = ({ points }: { points: number }) => (
  <span
    className="tabular inline-flex min-w-5 items-center justify-center rounded bg-muted px-1 text-2xs font-semibold text-foreground/80"
    title="Story points"
  >
    {points}
  </span>
)
