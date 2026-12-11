import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cn } from '@/lib/utils'
import type { Member } from '@/types'
import { avatarColor, initials } from '@/utils/format'

export function MemberAvatar({
  member,
  className,
}: {
  member: Pick<Member, 'id' | 'name'> | undefined
  className?: string
}) {
  if (!member) {
    return (
      <span
        className={cn(
          'inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed text-2xs text-muted-foreground',
          className,
        )}
        title="Unassigned"
      >
        ?
      </span>
    )
  }
  return (
    <AvatarPrimitive.Root
      className={cn(
        'inline-flex size-6 shrink-0 select-none items-center justify-center overflow-hidden rounded-full text-2xs font-semibold text-white',
        avatarColor(member.id),
        className,
      )}
      title={member.name}
    >
      <AvatarPrimitive.Fallback>{initials(member.name)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

export function AvatarStack({
  members,
  max = 4,
  className,
}: {
  members: Member[]
  max?: number
  className?: string
}) {
  const shown = members.slice(0, max)
  const extra = members.length - shown.length
  return (
    <div className={cn('flex items-center -space-x-1', className)}>
      {shown.map((member) => (
        <MemberAvatar key={member.id} member={member} className="size-[22px] ring-2 ring-card" />
      ))}
      {extra > 0 && (
        <span className="inline-flex size-[22px] items-center justify-center rounded-full bg-muted text-2xs font-medium ring-2 ring-card">
          +{extra}
        </span>
      )}
    </div>
  )
}
