import type { Commit, Member, PullRequest, Sprint, Task } from '@/types'

/**
 * Delivery metrics: derived ONLY from task estimates and completion status.
 * Activity metrics: derived from GitHub data. They are intentionally separate and
 * never combined into a single score.
 */
export interface DeliveryMetrics {
  assignedPoints: number
  completedPoints: number
  tasksAssigned: number
  tasksCompleted: number
  /** completedPoints / assignedPoints, 0-100. */
  deliveryRate: number
}

export interface ActivityMetrics {
  commitCount: number
  mergedPullRequests: number
  openPullRequests: number
}

export interface DeveloperReport {
  member: Member
  delivery: DeliveryMetrics
  activity: ActivityMetrics
}

const pct = (part: number, whole: number): number =>
  whole === 0 ? 0 : Math.round((part / whole) * 100)
const sum = (tasks: Task[]): number => tasks.reduce((total, task) => total + task.storyPoints, 0)

export function calcDelivery(tasks: Task[]): DeliveryMetrics {
  const done = tasks.filter((task) => task.status === 'done')
  return {
    assignedPoints: sum(tasks),
    completedPoints: sum(done),
    tasksAssigned: tasks.length,
    tasksCompleted: done.length,
    deliveryRate: pct(sum(done), sum(tasks)),
  }
}

export function calcActivity(
  memberId: string,
  commits: Commit[],
  prs: PullRequest[],
): ActivityMetrics {
  return {
    commitCount: commits.filter((commit) => commit.authorId === memberId).length,
    mergedPullRequests: prs.filter((pr) => pr.authorId === memberId && pr.status === 'merged')
      .length,
    openPullRequests: prs.filter((pr) => pr.authorId === memberId && pr.status === 'open').length,
  }
}

export function buildDeveloperReports(
  members: Member[],
  tasks: Task[],
  commits: Commit[],
  prs: PullRequest[],
): DeveloperReport[] {
  return members
    .map((member) => ({
      member,
      delivery: calcDelivery(tasks.filter((task) => task.assigneeId === member.id)),
      activity: calcActivity(member.id, commits, prs),
    }))
    .filter((report) => report.delivery.tasksAssigned > 0 || report.activity.commitCount > 0)
}

export function sprintDeliveryRate(sprint: Sprint, tasks: Task[]): number {
  if (
    sprint.status === 'completed' &&
    sprint.plannedPoints !== null &&
    sprint.completedPoints !== null
  ) {
    return pct(sprint.completedPoints, sprint.plannedPoints)
  }
  return calcDelivery(tasks.filter((task) => task.sprintId === sprint.id)).deliveryRate
}
