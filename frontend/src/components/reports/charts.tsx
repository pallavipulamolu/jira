import type { ReactElement } from 'react'
import {
  Area,
  Bar,
  ComposedChart,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/common/states'
import { CHART_PALETTE as C } from '@/constants'
import type {
  BurndownPoint,
  CompletionPoint,
  DailyActivityPoint,
  StatusSlice,
  VelocityPoint,
  WorkloadPoint,
} from '@/utils/analytics'

const axis = { fontSize: 11, fill: C.axis }
const tooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: '1px solid #e5e7eb',
  boxShadow: '0 8px 24px -4px rgb(15 20 50 / .18)',
  padding: '6px 10px',
}
const legend = { fontSize: 11, paddingTop: 4 }
const margin = { left: -22, right: 6, top: 6, bottom: 0 }

function ChartFrame({
  label,
  height = 190,
  children,
  isEmpty,
}: {
  label: string
  height?: number
  children: ReactElement
  isEmpty?: boolean
}) {
  if (isEmpty)
    return (
      <EmptyState
        title="No data yet"
        description="This chart fills in as work is completed."
        className="py-6"
      />
    )
  return (
    <div role="img" aria-label={label} style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}

const grid = <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />

export function BurndownChart({ data, height }: { data: BurndownPoint[]; height?: number }) {
  return (
    <ChartFrame label="Sprint burndown chart" height={height} isEmpty={data.length === 0}>
      <ComposedChart data={data} margin={margin}>
        <defs>
          <linearGradient id="burn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.primary} stopOpacity={0.25} />
            <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis
          dataKey="label"
          tick={axis}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={legend} iconType="plainline" />
        <Line
          type="linear"
          dataKey="ideal"
          name="Ideal"
          stroke={C.todo}
          strokeDasharray="4 4"
          dot={false}
          strokeWidth={1.5}
        />
        <Area
          type="monotone"
          dataKey="remaining"
          name="Remaining pts"
          stroke={C.primary}
          strokeWidth={2}
          fill="url(#burn)"
          connectNulls={false}
          dot={{ r: 2.5, fill: C.primary }}
        />
      </ComposedChart>
    </ChartFrame>
  )
}

export function VelocityChart({ data, height }: { data: VelocityPoint[]; height?: number }) {
  return (
    <ChartFrame
      label="Planned versus completed story points per sprint"
      height={height}
      isEmpty={data.length === 0}
    >
      <BarChart data={data} margin={margin} barGap={2}>
        {grid}
        <XAxis dataKey="sprint" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Legend wrapperStyle={legend} iconType="circle" iconSize={7} />
        <Bar
          dataKey="planned"
          name="Planned"
          fill={C.grid}
          stroke="#d4d8e6"
          radius={[3, 3, 0, 0]}
          maxBarSize={22}
        />
        <Bar
          dataKey="completed"
          name="Completed"
          fill={C.primary}
          radius={[3, 3, 0, 0]}
          maxBarSize={22}
        />
      </BarChart>
    </ChartFrame>
  )
}

export function CarryOverChart({ data, height }: { data: VelocityPoint[]; height?: number }) {
  return (
    <ChartFrame label="Tasks carried over per sprint" height={height} isEmpty={data.length === 0}>
      <BarChart data={data} margin={margin}>
        {grid}
        <XAxis dataKey="sprint" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Bar
          dataKey="carriedOver"
          name="Tasks carried over"
          fill={C.review}
          radius={[3, 3, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ChartFrame>
  )
}

export function WorkloadChart({ data, height }: { data: WorkloadPoint[]; height?: number }) {
  return (
    <ChartFrame
      label="Story points per team member by status"
      height={height}
      isEmpty={data.length === 0}
    >
      <BarChart data={data} margin={margin} layout="vertical" barSize={11}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.grid} horizontal={false} />
        <XAxis type="number" tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          tick={axis}
          tickLine={false}
          axisLine={false}
          width={68}
          interval={0}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Legend wrapperStyle={legend} iconType="circle" iconSize={7} />
        <Bar dataKey="done" name="Done" stackId="a" fill={C.done} />
        <Bar dataKey="review" name="In Review" stackId="a" fill={C.review} />
        <Bar dataKey="inProgress" name="In Progress" stackId="a" fill={C.progress} />
        <Bar dataKey="todo" name="To Do" stackId="a" fill={C.todo} radius={[0, 3, 3, 0]} />
      </BarChart>
    </ChartFrame>
  )
}

export function ActivityChart({ data, height }: { data: DailyActivityPoint[]; height?: number }) {
  return (
    <ChartFrame
      label="Commits and pull requests per day"
      height={height}
      isEmpty={data.every((d) => d.commits + d.pullRequests === 0)}
    >
      <BarChart data={data} margin={margin}>
        {grid}
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Legend wrapperStyle={legend} iconType="circle" iconSize={7} />
        <Bar
          dataKey="commits"
          name="Commits"
          fill={C.primarySoft}
          radius={[3, 3, 0, 0]}
          maxBarSize={18}
        />
        <Bar
          dataKey="pullRequests"
          name="Pull requests"
          fill={C.primary}
          radius={[3, 3, 0, 0]}
          maxBarSize={18}
        />
      </BarChart>
    </ChartFrame>
  )
}

export function CompletionChart({ data, height }: { data: CompletionPoint[]; height?: number }) {
  return (
    <ChartFrame
      label="Tasks completed per day"
      height={height}
      isEmpty={data.every((d) => d.tasks === 0)}
    >
      <BarChart data={data} margin={margin}>
        {grid}
        <XAxis
          dataKey="label"
          tick={axis}
          tickLine={false}
          axisLine={false}
          interval={data.length > 7 ? 1 : 0}
        />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Bar
          dataKey="tasks"
          name="Tasks completed"
          fill={C.done}
          radius={[3, 3, 0, 0]}
          maxBarSize={20}
        />
      </BarChart>
    </ChartFrame>
  )
}

const SLICE_COLORS: Record<StatusSlice['status'], string> = {
  done: C.done,
  in_review: C.review,
  in_progress: C.progress,
  todo: C.todo,
}

export function StatusDonut({ data, height = 150 }: { data: StatusSlice[]; height?: number }) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0)
  return (
    <div className="flex items-center gap-3">
      <div
        role="img"
        aria-label="Task status distribution"
        style={{ height, width: height }}
        className="relative shrink-0"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((slice) => (
                <Cell key={slice.status} fill={SLICE_COLORS[slice.status]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular text-xl font-semibold leading-none">{total}</span>
          <span className="text-2xs text-muted-foreground">tasks</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5 text-xs">
        {data.map((slice) => (
          <li key={slice.status} className="flex items-center gap-2">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: SLICE_COLORS[slice.status] }}
              aria-hidden="true"
            />
            <span className="flex-1 truncate text-muted-foreground">{slice.name}</span>
            <span className="tabular font-semibold">{slice.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ContributionChart({
  data,
  height,
}: {
  data: { name: string; points: number; tasks: number }[]
  height?: number
}) {
  return (
    <ChartFrame
      label="Story points completed per member in the last 7 days"
      height={height}
      isEmpty={data.every((d) => d.points === 0)}
    >
      <BarChart data={data} margin={margin}>
        {grid}
        <XAxis dataKey="name" tick={axis} tickLine={false} axisLine={false} interval={0} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f1f2f9' }} />
        <Bar
          dataKey="points"
          name="Points done (7d)"
          fill={C.primary}
          radius={[3, 3, 0, 0]}
          maxBarSize={26}
        />
      </BarChart>
    </ChartFrame>
  )
}
