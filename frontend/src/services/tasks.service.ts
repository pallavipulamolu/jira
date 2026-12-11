import { delay, getDb, nextId, updateDb } from '@/data/mock-db'
import type { ActivityEntry, Database, ID, Task, TaskPriority, TaskStatus } from '@/types'
import { columnForStatus, moveTaskInList } from '@/utils/board'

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
  /** Kanban column. When present it wins over `status`, which is then derived from the column's category. */
  columnId?: ID
}

const now = (): string => new Date().toISOString()

function log(db: Database, task: Task, actorId: string, message: string): void {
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

const columnsOf = (db: Database, projectId: ID) =>
  db.boardColumns.filter((c) => c.projectId === projectId)
/** Position that places a task above everything currently in the column. */
const topPosition = (db: Database, columnId: ID): number =>
  Math.min(1, ...db.tasks.filter((t) => t.columnId === columnId).map((t) => t.position)) - 1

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
      const columns = columnsOf(db, projectId)
      const column =
        columns.find((c) => c.id === input.columnId) ?? columnForStatus(columns, input.status)
      const fields: Omit<TaskInput, 'columnId'> = { ...input }
      delete (fields as TaskInput).columnId
      const status = column?.category ?? input.status
      const task: Task = {
        ...fields,
        status,
        id,
        projectId,
        key: `${prefix}-${maxNumber + 1}`,
        comments: [],
        carriedOverFrom: [],
        dependsOn: [],
        columnId: column?.id ?? '',
        position: column ? topPosition(db, column.id) : 0,
        createdAt: now(),
        completedAt: status === 'done' ? now() : null,
      }
      db.tasks.push(task)
      log(db, task, input.reporterId, `created ${task.key}${column ? ` in ${column.name}` : ''}`)
    })
    return delay(getDb().tasks.find((task) => task.id === id) as Task)
  },

  /** Keeps `status` and `columnId` consistent whichever of the two a caller changes. */
  update: (id: string, patch: Partial<TaskInput>, actorId: string) => {
    updateDb((db) => {
      const task = db.tasks.find((item) => item.id === id)
      if (!task) return
      const previousStatus = task.status
      const previousColumn = task.columnId
      const { columnId, ...fields } = patch
      Object.assign(task, fields)

      const columns = columnsOf(db, task.projectId)
      const chosen = columnId ? columns.find((c) => c.id === columnId) : undefined
      if (chosen) {
        task.columnId = chosen.id
        task.status = chosen.category
        if (chosen.id !== previousColumn) task.position = topPosition(db, chosen.id)
      } else if (patch.status) {
        const current = columns.find((c) => c.id === task.columnId)
        if (!current || current.category !== task.status) {
          const target = columnForStatus(
            columns.filter((c) => c.category === task.status),
            task.status,
          )
          if (target && target.category === task.status) {
            task.columnId = target.id
            task.position = topPosition(db, target.id)
          }
        }
      }

      if (task.status !== previousStatus) task.completedAt = task.status === 'done' ? now() : null
      const column = columns.find((c) => c.id === task.columnId)
      if (task.columnId !== previousColumn)
        log(db, task, actorId, `moved ${task.key} to ${column?.name ?? task.status}`)
      else log(db, task, actorId, `updated ${task.key}`)
    })
    return delay(getDb().tasks.find((task) => task.id === id) as Task)
  },

  /** Move to a column and/or reorder: inserts before `beforeId`, or at the end when it is null. */
  move: (taskId: ID, columnId: ID, beforeId: ID | null, actorId: string) => {
    updateDb((db) => {
      const task = db.tasks.find((t) => t.id === taskId)
      if (!task) return
      const columns = columnsOf(db, task.projectId)
      const column = columns.find((c) => c.id === columnId)
      if (!column) return
      const previousColumn = task.columnId
      db.tasks = moveTaskInList(db.tasks, columns, { taskId, columnId, beforeId })
      if (previousColumn !== columnId) {
        const moved = db.tasks.find((t) => t.id === taskId) as Task
        log(db, moved, actorId, `moved ${moved.key} to ${column.name}`)
      }
    })
    return delay(true, 40)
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
