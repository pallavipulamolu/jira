import type { ReactNode } from 'react'
import { EmptyState, ErrorState, PageLoading } from '@/components/common/states'
import { ProjectMark } from '@/components/common/project-mark'
import { Select } from '@/components/ui/select'
import { Toolbar } from '@/components/common/toolbar'
import { useProjectData, type ProjectData } from '@/hooks/use-project-data'
import { useSelectedProject } from '@/hooks/use-selected-project'

type LoadedProject = Omit<ProjectData, 'project'> & { project: NonNullable<ProjectData['project']> }

function Content({
  projectId,
  children,
}: {
  projectId: string
  children: (data: LoadedProject) => ReactNode
}) {
  const data = useProjectData(projectId)
  if (data.isLoading) return <PageLoading rows={1} />
  if (data.isError || !data.project) return <ErrorState onRetry={data.refetch} />
  return <>{children({ ...data, project: data.project })}</>
}

/** Global pages (Boards, Sprints, Reports) share this: a compact project picker, then that project's view. */
export function ProjectScopedPage({
  children,
  fill,
}: {
  children: (data: LoadedProject) => ReactNode
  /** Fill the viewport instead of flowing as a scrolling page (used by the board). */
  fill?: boolean
}) {
  const { projects, selected, select } = useSelectedProject()
  if (projects.length === 0)
    return (
      <EmptyState
        title="No projects yet"
        description="Create a project first from the Projects page."
      />
    )
  return (
    <div className={fill ? 'flex h-full min-h-0 flex-col gap-2.5' : 'space-y-2.5'}>
      <Toolbar className="shrink-0">
        {selected && <ProjectMark project={selected} />}
        <Select
          size="sm"
          aria-label="Project"
          className="w-52"
          value={selected?.id ?? ''}
          onValueChange={select}
          options={projects.map((p) => ({ value: p.id, label: p.name }))}
        />
      </Toolbar>
      {selected && (
        <div className={fill ? 'flex min-h-0 flex-1 flex-col' : undefined}>
          <Content key={selected.id} projectId={selected.id}>
            {children}
          </Content>
        </div>
      )}
    </div>
  )
}
