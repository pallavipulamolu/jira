import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isWeekend,
  parseISO,
  startOfDay,
} from 'date-fns'
import { Diamond } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { StatusDot } from '@/components/common/status-badge'
import { MemberAvatar } from '@/components/ui/avatar'
import { STATUS_META } from '@/constants'
import { cn } from '@/lib/utils'
import type { Member, Milestone, Sprint, Task } from '@/types'
import { today } from '@/utils/format'

const ROW_H = 30
const HEAD_H = 44
const LEFT_W = 236

type Row =
  | { kind: 'sprint'; sprint: Sprint | null; label: string; count: number }
  | { kind: 'task'; task: Task }

interface Props {
  tasks: Task[]
  sprints: Sprint[]
  milestones: Milestone[]
  members: Member[]
  dayWidth: number
  onOpen: (task: Task) => void
}

const dayIndex = (date: string, origin: Date): number =>
  differenceInCalendarDays(startOfDay(parseISO(date)), origin)

export function Gantt({ tasks, sprints, milestones, members, dayWidth, onOpen }: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  const model = useMemo(() => {
    const scheduled = tasks.filter((t) => t.startDate && t.dueDate)
    const dates = [
      ...scheduled.flatMap((t) => [t.startDate as string, t.dueDate as string]),
      ...sprints.flatMap((s) => [s.startDate, s.endDate]),
      ...milestones.map((m) => m.date),
    ]
    const now = startOfDay(today())
    const min = dates.reduce((a, d) => (d < a ? d : a), format(addDays(now, -7), 'yyyy-MM-dd'))
    const max = dates.reduce((a, d) => (d > a ? d : a), format(addDays(now, 21), 'yyyy-MM-dd'))
    const origin = addDays(startOfDay(parseISO(min)), -2)
    const end = addDays(startOfDay(parseISO(max)), 4)
    const days = eachDayOfInterval({ start: origin, end })

    const groups: Row[] = []
    const ordered = [...sprints].sort((a, b) => a.startDate.localeCompare(b.startDate))
    for (const sprint of ordered) {
      const list = scheduled.filter((t) => t.sprintId === sprint.id)
      if (list.length === 0 && sprint.status === 'completed') continue
      groups.push({ kind: 'sprint', sprint, label: sprint.name, count: list.length })
      list
        .sort((a, b) => (a.startDate as string).localeCompare(b.startDate as string))
        .forEach((task) => groups.push({ kind: 'task', task }))
    }
    const loose = scheduled.filter((t) => t.sprintId === null)
    if (loose.length) {
      groups.push({ kind: 'sprint', sprint: null, label: 'Backlog', count: loose.length })
      loose.forEach((task) => groups.push({ kind: 'task', task }))
    }
    return { origin, days, rows: groups, unscheduled: tasks.length - scheduled.length, now }
  }, [tasks, sprints, milestones])

  const { origin, days, rows, now } = model
  const width = days.length * dayWidth
  const height = rows.length * ROW_H
  const todayX = (differenceInCalendarDays(now, origin) + 0.5) * dayWidth

  useEffect(() => {
    scroller.current?.scrollTo({ left: Math.max(0, todayX - 160), behavior: 'auto' })
  }, [todayX])

  const rowIndex = new Map<string, number>()
  rows.forEach((row, i) => {
    if (row.kind === 'task') rowIndex.set(row.task.id, i)
  })
  const barBox = (t: Task) => {
    const x = dayIndex(t.startDate as string, origin) * dayWidth
    const w = Math.max(
      (dayIndex(t.dueDate as string, origin) - dayIndex(t.startDate as string, origin) + 1) *
        dayWidth,
      dayWidth,
    )
    return { x, w }
  }

  const arrows = rows.flatMap((row) => {
    if (row.kind !== 'task') return []
    return row.task.dependsOn.flatMap((depId) => {
      const from = tasks.find((t) => t.id === depId)
      const fromIdx = rowIndex.get(depId)
      const toIdx = rowIndex.get(row.task.id)
      if (!from || fromIdx === undefined || toIdx === undefined) return []
      const a = barBox(from)
      const b = barBox(row.task)
      const y1 = fromIdx * ROW_H + ROW_H / 2
      const y2 = toIdx * ROW_H + ROW_H / 2
      const x1 = a.x + a.w
      const x2 = b.x
      const midX = Math.max(x1 + 8, Math.min(x2 - 8, (x1 + x2) / 2))
      const d =
        x2 >= x1 + 12
          ? `M${x1},${y1} H${midX} V${y2} H${x2 - 1}`
          : `M${x1},${y1} H${x1 + 8} V${(y1 + y2) / 2} H${x2 - 8} V${y2} H${x2 - 1}`
      return [{ id: `${depId}-${row.task.id}`, d, blocked: from.status !== 'done' }]
    })
  })

  return (
    <div className="flex max-h-[calc(100vh-15rem)] min-h-[320px] overflow-y-auto rounded-lg">
      <div className="shrink-0 border-r bg-card" style={{ width: LEFT_W }}>
        <div
          className="flex items-end border-b bg-surface-sunken/60 px-3 pb-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground"
          style={{ height: HEAD_H }}
        >
          Task
        </div>
        {rows.map((row) =>
          row.kind === 'sprint' ? (
            <div
              key={`s-${row.label}`}
              className="flex items-center gap-2 border-b bg-accent/50 px-3 text-xs font-semibold"
              style={{ height: ROW_H }}
            >
              <span className="truncate">{row.label}</span>
              <span className="text-2xs font-normal text-muted-foreground">{row.count} tasks</span>
            </div>
          ) : (
            <button
              key={row.task.id}
              type="button"
              onClick={() => onOpen(row.task)}
              className="flex w-full items-center gap-1.5 border-b px-3 text-left text-xs transition-colors hover:bg-accent/40"
              style={{ height: ROW_H }}
            >
              <StatusDot status={row.task.status} />
              <span className="font-mono text-2xs text-muted-foreground">{row.task.key}</span>
              <span className="min-w-0 flex-1 truncate">{row.task.title}</span>
              <MemberAvatar
                member={members.find((m) => m.id === row.task.assigneeId)}
                className="size-4 text-[8px]"
              />
            </button>
          ),
        )}
      </div>

      <div
        ref={scroller}
        className="min-w-0 flex-1 overflow-x-auto bg-card"
        tabIndex={0}
        aria-label="Timeline, scroll horizontally"
      >
        <div className="relative" style={{ width, height: height + HEAD_H }}>
          {/* header */}
          <div
            className="sticky top-0 z-10 flex border-b bg-surface-sunken"
            style={{ height: HEAD_H, width }}
          >
            <span
              className="pointer-events-none absolute bottom-0 z-10 -translate-x-1/2 rounded-t bg-status-critical px-1.5 py-px text-2xs font-semibold text-white"
              style={{ left: todayX }}
            >
              Today
            </span>
            {days.map((day) => {
              const first = day.getDate() === 1 || day.getTime() === days[0].getTime()
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'shrink-0 border-l border-border/50 text-center',
                    isWeekend(day) && 'bg-muted/60',
                  )}
                  style={{ width: dayWidth }}
                >
                  <div className="h-5 overflow-visible whitespace-nowrap px-1 text-left text-2xs font-semibold text-foreground/80">
                    {first ? format(day, 'MMM yyyy') : ''}
                  </div>
                  <div className="text-2xs text-muted-foreground">
                    {dayWidth >= 20 ? format(day, 'd') : day.getDay() === 1 ? format(day, 'd') : ''}
                  </div>
                </div>
              )
            })}
          </div>
          {/* weekend + row backgrounds */}
          <div className="absolute inset-x-0" style={{ top: HEAD_H, height }}>
            {days.map(
              (day, i) =>
                isWeekend(day) && (
                  <div
                    key={i}
                    className="absolute inset-y-0 bg-muted/40"
                    style={{ left: i * dayWidth, width: dayWidth }}
                  />
                ),
            )}
            {rows.map((row, i) => (
              <div
                key={i}
                className={cn(
                  'absolute inset-x-0 border-b',
                  row.kind === 'sprint' && 'bg-accent/30',
                )}
                style={{ top: i * ROW_H, height: ROW_H }}
              />
            ))}

            {/* sprint bands */}
            {rows.map(
              (row, i) =>
                row.kind === 'sprint' &&
                row.sprint && (
                  <div
                    key={`b-${row.sprint.id}`}
                    className="absolute flex items-center overflow-hidden rounded bg-primary/15 px-1.5 text-2xs font-medium text-primary ring-1 ring-primary/30"
                    title={`${row.sprint.name}: ${row.sprint.startDate} to ${row.sprint.endDate}`}
                    style={{
                      top: i * ROW_H + 6,
                      height: ROW_H - 12,
                      left: dayIndex(row.sprint.startDate, origin) * dayWidth,
                      width:
                        (dayIndex(row.sprint.endDate, origin) -
                          dayIndex(row.sprint.startDate, origin) +
                          1) *
                        dayWidth,
                    }}
                  >
                    <span className="truncate">
                      {row.sprint.name} · {row.sprint.status}
                    </span>
                  </div>
                ),
            )}

            {/* milestones */}
            {milestones.map((m) => {
              const x = (dayIndex(m.date, origin) + 0.5) * dayWidth
              return (
                <div
                  key={m.id}
                  className="pointer-events-none absolute inset-y-0 border-l border-dashed border-primary/60"
                  style={{ left: x }}
                >
                  <span className="absolute -top-px left-1 flex items-center gap-1 whitespace-nowrap rounded bg-primary px-1.5 py-px text-2xs font-medium text-primary-foreground shadow-card">
                    <Diamond className="size-2.5" aria-hidden="true" />
                    {m.name}
                  </span>
                </div>
              )
            })}

            {/* today */}
            <div
              className="pointer-events-none absolute inset-y-0 z-[5] w-px bg-status-critical"
              style={{ left: todayX }}
            />

            {/* task bars */}
            {rows.map((row, i) => {
              if (row.kind !== 'task') return null
              const { x, w } = barBox(row.task)
              const meta = STATUS_META[row.task.status]
              return (
                <button
                  key={row.task.id}
                  type="button"
                  onClick={() => onOpen(row.task)}
                  aria-label={`${row.task.key} ${row.task.title}, ${row.task.startDate} to ${row.task.dueDate}`}
                  title={`${row.task.key} · ${row.task.title}\n${row.task.startDate} → ${row.task.dueDate}`}
                  className={cn(
                    'absolute z-[6] flex items-center overflow-hidden rounded px-1.5 text-left text-2xs font-medium text-white shadow-card transition-all hover:brightness-110 hover:shadow-lift',
                    meta.bar,
                  )}
                  style={{ left: x, width: w, top: i * ROW_H + 6, height: ROW_H - 12 }}
                >
                  <span className="truncate">{w > 70 ? row.task.title : ''}</span>
                </button>
              )
            })}

            {/* dependencies */}
            <svg
              className="pointer-events-none absolute left-0 top-0 z-[7]"
              width={width}
              height={height}
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="dep-arrow"
                  viewBox="0 0 6 6"
                  refX="5"
                  refY="3"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 z" fill="currentColor" />
                </marker>
              </defs>
              {arrows.map((a) => (
                <path
                  key={a.id}
                  d={a.d}
                  fill="none"
                  strokeWidth={1.25}
                  markerEnd="url(#dep-arrow)"
                  className={a.blocked ? 'text-status-critical' : 'text-muted-foreground'}
                  stroke="currentColor"
                  strokeDasharray={a.blocked ? undefined : '3 2'}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
