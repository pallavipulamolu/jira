import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EmptyState } from '@/components/common/states'
import type { BoardColumn, Member, Task } from '@/types'
import { sortByPosition } from '@/utils/board'
import { INTRO_TOTAL_MS, KanbanColumn } from './kanban-column'
import { TaskCard } from './task-card'

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Prefer a card under the pointer (to reorder); fall back to the column it is over, then nearest corners. */
const collisions: CollisionDetection = (args) => {
  const within = pointerWithin(args)
  const cards = within.filter((hit) => !String(hit.id).startsWith('col:'))
  if (cards.length > 0) return cards
  return within.length > 0 ? within : closestCorners(args)
}

interface KanbanBoardProps {
  columns: BoardColumn[]
  /** Tasks to show (already filtered). */
  tasks: Task[]
  members: Member[]
  /** Insert before `beforeId`, or at the end of the column when null. */
  onMove: (taskId: string, columnId: string, beforeId: string | null) => void
  onOpen: (task: Task) => void
  onAddTask: (columnId: string) => void
  onRenameColumn: (column: BoardColumn) => void
  onDeleteColumn: (column: BoardColumn) => void
  /** True when the scope has tasks but the filters hid them all. */
  filtered?: boolean
}

export function KanbanBoard({
  columns,
  tasks,
  members,
  onMove,
  onOpen,
  onAddTask,
  onRenameColumn,
  onDeleteColumn,
  filtered,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<string | null>(null)
  // The entrance animation runs once, when the board mounts. Later moves and filters never replay it.
  const [intro, setIntro] = useState(() => !prefersReducedMotion())
  const introOnMount = useRef(intro)
  const columnCountOnMount = useRef(columns.length)
  useEffect(() => {
    if (!introOnMount.current) return
    const timer = setTimeout(() => setIntro(false), INTRO_TOTAL_MS(columnCountOnMount.current))
    return () => clearTimeout(timer)
  }, [])

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short press-and-hold starts a drag on touch, so swiping still scrolls the column.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const byColumn = useMemo(() => {
    const map = new Map<string, Task[]>()
    columns.forEach((c) => map.set(c.id, []))
    sortByPosition(tasks).forEach((t) => map.get(t.columnId)?.push(t))
    return map
  }, [columns, tasks])
  const active = tasks.find((task) => task.id === activeId)

  const columnOf = (overId: string): string | undefined =>
    overId.startsWith('col:') ? overId.slice(4) : tasks.find((t) => t.id === overId)?.columnId

  const handleStart = (event: DragStartEvent) => setActiveId(String(event.active.id))
  const handleOver = (event: DragOverEvent) =>
    setOverColumn(event.over ? (columnOf(String(event.over.id)) ?? null) : null)
  const reset = () => {
    setActiveId(null)
    setOverColumn(null)
  }

  const handleEnd = (event: DragEndEvent) => {
    reset()
    const dragged = tasks.find((t) => t.id === event.active.id)
    if (!dragged || !event.over) return
    const overId = String(event.over.id)
    const columnId = columnOf(overId)
    if (!columnId) return
    const list = byColumn.get(columnId) ?? []
    const sameColumn = dragged.columnId === columnId

    let beforeId: string | null = null
    if (!overId.startsWith('col:')) {
      const overIndex = list.findIndex((t) => t.id === overId)
      const fromIndex = list.findIndex((t) => t.id === dragged.id)
      if (sameColumn && fromIndex === overIndex) return
      // Dragging down within a column lands after the hovered card; every other case lands before it.
      beforeId = sameColumn && fromIndex < overIndex ? (list[overIndex + 1]?.id ?? null) : overId
    }
    if (sameColumn) {
      const fromIndex = list.findIndex((t) => t.id === dragged.id)
      const nextSibling = list[fromIndex + 1]?.id ?? null
      if (beforeId === nextSibling) return // dropped where it already is
    }
    onMove(dragged.id, columnId, beforeId)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisions}
      onDragStart={handleStart}
      onDragOver={handleOver}
      onDragEnd={handleEnd}
      onDragCancel={reset}
    >
      {tasks.length === 0 && (
        <EmptyState
          title={filtered ? 'No tasks match' : 'No tasks here yet'}
          description={
            filtered
              ? 'Adjust the filters, or add a task with Add Task in any column.'
              : 'Use Add Task at the top of any column to create one.'
          }
          className="mb-2 shrink-0 py-4"
        />
      )}
      {/* Horizontal scroll lives here; vertical scroll lives inside each column. */}
      <div className="flex min-h-[320px] min-w-0 flex-1 gap-2.5 overflow-x-auto overflow-y-hidden pb-1">
        {columns.map((column, index) => (
          <KanbanColumn
            key={column.id}
            column={column}
            index={index}
            tasks={byColumn.get(column.id) ?? []}
            members={members}
            intro={intro}
            highlighted={overColumn === column.id && !!activeId}
            onOpen={onOpen}
            onAddTask={onAddTask}
            onRename={onRenameColumn}
            onDelete={onDeleteColumn}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180 }}>
        {active && (
          <TaskCard
            task={active}
            assignee={members.find((m) => m.id === active.assigneeId)}
            dragging
          />
        )}
      </DragOverlay>
    </DndContext>
  )
}
