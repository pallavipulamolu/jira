import { STATUS_META, TASK_STATUSES } from '@/constants'
import type { BoardColumn, Database, ID, Task, TaskStatus } from '@/types'

/** The four columns every project starts with. */
export function defaultColumnsFor(projectId: ID): BoardColumn[] {
  return TASK_STATUSES.map((status, order) => ({
    id: `${projectId}-col-${status.value}`,
    projectId,
    name: STATUS_META[status.value].label,
    category: status.value,
    order,
  }))
}

export const sortColumns = (columns: BoardColumn[]): BoardColumn[] =>
  [...columns].sort((a, b) => a.order - b.order)
export const sortByPosition = (tasks: Task[]): Task[] =>
  [...tasks].sort((a, b) => a.position - b.position)

/** First column of a category, falling back to the first column of the board. */
export function columnForStatus(
  columns: BoardColumn[],
  status: TaskStatus,
): BoardColumn | undefined {
  const ordered = sortColumns(columns)
  return ordered.find((c) => c.category === status) ?? ordered[0]
}

/**
 * Idempotent upgrade for data saved before dynamic columns existed: gives every project its default
 * columns and places each task by its current status. Never changes existing columns or task data.
 */
export function ensureBoard(db: Database): Database {
  db.boardColumns ??= []
  for (const project of db.projects) {
    if (!db.boardColumns.some((c) => c.projectId === project.id))
      db.boardColumns.push(...defaultColumnsFor(project.id))
  }
  db.tasks.forEach((task, index) => {
    const columns = db.boardColumns.filter((c) => c.projectId === task.projectId)
    if (!task.columnId || !columns.some((c) => c.id === task.columnId)) {
      task.columnId = columnForStatus(columns, task.status)?.id ?? task.columnId
    }
    if (typeof task.position !== 'number') task.position = index
  })
  return db
}

interface MoveInput {
  taskId: ID
  columnId: ID
  /** Insert before this task. Null or undefined appends to the end of the column. */
  beforeId?: ID | null
}

/**
 * Pure move/reorder used by both the service and the optimistic cache update.
 * Keeps every other field of every task untouched; only column, status, completion time and positions change.
 */
export function moveTaskInList(
  tasks: Task[],
  columns: BoardColumn[],
  { taskId, columnId, beforeId }: MoveInput,
): Task[] {
  const moving = tasks.find((t) => t.id === taskId)
  const column = columns.find((c) => c.id === columnId)
  if (!moving || !column) return tasks

  const target = sortByPosition(tasks.filter((t) => t.columnId === columnId && t.id !== taskId))
  const at = beforeId ? target.findIndex((t) => t.id === beforeId) : -1
  const placed = [...target]
  placed.splice(at === -1 ? placed.length : at, 0, moving)
  const positions = new Map(placed.map((t, i) => [t.id, i + 1]))

  const changedStatus = moving.status !== column.category
  const stamp = new Date().toISOString()
  return tasks.map((t) => {
    if (t.id === taskId) {
      return {
        ...t,
        columnId,
        status: column.category,
        position: positions.get(t.id) ?? t.position,
        completedAt: !changedStatus ? t.completedAt : column.category === 'done' ? stamp : null,
      }
    }
    return positions.has(t.id) ? { ...t, position: positions.get(t.id) as number } : t
  })
}
