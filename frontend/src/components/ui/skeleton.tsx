import { cn } from '@/lib/utils'

export const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'animate-pulse rounded-md bg-gradient-to-r from-muted via-muted/60 to-muted',
      className,
    )}
    aria-hidden="true"
  />
)
