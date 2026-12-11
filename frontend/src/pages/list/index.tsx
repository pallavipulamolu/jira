import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { TaskCreateDialog } from '@/components/tasks/task-create-dialog'
import { TaskDrawer } from '@/components/tasks/task-drawer'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { TaskTable } from '@/components/tasks/task-table'
import { Button } from '@/components/ui/button'
import { useProjectContext } from '@/hooks/use-project-context'
import { useTaskDrawer } from '@/hooks/use-task-drawer'

export default function ListPage() {
  const { project, tasks, sprints, members } = useProjectContext()
  const drawer = useTaskDrawer(tasks)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [creating, setCreating] = useState(false)
  const visible = useMemo(() => applyTaskFilters(tasks, filters), [tasks, filters])
  return (
    <div className="space-y-2.5">
      <Toolbar>
        <TaskFilters value={filters} onChange={setFilters} members={members} />
        <ToolbarSpacer />
        <span className="tabular text-xs text-muted-foreground">
          {visible.length} of {tasks.length} tasks
        </span>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Create task
        </Button>
      </Toolbar>
      <Panel flush>
        <TaskTable tasks={visible} members={members} sprints={sprints} onOpen={drawer.open} />
      </Panel>
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
      <TaskCreateDialog
        open={creating}
        onOpenChange={setCreating}
        projectId={project.id}
        members={members}
        sprints={sprints}
      />
    </div>
  )
}
