import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type TileTone = 'primary' | 'success' | 'info' | 'warning' | 'danger' | 'neutral'

const TONES: Record<TileTone, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-status-done/10 text-status-done',
  info: 'bg-status-progress/10 text-status-progress',
  warning: 'bg-status-review/10 text-status-review',
  danger: 'bg-status-critical/10 text-status-critical',
  neutral: 'bg-status-todo/10 text-status-todo',
}

interface Trend {
  /** Signed delta versus the comparison period. Only pass real, computed values. */
  delta: number
  suffix?: string
  /** Set when a lower number is the good direction (e.g. overdue tasks). */
  lowerIsBetter?: boolean
}

interface StatTileProps {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: TileTone
  hint?: string
  trend?: Trend
  /** 0-100, renders a thin meter under the value. */
  meter?: number
}

export function StatTile({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  hint,
  trend,
  meter,
}: StatTileProps) {
  const good = trend ? (trend.lowerIsBetter ? trend.delta <= 0 : trend.delta >= 0) : true
  const TrendIcon = trend && trend.delta < 0 ? TrendingDown : TrendingUp
  return (
    <div className="group flex min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-2.5 shadow-card transition-all duration-200 hover:-translate-y-px hover:shadow-lift">
      <div className="flex items-center gap-2">
        <span
          className={cn('flex size-6 shrink-0 items-center justify-center rounded-md', TONES[tone])}
        >
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <div className="flex items-end justify-between gap-2">
        <p className="tabular text-2xl font-semibold leading-none">{value}</p>
        {trend && trend.delta !== 0 && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-2xs font-medium',
              good ? 'text-status-done' : 'text-status-critical',
            )}
          >
            <TrendIcon className="size-3" aria-hidden="true" />
            {trend.delta > 0 ? '+' : ''}
            {trend.delta}
            {trend.suffix}
          </span>
        )}
      </div>
      {meter !== undefined && (
        <div className="h-1 overflow-hidden rounded-full bg-muted" role="presentation">
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-700',
              TONES[tone].split(' ')[0].replace('/10', ''),
            )}
            style={{ width: `${Math.max(0, Math.min(100, meter))}%` }}
          />
        </div>
      )}
      {hint && <p className="truncate text-2xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export const StatStrip = ({
  children,
  cols = 'xl:grid-cols-6',
}: {
  children: React.ReactNode
  cols?: string
}) => <div className={cn('grid grid-cols-2 gap-2.5 sm:grid-cols-3', cols)}>{children}</div>
