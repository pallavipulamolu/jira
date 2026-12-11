import { Badge } from '@/components/ui/badge'
import { PROJECT_STATUSES, SPRINT_STATUSES, STATUS_META, TASK_PRIORITIES } from '@/constants'
import { cn } from '@/lib/utils'
import type { ProjectStatus, SprintStatus, TaskPriority, TaskStatus } from '@/types'

export const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => {
  const item = PROJECT_STATUSES.find((entry) => entry.value === status)
  return <Badge className={item?.className}>{item?.label}</Badge>
}
export const SprintStatusBadge = ({ status }: { status: SprintStatus }) => {
  const item = SPRINT_STATUSES.find((entry) => entry.value === status)
  return <Badge className={item?.className}>{item?.label}</Badge>
}
export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => {
  const item = TASK_PRIORITIES.find((entry) => entry.value === priority)
  return <Badge className={item?.className}>{item?.label}</Badge>
}
export const TaskStatusBadge = ({
  status,
  className,
}: {
  status: TaskStatus
  className?: string
}) => {
  const meta = STATUS_META[status]
  return (
    <Badge className={cn(meta.soft, meta.text, className)}>
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}
export const StatusDot = ({ status }: { status: TaskStatus }) => (
  <span
    className={cn('inline-block size-2 shrink-0 rounded-full', STATUS_META[status].dot)}
    role="img"
    aria-label={STATUS_META[status].label}
  />
)
