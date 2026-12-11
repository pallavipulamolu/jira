import { cn } from '@/lib/utils'
import { avatarColor } from '@/utils/format'
import type { Project } from '@/types'

export function ProjectMark({
  project,
  className,
}: {
  project: Pick<Project, 'id' | 'key'>
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex size-6 shrink-0 items-center justify-center rounded-md text-2xs font-bold text-white shadow-card',
        avatarColor(project.id),
        className,
      )}
      aria-hidden="true"
    >
      {project.key.slice(0, 2)}
    </span>
  )
}
