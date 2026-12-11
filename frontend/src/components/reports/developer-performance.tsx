import { MemberAvatar } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { EmptyState } from '@/components/common/states'
import type { DeveloperReport } from '@/utils/performance'

/**
 * Delivery (task completion by story points) and GitHub activity are shown in
 * separate columns on purpose; commit count never feeds the delivery percentage.
 */
export function DeveloperPerformanceTable({ reports }: { reports: DeveloperReport[] }) {
  if (reports.length === 0) return <EmptyState title="No assigned work" className="m-3" />
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[620px]">
        <caption className="sr-only">Developer delivery and GitHub activity</caption>
        <thead>
          <tr>
            <th scope="col">Developer</th>
            <th scope="col" className="w-48">
              Delivery (tasks)
            </th>
            <th scope="col">Points</th>
            <th scope="col" className="text-center">
              Commits <span className="normal-case text-amber-700">demo</span>
            </th>
            <th scope="col" className="text-center">
              Merged PRs <span className="normal-case text-amber-700">demo</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map(({ member, delivery, activity }) => (
            <tr key={member.id}>
              <td>
                <div className="flex items-center gap-2">
                  <MemberAvatar member={member} />
                  <span className="font-medium">{member.name}</span>
                </div>
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <Progress
                    value={delivery.deliveryRate}
                    tone={
                      delivery.deliveryRate >= 80
                        ? 'success'
                        : delivery.deliveryRate >= 60
                          ? 'primary'
                          : 'warning'
                    }
                    label={`${member.name} delivery`}
                  />
                  <span className="tabular w-9 text-right font-semibold">
                    {delivery.deliveryRate}%
                  </span>
                </div>
              </td>
              <td className="tabular whitespace-nowrap">
                {delivery.completedPoints}/{delivery.assignedPoints}{' '}
                <span className="text-xs text-muted-foreground">
                  ({delivery.tasksCompleted}/{delivery.tasksAssigned} tasks)
                </span>
              </td>
              <td className="tabular text-center">{activity.commitCount}</td>
              <td className="tabular text-center">{activity.mergedPullRequests}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
