import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PriorityIcon } from '@/components/common/priority-icon'
import { TaskStatusBadge } from '@/components/common/status-badge'
import { EmptyState } from '@/components/common/states'
import { MemberAvatar } from '@/components/ui/avatar'
import { PRIORITY_ORDER, TASK_STATUSES } from '@/constants'
import { cn } from '@/lib/utils'
import type { Member, Sprint, Task } from '@/types'
import { DueDate, PointsPill } from './task-meta'

type SortKey = 'key' | 'title' | 'status' | 'priority' | 'assignee' | 'sprint' | 'due' | 'points'

interface Props {
  tasks: Task[]
  members: Member[]
  sprints: Sprint[]
  onOpen: (task: Task) => void
  /** Extra trailing column, e.g. a "Resolve" button. */
  renderAction?: (task: Task) => React.ReactNode
  actionLabel?: string
}

type Sort = { key: SortKey; dir: 1 | -1 }

function SortHead({
  k,
  sort,
  onSort,
  children,
  className,
}: {
  k: SortKey
  sort: Sort
  onSort: (key: SortKey) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <th
      className={className}
      aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => onSort(k)}
        className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-foreground"
      >
        {children}
        {sort.key === k ? (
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

export function TaskTable({ tasks, members, sprints, onOpen, renderAction, actionLabel }: Props) {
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

  if (tasks.length === 0)
    return (
      <EmptyState
        title="No tasks match"
        description="Adjust the filters or create a task."
        className="m-3"
      />
    )

  const head = (k: SortKey, label: string, className?: string) => (
    <SortHead k={k} sort={sort} onSort={onSort} className={className}>
      {label}
    </SortHead>
  )

  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[760px]">
        <thead>
          <tr>
            {head('key', 'Key', 'w-20')}
            {head('title', 'Title')}
            {head('status', 'Status', 'w-28')}
            {head('priority', 'Pri', 'w-14')}
            {head('assignee', 'Assignee', 'w-32')}
            {head('sprint', 'Sprint', 'w-24')}
            {head('due', 'Due', 'w-20')}
            {head('points', 'Pts', 'w-12 text-right')}
            {renderAction && <th className="w-24">{actionLabel}</th>}
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => {
            const assignee = members.find((m) => m.id === task.assigneeId)
            return (
              <tr key={task.id}>
                <td className="font-mono text-2xs text-muted-foreground">{task.key}</td>
                <td className="max-w-0">
                  <button
                    type="button"
                    onClick={() => onOpen(task)}
                    className={cn(
                      'block w-full truncate text-left font-medium hover:text-primary',
                      task.status === 'done' && 'text-muted-foreground line-through',
                    )}
                  >
                    {task.title}
                  </button>
                </td>
                <td>
                  <TaskStatusBadge status={task.status} />
                </td>
                <td>
                  <PriorityIcon priority={task.priority} />
                </td>
                <td>
                  <span className="flex items-center gap-1.5">
                    <MemberAvatar member={assignee} className="size-5" />
                    <span className="truncate text-xs">{assignee?.name ?? 'Unassigned'}</span>
                  </span>
                </td>
                <td className="text-xs text-muted-foreground">
                  {sprints.find((s) => s.id === task.sprintId)?.name ?? 'Backlog'}
                </td>
                <td>
                  <DueDate task={task} />
                </td>
                <td className="text-right">
                  <PointsPill points={task.storyPoints} />
                </td>
                {renderAction && <td>{renderAction(task)}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
