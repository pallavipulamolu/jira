import { delay, getDb, nextId, updateDb } from '@/data/mock-db'
import type { Sprint } from '@/types'

export interface SprintInput {
  name: string
  goal: string
  startDate: string
  endDate: string
}

export interface CompleteSprintInput {
  sprintId: string
  /** Incomplete task ids the user chose to carry over. Others go back to the backlog. */
  carryTaskIds: string[]
  /** Destination sprint for carried tasks. */
  targetSprintId: string | null
}

export const sprintsService = {
  list: (projectId?: string) =>
    delay(getDb().sprints.filter((sprint) => (projectId ? sprint.projectId === projectId : true))),

  create: (projectId: string, input: SprintInput) => {
    const id = nextId('s')
    updateDb((db) => {
      db.sprints.push({
        ...input,
        id,
        projectId,
        status: 'planned',
        plannedPoints: null,
        completedPoints: null,
        carriedOverCount: null,
        completedAt: null,
      })
    })
    return delay(getDb().sprints.find((sprint) => sprint.id === id) as Sprint)
  },

  start: (sprintId: string) => {
    const sprint = getDb().sprints.find((item) => item.id === sprintId)
    if (!sprint) return Promise.reject(new Error('Sprint not found'))
    if (
      getDb().sprints.some(
        (item) => item.projectId === sprint.projectId && item.status === 'active',
      )
    ) {
      return Promise.reject(new Error('Another sprint is already active. Complete it first.'))
    }
    updateDb((db) => {
      const target = db.sprints.find((item) => item.id === sprintId)
      if (target) target.status = 'active'
    })
    return delay(true)
  },

  assignTask: (taskId: string, sprintId: string | null) => {
    updateDb((db) => {
      const task = db.tasks.find((item) => item.id === taskId)
      if (task) task.sprintId = sprintId
    })
    return delay(true)
  },

  /** Completing a sprint never marks incomplete work as done. */
  complete: ({ sprintId, carryTaskIds, targetSprintId }: CompleteSprintInput) => {
    updateDb((db) => {
      const sprint = db.sprints.find((item) => item.id === sprintId)
      if (!sprint) return
      const sprintTasks = db.tasks.filter((task) => task.sprintId === sprintId)
      const incomplete = sprintTasks.filter((task) => task.status !== 'done')
      sprint.plannedPoints = sprintTasks.reduce((total, task) => total + task.storyPoints, 0)
      sprint.completedPoints = sprintTasks
        .filter((task) => task.status === 'done')
        .reduce((total, task) => total + task.storyPoints, 0)
      sprint.carriedOverCount = carryTaskIds.length
      sprint.status = 'completed'
      sprint.completedAt = new Date().toISOString()
      incomplete.forEach((task) => {
        if (carryTaskIds.includes(task.id) && targetSprintId) {
          task.sprintId = targetSprintId
          task.carriedOverFrom = [...task.carriedOverFrom, sprintId]
        } else {
          task.sprintId = null
        }
      })
    })
    return delay(true)
  },
}
