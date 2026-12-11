import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { PriorityIcon } from '@/components/common/priority-icon'
import { PriorityBadge, TaskStatusBadge } from '@/components/common/status-badge'
import { EmptyState } from '@/components/common/states'
import { MemberAvatar } from '@/components/ui/avatar'
import { PRIORITY_ORDER, TASK_STATUSES } from '@/constants'
import { cn } from '@/lib/utils'
import type { Member, Sprint, Task } from '@/types'
import { DueDate, PointsPill } from './task-meta'

export type SortKey =
  'key' | 'title' | 'status' | 'priority' | 'assignee' | 'sprint' | 'due' | 'points'
export type ColumnId =
  | 'key'
  | 'title'
  | 'status'
  | 'priority'
  | 'priorityBadge'
  | 'assignee'
  | 'sprint'
  | 'due'
  | 'points'

export const DEFAULT_COLUMNS: ColumnId[] = [
  'key',
  'title',
  'status',
  'priority',
  'assignee',
  'sprint',
  'due',
  'points',
]

interface Selection {
  selected: ReadonlySet<string>
  onChange: (next: Set<string>) => void
}

interface Props {
  tasks: Task[]
  members: Member[]
  sprints: Sprint[]
  onOpen: (task: Task) => void
  /** Column order. Defaults to the List/Issues layout. */
  columns?: ColumnId[]
  /** Adds a leading checkbox column with select-all. */
  selection?: Selection
  /** Extra trailing column, e.g. a "Resolve" button or a row menu. */
  renderAction?: (task: Task) => ReactNode
  actionLabel?: string
  emptyTitle?: string
  emptyDescription?: string
}

type Sort = { key: SortKey; dir: 1 | -1 }

interface ColumnMeta {
  label: string
  sort: SortKey
  className?: string
  cellClassName?: string
}

const COLUMN_META: Record<ColumnId, ColumnMeta> = {
  key: { label: 'ID', sort: 'key', className: 'w-24' },
  title: { label: 'Title', sort: 'title', cellClassName: 'max-w-0' },
  status: { label: 'Status', sort: 'status', className: 'w-28' },
  priority: { label: 'Pri', sort: 'priority', className: 'w-14' },
  priorityBadge: { label: 'Priority', sort: 'priority', className: 'w-24' },
  assignee: { label: 'Assignee', sort: 'assignee', className: 'w-36' },
  sprint: { label: 'Sprint', sort: 'sprint', className: 'w-24' },
  due: { label: 'Due', sort: 'due', className: 'w-20' },
  points: {
    label: 'Pts',
    sort: 'points',
    className: 'w-14 text-right',
    cellClassName: 'text-right',
  },
}

interface CellContext {
  members: Member[]
  sprints: Sprint[]
  onOpen: (task: Task) => void
}

function renderCell(id: ColumnId, t: Task, { members, sprints, onOpen }: CellContext): ReactNode {
  switch (id) {
    case 'key':
      return <span className="font-mono text-2xs text-muted-foreground">{t.key}</span>
    case 'title':
      return (
        <button
          type="button"
          onClick={() => onOpen(t)}
          className={cn(
            'block w-full truncate text-left font-medium hover:text-primary',
            t.status === 'done' && 'text-muted-foreground line-through',
          )}
        >
          {t.title}
        </button>
      )
    case 'status':
      return <TaskStatusBadge status={t.status} />
    case 'priority':
      return <PriorityIcon priority={t.priority} />
    case 'priorityBadge':
      return <PriorityBadge priority={t.priority} />
    case 'assignee': {
      const a = members.find((m) => m.id === t.assigneeId)
      return (
        <span className="flex items-center gap-1.5">
          <MemberAvatar member={a} className="size-5" />
          <span className="truncate text-xs">{a?.name ?? 'Unassigned'}</span>
        </span>
      )
    }
    case 'sprint':
      return (
        <span className="text-xs text-muted-foreground">
          {sprints.find((s) => s.id === t.sprintId)?.name ?? 'Backlog'}
        </span>
      )
    case 'due':
      return <DueDate task={t} />
    case 'points':
      return <PointsPill points={t.storyPoints} />
  }
}

