import { ChevronDown, ChevronUp, ChevronsUp, Equal } from 'lucide-react'
import { Tooltip } from '@/components/ui/tooltip'
import { TASK_PRIORITIES } from '@/constants'
import { cn } from '@/lib/utils'
import type { TaskPriority } from '@/types'

const ICONS = {
  critical: { Icon: ChevronsUp, className: 'text-status-critical' },
  high: { Icon: ChevronUp, className: 'text-status-review' },
  medium: { Icon: Equal, className: 'text-status-progress' },
  low: { Icon: ChevronDown, className: 'text-status-todo' },
}

export function PriorityIcon({
  priority,
  className,
}: {
  priority: TaskPriority
  className?: string
}) {
  const { Icon, className: tone } = ICONS[priority]
  const label = TASK_PRIORITIES.find((p) => p.value === priority)?.label ?? priority
  return (
    <Tooltip content={`${label} priority`}>
      <span
        className={cn('inline-flex', tone, className)}
        role="img"
        aria-label={`${label} priority`}
      >
        <Icon className="size-4" strokeWidth={2.5} />
      </span>
    </Tooltip>
  )
}
