import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CURRENT_USER_ID } from '@/constants'
import { projectsService, type ProjectInput } from '@/services/projects.service'
import { tasksService, type TaskInput } from '@/services/tasks.service'
import {
  sprintsService,
  type CompleteSprintInput,
  type SprintInput,
} from '@/services/sprints.service'
import { githubService } from '@/services/github.service'
import { workspaceService } from '@/services/workspace.service'
import { columnsService } from '@/services/columns.service'
import { moveTaskInList } from '@/utils/board'
import { toast } from '@/shared/toast'
import type { BoardColumn, ID, MemberRole, NotificationPrefs, Task, TaskStatus } from '@/types'

export const keys = {
  projects: ['projects'] as const,
  project: (id: string) => ['projects', id] as const,
  tasks: (projectId?: string) => ['tasks', projectId ?? 'all'] as const,
  sprints: (projectId?: string) => ['sprints', projectId ?? 'all'] as const,
  members: ['members'] as const,
  columns: (projectId: string) => ['columns', projectId] as const,
  milestones: (projectId?: string) => ['milestones', projectId ?? 'all'] as const,
  activity: (projectId?: string) => ['activity', projectId ?? 'all'] as const,
  commits: (projectId?: string) => ['commits', projectId ?? 'all'] as const,
  prs: (projectId?: string) => ['prs', projectId ?? 'all'] as const,
  repos: ['repos'] as const,
  notifications: ['notifications'] as const,
  profile: ['profile'] as const,
}

export const useProjects = () =>
  useQuery({ queryKey: keys.projects, queryFn: projectsService.list })
export const useProject = (id: string) =>
  useQuery({ queryKey: keys.project(id), queryFn: () => projectsService.get(id), retry: false })
export const useTasks = (projectId?: string) =>
  useQuery({ queryKey: keys.tasks(projectId), queryFn: () => tasksService.list(projectId) })
export const useSprints = (projectId?: string) =>
  useQuery({ queryKey: keys.sprints(projectId), queryFn: () => sprintsService.list(projectId) })
export const useMembers = () =>
  useQuery({ queryKey: keys.members, queryFn: workspaceService.members })
export const useMilestones = (projectId?: string) =>
  useQuery({
    queryKey: keys.milestones(projectId),
    queryFn: () => workspaceService.milestones(projectId),
  })
export const useActivity = (projectId?: string) =>
  useQuery({
    queryKey: keys.activity(projectId),
    queryFn: () => workspaceService.activity(projectId),
  })
export const useCommits = (projectId?: string) =>
  useQuery({
    queryKey: keys.commits(projectId),
    queryFn: () => (projectId ? githubService.commits(projectId) : githubService.allCommits()),
  })
export const usePullRequests = (projectId?: string) =>
  useQuery({
    queryKey: keys.prs(projectId),
    queryFn: () =>
      projectId ? githubService.pullRequests(projectId) : githubService.allPullRequests(),
  })
export const useRepos = () => useQuery({ queryKey: keys.repos, queryFn: githubService.listRepos })
export const useNotifications = () =>
  useQuery({ queryKey: keys.notifications, queryFn: workspaceService.notifications })
export const useProfile = () =>
  useQuery({ queryKey: keys.profile, queryFn: workspaceService.profile })

/** Wraps a mutation so every demo-data write refreshes all queries and reports the outcome. */
function useAction<TVars, TResult>(
  fn: (vars: TVars) => Promise<TResult>,
  messages: { success?: string; error?: string } = {},
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void client.invalidateQueries()
      if (messages.success) toast.success(messages.success)
    },
    onError: (error: Error) => toast.error(messages.error ?? 'Something went wrong', error.message),
  })
}

export const useCreateProject = () =>
  useAction((input: ProjectInput) => projectsService.create(input), { success: 'Project created' })
export const useUpdateProject = () =>
  useAction(
    (v: { id: string; patch: Partial<ProjectInput> }) => projectsService.update(v.id, v.patch),
    { success: 'Project updated' },
  )
export const useArchiveProject = () =>
  useAction(
    (v: { id: string; archived: boolean }) => projectsService.setArchived(v.id, v.archived),
    { success: 'Project updated' },
  )
export const useAddProjectMember = () =>
  useAction((v: { id: string; memberId: string }) => projectsService.addMember(v.id, v.memberId), {
    success: 'Member added',
  })
export const useRemoveProjectMember = () =>
  useAction(
    (v: { id: string; memberId: string }) => projectsService.removeMember(v.id, v.memberId),
    { success: 'Member removed' },
  )
