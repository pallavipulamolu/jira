import { useMemo } from 'react'
import { useMembers, useProject, useProjects, useSprints, useTasks } from '@/hooks/use-data'

/** Aggregates everything a project workspace page needs. */
export function useProjectData(projectId: string) {
  const project = useProject(projectId)
  const tasks = useTasks(projectId)
  const sprints = useSprints(projectId)
  const allMembers = useMembers()
  const projects = useProjects()

  const members = useMemo(
    () => (allMembers.data ?? []).filter((member) => project.data?.memberIds.includes(member.id)),
    [allMembers.data, project.data],
  )
  const activeSprint = sprints.data?.find((sprint) => sprint.status === 'active') ?? null

  return {
    project: project.data,
    projects: projects.data ?? [],
    tasks: tasks.data ?? [],
    sprints: sprints.data ?? [],
    members,
    allMembers: allMembers.data ?? [],
    activeSprint,
    isLoading: project.isLoading || tasks.isLoading || sprints.isLoading || allMembers.isLoading,
    isError: project.isError || tasks.isError || sprints.isError || allMembers.isError,
    refetch: () => {
      void project.refetch()
      void tasks.refetch()
      void sprints.refetch()
    },
  }
}

export type ProjectData = ReturnType<typeof useProjectData>
