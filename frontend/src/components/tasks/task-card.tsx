import { Link2, Repeat } from 'lucide-react'
import { PriorityIcon } from '@/components/common/priority-icon'
import { MemberAvatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Member, Task } from '@/types'
import { DueDate, PointsPill } from './task-meta'

export function TaskCard({
  task,
  assignee,
  dragging,
}: {
  task: Task
  assignee?: Member
  dragging?: boolean
}) {
  const shown = task.labels.slice(0, 2)
  const extra = task.labels.length - shown.length
  return (
    <div
      className={cn(
        'rounded-md border bg-card p-2 text-left shadow-card transition-all duration-150 hover:border-primary/40 hover:shadow-lift',
        dragging && 'rotate-[1.5deg] scale-[1.02] border-primary shadow-pop ring-1 ring-primary/40',
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-2xs text-muted-foreground">{task.key}</span>
        {task.carriedOverFrom.length > 0 && (
          <span
            title={`Carried over ${task.carriedOverFrom.length}×`}
            className="inline-flex items-center text-status-review"
          >
            <Repeat className="size-3" aria-label="Carried over" />
          </span>
        )}
        {task.dependsOn.length > 0 && (
          <span
            title={`Depends on ${task.dependsOn.length} task(s)`}
            className="inline-flex items-center text-muted-foreground"
          >
            <Link2 className="size-3" aria-label="Has dependencies" />
          </span>
        )}
        <span className="ml-auto flex items-center gap-1.5">
          <PriorityIcon priority={task.priority} />
          <PointsPill points={task.storyPoints} />
        </span>
      </div>
      <p className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{task.title}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {shown.map((label) => (
            <span
              key={label}
              className="truncate rounded bg-accent px-1 py-px text-2xs font-medium text-accent-foreground"
            >
              {label}
            </span>
          ))}
          {extra > 0 && <span className="text-2xs text-muted-foreground">+{extra}</span>}
        </div>
        <DueDate task={task} />
        <MemberAvatar member={assignee} className="size-5" />
      </div>
    </div>
  )
}