export const useInviteMember = () =>
  useAction(
    (v: { name: string; email: string; role: MemberRole }) => workspaceService.addMember(v),
    { success: 'Member created' },
  )

export const useCreateTask = (projectId: string) =>
  useAction((input: TaskInput) => tasksService.create(projectId, input), {
    success: 'Task created',
  })
export const useUpdateTask = (silent = false) =>
  useAction(
    (v: { id: string; patch: Partial<TaskInput> }) =>
      tasksService.update(v.id, v.patch, CURRENT_USER_ID),
    silent ? {} : { success: 'Task updated' },
  )
export const useDeleteTask = () =>
  useAction((id: string) => tasksService.remove(id), { success: 'Task deleted' })
export const useAddComment = () =>
  useAction((v: { id: string; body: string }) =>
    tasksService.addComment(v.id, CURRENT_USER_ID, v.body),
  )

export const useCreateSprint = (projectId: string) =>
  useAction((input: SprintInput) => sprintsService.create(projectId, input), {
    success: 'Sprint created',
  })
export const useStartSprint = () =>
  useAction((id: string) => sprintsService.start(id), { success: 'Sprint started' })
export const useCompleteSprint = () =>
  useAction((input: CompleteSprintInput) => sprintsService.complete(input), {
    success: 'Sprint completed',
  })
export const useAssignTasksToSprint = () =>
  useAction(
    (v: { taskIds: string[]; sprintId: string | null }) =>
      sprintsService.assignTasks(v.taskIds, v.sprintId),
    { success: 'Sprint updated' },
  )
export const useCarryOverTasks = () =>
  useAction(
    (v: { taskIds: string[]; fromSprintId: string; toSprintId: string }) =>
      sprintsService.carryOver({ ...v, actorId: CURRENT_USER_ID }),
    { success: 'Tasks carried over' },
  )
export const useAssignTaskToSprint = () =>
  useAction(
    (v: { taskId: string; sprintId: string | null }) =>
      sprintsService.assignTask(v.taskId, v.sprintId),
    { success: 'Task moved' },
  )

export const useSetRepo = () =>
  useAction((v: { id: string; repo: string | null }) => projectsService.setRepo(v.id, v.repo), {
    success: 'GitHub settings saved',
  })
export const useUpdateProfile = () =>
  useAction(
    (v: { displayName: string; email: string; timezone: string }) =>
      workspaceService.updateProfile(v),
    { success: 'Profile saved' },
  )
export const useUpdateNotificationPrefs = () =>
  useAction((prefs: NotificationPrefs) => workspaceService.updateNotificationPrefs(prefs), {
    success: 'Preferences saved',
  })
export const useMarkNotificationsRead = () =>
  useAction(() => workspaceService.markNotificationsRead())
export const useResetDemoData = () =>
  useAction(() => workspaceService.resetDemoData(), { success: 'Demo data reset' })

export const useBoardColumns = (projectId: string) =>
  useQuery({
    queryKey: keys.columns(projectId),
    queryFn: () => columnsService.list(projectId),
    enabled: !!projectId,
  })

export const useCreateColumn = (projectId: string) =>
  useAction((v: { name: string; category: TaskStatus }) => columnsService.create(projectId, v), {
    success: 'Column added',
  })
export const useRenameColumn = () =>
  useAction((v: { id: ID; name: string }) => columnsService.rename(v.id, v.name), {
    success: 'Column renamed',
  })
export const useDeleteColumn = () =>
  useAction(
    (v: { id: ID; moveToId: ID | null }) =>
      columnsService.remove(v.id, v.moveToId, CURRENT_USER_ID),
    { success: 'Column deleted' },
  )

/** Drag and drop move/reorder. Updates the cache immediately so the card never snaps back, rolls back on error. */
export function useMoveTask(projectId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (v: { taskId: ID; columnId: ID; beforeId: ID | null }) =>
      tasksService.move(v.taskId, v.columnId, v.beforeId, CURRENT_USER_ID),
    onMutate: async (v) => {
      await client.cancelQueries({ queryKey: ['tasks'] })
      const columns = client.getQueryData<BoardColumn[]>(keys.columns(projectId)) ?? []
      const snapshots = client.getQueriesData<Task[]>({ queryKey: ['tasks'] })
      snapshots.forEach(([key, data]) => {
        if (data) client.setQueryData(key, moveTaskInList(data, columns, v))
      })
      return { snapshots }
    },
    onError: (error: Error, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => client.setQueryData(key, data))
      toast.error('Could not move the task', error.message)
    },
    onSettled: () => void client.invalidateQueries(),
  })
}
