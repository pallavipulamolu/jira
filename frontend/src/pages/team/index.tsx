import { Crown, UserPlus, Users, UserMinus, Zap, Gauge, Trophy } from 'lucide-react'
import { subDays } from 'date-fns'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import { EmptyState } from '@/components/common/states'
import { ContributionChart } from '@/components/reports/charts'
import { AddMemberDialog } from '@/components/team/add-member-dialog'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useRemoveProjectMember } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import type { Member } from '@/types'
import { today } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

/** Story points one person can comfortably carry at once; used only to visualise workload. */
const CAPACITY_POINTS = 13

export default function TeamPage() {
  const { project, members, allMembers, tasks } = useProjectContext()
  const remove = useRemoveProjectMember()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Member | null>(null)

  const rows = useMemo(() => {
    const weekAgo = subDays(today(), 7).toISOString()
    return members.map((member) => {
      const mine = tasks.filter((t) => t.assigneeId === member.id)
      const stats = calcDelivery(mine)
      const weeklyPoints = mine
        .filter((t) => t.status === 'done' && t.completedAt && t.completedAt >= weekAgo)
        .reduce((s, t) => s + t.storyPoints, 0)
      const openPoints = stats.assignedPoints - stats.completedPoints
      return {
        member,
        stats,
        weeklyPoints,
        openPoints,
        load: Math.round((openPoints / CAPACITY_POINTS) * 100),
      }
    })
  }, [members, tasks])

  const top = [...rows].sort((a, b) => b.weeklyPoints - a.weeklyPoints)[0]
  const avgLoad = rows.length ? Math.round(rows.reduce((s, r) => s + r.load, 0) / rows.length) : 0

  return (
    <div className="space-y-3">
      <StatStrip cols="xl:grid-cols-4">
        <StatTile icon={Users} label="Members" value={members.length} tone="primary" />
        <StatTile
          icon={Zap}
          label="Open points"
          value={rows.reduce((s, r) => s + r.openPoints, 0)}
          tone="info"
          hint="Across the team"
        />
        <StatTile
          icon={Gauge}
          label="Avg. workload"
          value={`${avgLoad}%`}
          tone={avgLoad > 100 ? 'danger' : 'success'}
          meter={Math.min(avgLoad, 100)}
          hint={`Capacity ${CAPACITY_POINTS} pts each`}
        />
        <StatTile
          icon={Trophy}
          label="Top contributor (7d)"
          value={top && top.weeklyPoints > 0 ? top.member.name.replace(/^(Ms|Mr)\.?\s+/i, '') : '—'}
          tone="warning"
          hint={
            top && top.weeklyPoints > 0 ? `${top.weeklyPoints} pts delivered` : 'No completions yet'
          }
        />
      </StatStrip>
      {members.length === 0 ? (
        <EmptyState
          title="No team members"
          action={
            <Button onClick={() => setAdding(true)}>
              <UserPlus />
              Add member
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 xl:grid-cols-12">
          <Panel
            className="xl:col-span-8"
            title="Members"
            flush
            actions={
              <Button size="sm" onClick={() => setAdding(true)}>
                <UserPlus />
                Add member
              </Button>
            }
          >
            <div className="overflow-x-auto">
              <table className="data-table min-w-[680px]">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th className="text-center">Assigned</th>
                    <th className="text-center">Done</th>
                    <th className="text-center">Pending</th>
                    <th className="w-40">Workload</th>
                    <th className="w-36">Delivery (all tasks)</th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ member, stats, load, openPoints }) => {
                    const isManager = member.id === project.managerId
                    return (
                      <tr key={member.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <MemberAvatar member={member} className="size-7" />
                            <div className="min-w-0 leading-tight">
                              <p className="flex items-center gap-1 truncate font-medium">
                                {member.name}
                                {isManager && (
                                  <Crown
                                    className="size-3 text-status-review"
                                    aria-label="Project manager"
                                  />
                                )}
                              </p>
                              <p className="text-2xs text-muted-foreground">{member.role}</p>
                            </div>
                          </div>
                        </td>
                        <td className="tabular text-center">{stats.tasksAssigned}</td>
                        <td className="tabular text-center text-status-done">
                          {stats.tasksCompleted}
                        </td>
                        <td className="tabular text-center">
                          {stats.tasksAssigned - stats.tasksCompleted}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Progress
                              value={Math.min(load, 100)}
                              tone={load > 100 ? 'danger' : load > 75 ? 'warning' : 'primary'}
                              label={`${member.name} workload`}
                            />
                            <span className="tabular w-16 shrink-0 text-right text-2xs text-muted-foreground">
                              {openPoints} pts · {load}%
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Progress
                              value={stats.deliveryRate}
                              tone="success"
                              label={`${member.name} delivery`}
                            />
                            <span className="tabular w-9 text-right text-xs font-semibold">
                              {stats.tasksAssigned ? `${stats.deliveryRate}%` : '—'}
                            </span>
                          </div>
                        </td>
                        <td>
                          {!isManager && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Remove ${member.name} from project`}
                              onClick={() => setRemoving(member)}
                            >
                              <UserMinus />
                            </Button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel
            className="xl:col-span-4"
            title="Weekly contribution"
            description="Story points completed in the last 7 days"
          >
            <ContributionChart
              height={210}
              data={rows.map((r) => ({
                name: r.member.name.replace(/^(Ms|Mr)\.?\s+/i, '').split(' ')[0],
                points: r.weeklyPoints,
                tasks: r.stats.tasksCompleted,
              }))}
            />
          </Panel>
        </div>
      )}
      <AddMemberDialog
        open={adding}
        onOpenChange={setAdding}
        project={project}
        allMembers={allMembers}
      />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => {
          if (!o) setRemoving(null)
        }}
        destructive
        confirmLabel="Remove"
        title={`Remove ${removing?.name}?`}
        description="Their tasks in this project become unassigned."
        onConfirm={() => {
          if (removing) remove.mutate({ id: project.id, memberId: removing.id })
          setRemoving(null)
        }}
      />
    </div>
  )
}
