import { delay, getDb, nextId, updateDb } from '@/data/mock-db'
import type { BoardColumn, ID, TaskStatus } from '@/types'
import { moveTaskInList, sortByPosition, sortColumns } from '@/utils/board'

const sameName = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

export const columnsService = {
  list: (projectId: ID) =>
    delay(sortColumns(getDb().boardColumns.filter((c) => c.projectId === projectId))),

  create: (projectId: ID, input: { name: string; category: TaskStatus }) => {
    const name = input.name.trim()
    if (!name) return Promise.reject(new Error('Column name is required'))
    const existing = getDb().boardColumns.filter((c) => c.projectId === projectId)
    if (existing.some((c) => sameName(c.name, name)))
      return Promise.reject(new Error(`A column named "${name}" already exists`))
    const column: BoardColumn = {
      id: nextId('col'),
      projectId,
      name,
      category: input.category,
      order: Math.max(-1, ...existing.map((c) => c.order)) + 1,
    }
    updateDb((db) => {
      db.boardColumns.push(column)
    })
    return delay(column)
  },

  rename: (id: ID, nameInput: string) => {
    const name = nameInput.trim()
    const column = getDb().boardColumns.find((c) => c.id === id)
    if (!column) return Promise.reject(new Error('Column not found'))
    if (!name) return Promise.reject(new Error('Column name is required'))
    const clash = getDb().boardColumns.some(
      (c) => c.projectId === column.projectId && c.id !== id && sameName(c.name, name),
    )
    if (clash) return Promise.reject(new Error(`A column named "${name}" already exists`))
    updateDb((db) => {
      const target = db.boardColumns.find((c) => c.id === id)
      if (target) target.name = name
    })
    return delay(true)
  },

  /**
   * Deleting a column never deletes tasks. A column that still has tasks can only be removed together
   * with an explicit reassignment of every one of them to another column of the same project.
   */
  remove: (id: ID, moveToId: ID | null, actorId: string) => {
    const column = getDb().boardColumns.find((c) => c.id === id)
    if (!column) return Promise.reject(new Error('Column not found'))
    const siblings = getDb().boardColumns.filter((c) => c.projectId === column.projectId)
    if (siblings.length <= 1) return Promise.reject(new Error('A board needs at least one column'))
    const inColumn = getDb().tasks.filter((t) => t.columnId === id)
    if (inColumn.length > 0) {
      const target = siblings.find((c) => c.id === moveToId && c.id !== id)
      if (!target)
        return Promise.reject(
          new Error(`Move the ${inColumn.length} task(s) to another column before deleting`),
        )
    }
    updateDb((db) => {
      if (inColumn.length > 0) {
        const target = db.boardColumns.find((c) => c.id === moveToId) as BoardColumn
        const cols = db.boardColumns.filter((c) => c.projectId === column.projectId)
        sortByPosition(db.tasks.filter((t) => t.columnId === id)).forEach((t) => {
          db.tasks = moveTaskInList(db.tasks, cols, {
            taskId: t.id,
            columnId: target.id,
            beforeId: null,
          })
          const moved = db.tasks.find((x) => x.id === t.id)
          if (moved) {
            db.activity.unshift({
              id: nextId('a'),
              projectId: moved.projectId,
              taskId: moved.id,
              actorId,
              message: `moved ${moved.key} to ${target.name} (column "${column.name}" was deleted)`,
              createdAt: new Date().toISOString(),
            })
          }
        })
      }
      db.boardColumns = db.boardColumns.filter((c) => c.id !== id)
    })
    return delay(true)
  },
}
