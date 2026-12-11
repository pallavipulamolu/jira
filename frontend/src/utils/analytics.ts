import { addDays, differenceInCalendarDays, format, isAfter, parseISO, startOfDay } from 'date-fns'
import type { Commit, Member, PullRequest, Sprint, Task } from '@/types'

export interface BurndownPoint {
  label: string
  ideal: number
  remaining: number | null
}

/** Remaining story points per day versus an ideal straight line. */
export function buildBurndown(sprint: Sprint, tasks: Task[]): BurndownPoint[] {
  const sprintTasks = tasks.filter((task) => task.sprintId === sprint.id)
  const total = sprintTasks.reduce((sum, task) => sum + task.storyPoints, 0)
  const start = startOfDay(parseISO(sprint.startDate))
  const length = Math.max(differenceInCalendarDays(parseISO(sprint.endDate), start), 1)
  const today = startOfDay(new Date())

  return Array.from({ length: length + 1 }, (_, index) => {
    const date = addDays(start, index)
    const doneByDay = sprintTasks
      .filter((task) => task.completedAt && !isAfter(startOfDay(parseISO(task.completedAt)), date))
      .reduce((sum, task) => sum + task.storyPoints, 0)
    return {
      label: format(date, 'MMM d'),
      ideal: Math.round((total - (total * index) / length) * 10) / 10,
      remaining: isAfter(date, today) ? null : total - doneByDay,
    }
  })
}

export interface VelocityPoint {
  sprint: string
  planned: number
  completed: number
  carriedOver: number
}

export function buildVelocity(sprints: Sprint[], tasks: Task[]): VelocityPoint[] {
  return [...sprints]
    .filter((sprint) => sprint.status !== 'planned')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((sprint) => {
      const live = tasks.filter((task) => task.sprintId === sprint.id)
      const planned = sprint.plannedPoints ?? live.reduce((s, t) => s + t.storyPoints, 0)
      const completed =
        sprint.completedPoints ??
        live.filter((t) => t.status === 'done').reduce((s, t) => s + t.storyPoints, 0)
      const carriedOver = sprint.carriedOverCount ?? 0
      return { sprint: sprint.name, planned, completed, carriedOver }
    })
}

export interface WorkloadPoint {
  name: string
  todo: number
  inProgress: number
  review: number
  done: number
}

export function buildWorkload(members: Member[], tasks: Task[]): WorkloadPoint[] {
  return members
    .map((member) => {
      const mine = tasks.filter((task) => task.assigneeId === member.id)
      const points = (status: Task['status']) =>
        mine.filter((t) => t.status === status).reduce((s, t) => s + t.storyPoints, 0)
      return {
        name: member.name.replace(/^(Ms|Mr)\.?\s+/i, '').split(' ')[0],
        todo: points('todo'),
        inProgress: points('in_progress'),
        review: points('in_review'),
        done: points('done'),
      }
    })
    .filter((row) => row.todo + row.inProgress + row.review + row.done > 0)
}

export interface DailyActivityPoint {
  label: string
  commits: number
  pullRequests: number
}

/** GitHub activity per day for the last `days` days (activity metric, not delivery). */
export function buildDailyActivity(
  commits: Commit[],
  prs: PullRequest[],
  days = 7,
): DailyActivityPoint[] {
  const today = startOfDay(new Date())
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - days + 1)
    const key = format(date, 'yyyy-MM-dd')
    return {
      label: format(date, 'EEE'),
      commits: commits.filter((c) => c.date.startsWith(key)).length,
      pullRequests: prs.filter((p) => p.createdAt.startsWith(key)).length,
    }
  })
}

export function completionRate(tasks: Task[]): number {
  return tasks.length === 0
    ? 0
    : Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
}

export interface CompletionPoint {
  label: string
  tasks: number
  points: number
}

/** Tasks (and points) completed per day, oldest first. */
export function buildWeeklyCompletion(tasks: Task[], days = 7): CompletionPoint[] {
  const today = startOfDay(new Date())
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - days + 1)
    const key = format(date, 'yyyy-MM-dd')
    const done = tasks.filter((t) => t.completedAt?.startsWith(key))
    return {
      label: format(date, days > 7 ? 'MMM d' : 'EEE'),
      tasks: done.length,
      points: done.reduce((s, t) => s + t.storyPoints, 0),
    }
  })
}

export interface StatusSlice {
  status: Task['status']
  name: string
  value: number
}

export function statusDistribution(tasks: Task[]): StatusSlice[] {
  const order: [Task['status'], string][] = [
    ['done', 'Done'],
    ['in_review', 'In Review'],
    ['in_progress', 'In Progress'],
    ['todo', 'To Do'],
  ]
  return order.map(([status, name]) => ({
    status,
    name,
    value: tasks.filter((t) => t.status === status).length,
  }))
}

/** Delta of tasks completed in the last 7 days versus the 7 days before. */
export function weeklyCompletionTrend(tasks: Task[]): number {
  const now = startOfDay(new Date())
  const inWindow = (from: number, to: number) =>
    tasks.filter((t) => {
      if (!t.completedAt) return false
      const age = differenceInCalendarDays(now, startOfDay(parseISO(t.completedAt)))
      return age >= from && age < to
    }).length
  return inWindow(0, 7) - inWindow(7, 14)
}
