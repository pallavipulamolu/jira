import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cn } from '@/lib/utils'

const TONES = {
  primary: 'bg-primary',
  success: 'bg-status-done',
  warning: 'bg-status-review',
  danger: 'bg-status-critical',
}

export function Progress({
  value,
  className,
  label,
  tone = 'primary',
}: {
  value: number
  className?: string
  label?: string
  tone?: keyof typeof TONES
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <ProgressPrimitive.Root
      value={clamped}
      aria-label={label ?? 'Progress'}
      className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <ProgressPrimitive.Indicator
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', TONES[tone])}
        style={{ width: `${clamped}%` }}
      />
    </ProgressPrimitive.Root>
  )
}