function SortHead({
  def,
  sort,
  onSort,
}: {
  def: ColumnMeta
  sort: Sort
  onSort: (key: SortKey) => void
}) {
  const active = sort.key === def.sort
  return (
    <th
      className={def.className}
      aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => onSort(def.sort)}
        className={cn(
          'inline-flex items-center gap-1 uppercase tracking-wider hover:text-foreground',
          def.className?.includes('text-right') && 'flex-row-reverse',
        )}
      >
        {def.label}
        {active ? (
          sort.dir === 1 ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <ChevronsUpDown className="size-3 opacity-40" />
        )}
      </button>
    </th>
  )
}

export function TaskTable({
  tasks,
  members,
  sprints,
  onOpen,
  columns = DEFAULT_COLUMNS,
  selection,
  renderAction,
  actionLabel,
  emptyTitle = 'No tasks match',
  emptyDescription = 'Adjust the filters or create a task.',
}: Props) {
  const [sort, setSort] = useState<Sort>({ key: 'priority', dir: 1 })
  const onSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }))

  const sorted = useMemo(() => {
    const name = (id: string | null) => members.find((m) => m.id === id)?.name ?? '~'
    const sprintName = (id: string | null) => sprints.find((s) => s.id === id)?.name ?? '~'
    const value = (t: Task): string | number => {
      switch (sort.key) {
        case 'key':
          return t.key.padStart(10, '0')
        case 'title':
          return t.title.toLowerCase()
        case 'status':
          return TASK_STATUSES.findIndex((s) => s.value === t.status)
        case 'priority':
          return PRIORITY_ORDER[t.priority]
        case 'assignee':
          return name(t.assigneeId)
        case 'sprint':
          return sprintName(t.sprintId)
        case 'due':
          return t.dueDate ?? '9999'
        case 'points':
          return t.storyPoints
      }
    }
    return [...tasks].sort(
      (a, b) => (value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0) * sort.dir,
    )
  }, [tasks, sort, members, sprints])

  const ctx: CellContext = { members, sprints, onOpen }

  if (tasks.length === 0)
    return <EmptyState title={emptyTitle} description={emptyDescription} className="m-3" />

  const ids = sorted.map((t) => t.id)
  const selectedCount = selection ? ids.filter((id) => selection.selected.has(id)).length : 0
  const toggleAll = () => {
    if (!selection) return
    const next = new Set(selection.selected)
    if (selectedCount === ids.length) ids.forEach((id) => next.delete(id))
    else ids.forEach((id) => next.add(id))
    selection.onChange(next)
  }
  const toggleOne = (id: string) => {
    if (!selection) return
    const next = new Set(selection.selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    selection.onChange(next)
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[860px]">
        <thead>
          <tr>
            {selection && (
              <th className="w-9">
                <input
                  type="checkbox"
                  aria-label="Select all tasks"
                  className="size-3.5 accent-[hsl(var(--primary))]"
                  checked={selectedCount === ids.length && ids.length > 0}
                  ref={(el) => {
                    if (el) el.indeterminate = selectedCount > 0 && selectedCount < ids.length
                  }}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((id) => (
              <SortHead key={id} def={COLUMN_META[id]} sort={sort} onSort={onSort} />
            ))}
            {renderAction && <th className="w-16 text-right">{actionLabel}</th>}
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => (
            <tr key={task.id} className={cn(selection?.selected.has(task.id) && 'bg-accent/50')}>
              {selection && (
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select ${task.key}`}
                    className="size-3.5 accent-[hsl(var(--primary))]"
                    checked={selection.selected.has(task.id)}
                    onChange={() => toggleOne(task.id)}
                  />
                </td>
              )}
              {columns.map((id) => (
                <td key={id} className={COLUMN_META[id].cellClassName}>
                  {renderCell(id, task, ctx)}
                </td>
              ))}
              {renderAction && <td className="text-right">{renderAction(task)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
