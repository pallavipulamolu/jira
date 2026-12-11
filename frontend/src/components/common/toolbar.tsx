import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Compact row that replaces large page headings: filters on the left, actions on the right. */
export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap items-center gap-2', className)}>{children}</div>
}
export const ToolbarSpacer = () => <div className="ml-auto" />

export function Divider() {
  return <span className="mx-0.5 hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />
}
