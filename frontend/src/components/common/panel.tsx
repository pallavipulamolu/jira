import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PanelProps {
  title?: ReactNode
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Removes body padding, for tables and lists that run edge to edge. */
  flush?: boolean
  bodyClassName?: string
}

/** The standard compact surface used by every page. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  flush,
  bodyClassName,
}: PanelProps) {
  return (
    <section
      className={cn('flex min-w-0 flex-col rounded-lg border bg-card shadow-card', className)}
    >
      {(title || actions) && (
        <header className="flex min-h-9 items-center justify-between gap-2 border-b px-3 py-1.5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold leading-tight">{title}</h2>
            {description && <p className="truncate text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cn('min-h-0 flex-1', flush ? '' : 'p-3', bodyClassName)}>{children}</div>
    </section>
  )
}
