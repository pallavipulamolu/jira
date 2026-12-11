import { Link2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Segmented } from '@/components/common/segmented'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { TaskDrawer } from '@/components/tasks/task-drawer'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { Gantt } from '@/components/timeline/gantt'
import { useMilestones } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { useTaskDrawer } from '@/hooks/use-task-drawer'

const ZOOM = { day: 30, week: 16, month: 8 } as const
type Zoom = keyof typeof ZOOM

export default function TimelinePage() {
  const { project, tasks, sprints, members } = useProjectContext()
  const milestones = useMilestones(project.id).data ?? []
  const drawer = useTaskDrawer(tasks)
  const [zoom, setZoom] = useState<Zoom>('week')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const visible = useMemo(() => applyTaskFilters(tasks, filters), [tasks, filters])
  const deps = visible.reduce((s, t) => s + t.dependsOn.length, 0)

  return (
    <div className="space-y-2.5">
      <Toolbar>
        <Segmented<Zoom>
          label="Zoom"
          value={zoom}
          onChange={setZoom}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
        <TaskFilters value={filters} onChange={setFilters} members={members} hideStatus />
        <ToolbarSpacer />
        <span className="flex items-center gap-3 text-2xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="h-px w-4 bg-status-critical" />
            Blocked by unfinished task
          </span>
          <span className="flex items-center gap-1">
            <span className="h-px w-4 border-t border-dashed border-muted-foreground" />
            Dependency met
          </span>
          <span className="flex items-center gap-1">
            <Link2 className="size-3" />
            {deps} links
          </span>
        </span>
      </Toolbar>
      <Panel flush>
        <Gantt
          tasks={visible}
          sprints={sprints}
          milestones={milestones}
          members={members}
          dayWidth={ZOOM[zoom]}
          onOpen={drawer.open}
        />
      </Panel>
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
    </div>
  )
}
