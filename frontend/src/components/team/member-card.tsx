import { UserMinus } from 'lucide-react'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Member, Task } from '@/types'
import { calcDelivery } from '@/utils/performance'

interface Props {
  member: Member
  tasks: Task[]
  weeklyPoints: number
  isManager: boolean
  onRemove: (member: Member) => void
}

export function MemberCard({ member, tasks, weeklyPoints, isManager, onRemove }: Props) {
  const mine = tasks.filter((t) => t.assigneeId === member.id)
  const stats = calcDelivery(mine)
  const pending = mine.length - stats.tasksCompleted
  const openPoints = stats.assignedPoints - stats.completedPoints
  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <MemberAvatar member={member} className="size-11 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{member.name}</p>
          <p className="text-xs text-muted-foreground">
            {member.role}
            {isManager && ' · Manager'}
          </p>
        </div>
        {!isManager && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${member.name} from project`}
            onClick={() => onRemove(member)}
          >
            <UserMinus />
          </Button>
        )}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-muted/60 p-2">
          <dd className="text-lg font-semibold">{mine.length}</dd>
          <dt className="text-xs text-muted-foreground">Assigned</dt>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <dd className="text-lg font-semibold">{stats.tasksCompleted}</dd>
          <dt className="text-xs text-muted-foreground">Completed</dt>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <dd className="text-lg font-semibold">{pending}</dd>
          <dt className="text-xs text-muted-foreground">Pending</dt>
        </div>
      </dl>
      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>Workload: {openPoints} open pts</span>
          <span>{weeklyPoints} pts done this week</span>
        </div>
        <Progress value={Math.min(100, openPoints * 8)} label={`${member.name} workload`} />
      </div>
    </Card>
  )
}
