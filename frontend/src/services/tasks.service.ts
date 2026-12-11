import { delay, getDb, nextId, updateDb } from '@/data/mock-db'
import { TASK_STATUSES } from '@/constants'
import type { ActivityEntry, Task, TaskPriority, TaskStatus } from '@/types'

export interface TaskInput {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string | null
  reporterId: string
  storyPoints: number
  startDate: string | null
  dueDate: string | null
  sprintId: string | null
  labels: string[]
}

const now = (): string => new Date().toISOString()
const statusLabel = (status: TaskStatus): string =>
  TASK_STATUSES.find((item) => item.value === status)?.label ?? status

function log(db: ReturnType<typeof getDb>, task: Task, actorId: string, message: string): void {
  const entry: ActivityEntry = {
    id: nextId('a'),
    projectId: task.projectId,
    taskId: task.id,
    actorId,
    message,
    createdAt: now(),
  }
  db.activity.unshift(entry)
}

export const tasksService = {
  list: (projectId?: string) =>
    delay(getDb().tasks.filter((task) => (projectId ? task.projectId === projectId : true))),

  create: (projectId: string, input: TaskInput) => {
    const id = nextId('t')
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === projectId)
      const prefix = project?.key ?? 'TASK'
      const maxNumber = db.tasks
        .filter((task) => task.projectId === projectId)
        .reduce((max, task) => Math.max(max, Number(task.key.split('-')[1]) || 0), 0)
      const task: Task = {
        ...input,
        id,
        projectId,
        key: `${prefix}-${maxNumber + 1}`,
        comments: [],
        carriedOverFrom: [],
        dependsOn: [],
        createdAt: now(),
        completedAt: input.status === 'done' ? now() : null,
      }
      db.tasks.push(task)
      log(db, task, input.reporterId, `created ${task.key}`)
    })
    return delay(getDb().tasks.find((task) => task.id === id) as Task)
  },

  update: (id: string, patch: Partial<TaskInput>, actorId: string) => {
    updateDb((db) => {
      const task = db.tasks.find((item) => item.id === id)
      if (!task) return
      const previousStatus = task.status
      Object.assign(task, patch)
      if (patch.status && patch.status !== previousStatus) {
        task.completedAt = patch.status === 'done' ? now() : null
        log(db, task, actorId, `moved ${task.key} to ${statusLabel(patch.status)}`)
      } else {
        log(db, task, actorId, `updated ${task.key}`)
      }
    })
    return delay(getDb().tasks.find((task) => task.id === id) as Task)
  },

  remove: (id: string) => {
    updateDb((db) => {
      db.tasks = db.tasks.filter((task) => task.id !== id)
      db.tasks.forEach((task) => {
        task.dependsOn = task.dependsOn.filter((dep) => dep !== id)
      })
    })
    return delay(true)
  },

  addComment: (id: string, authorId: string, body: string) => {
    updateDb((db) => {
      const task = db.tasks.find((item) => item.id === id)
      if (!task) return
      task.comments.push({ id: nextId('c'), authorId, body, createdAt: now() })
      log(db, task, authorId, `commented on ${task.key}`)
    })
    return delay(true)
  },
}
