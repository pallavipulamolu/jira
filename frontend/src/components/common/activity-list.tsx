import { EmptyState } from '@/components/common/states'
import { MemberAvatar } from '@/components/ui/avatar'
import type { ActivityEntry, Member } from '@/types'
import { formatDateTime } from '@/utils/format'

export function ActivityList({
  entries,
  members,
  limit = 8,
}: {
  entries: ActivityEntry[]
  members: Member[]
  limit?: number
}) {
  if (entries.length === 0) return <EmptyState title="No recent activity" className="py-5" />
  const sorted = [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
  return (
    <ul className="relative space-y-2.5 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-border">
      {sorted.map((entry) => {
        const actor = members.find((m) => m.id === entry.actorId)
        return (
          <li key={entry.id} className="relative flex items-start gap-2.5">
            <MemberAvatar member={actor} className="relative ring-2 ring-card" />
            <div className="min-w-0 text-sm leading-snug">
              <p>
                <span className="font-medium">{actor?.name ?? 'Someone'}</span>{' '}
                <span className="text-muted-foreground">{entry.message}</span>
              </p>
              <p className="text-2xs text-muted-foreground">{formatDateTime(entry.createdAt)}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
