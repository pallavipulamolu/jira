export type ID = string

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed'
export type SprintStatus = 'planned' | 'active' | 'completed'
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type PullRequestStatus = 'open' | 'merged' | 'closed'
export type MemberRole = 'Project Manager' | 'Tech Lead' | 'Developer' | 'QA Engineer' | 'Designer'

export interface Member {
  id: ID
  name: string
  email: string
  role: MemberRole
  githubHandle: string
}

export interface Project {
  id: ID
  key: string
  name: string
  description: string
  status: ProjectStatus
  managerId: ID
  memberIds: ID[]
  startDate: string
  endDate: string
  archived: boolean
  githubRepo: string | null
}

export interface Sprint {
  id: ID
  projectId: ID
  name: string
  goal: string
  startDate: string
  endDate: string
  status: SprintStatus
  /** Snapshots written when a sprint is completed, so history survives carry-over. */
  plannedPoints: number | null
  completedPoints: number | null
  carriedOverCount: number | null
  completedAt: string | null
}

export interface TaskComment {
  id: ID
  authorId: ID
  body: string
  createdAt: string
}

export interface Task {
  id: ID
  key: string
  projectId: ID
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: ID | null
  reporterId: ID
  storyPoints: number
  startDate: string | null
  dueDate: string | null
  sprintId: ID | null
  labels: string[]
  comments: TaskComment[]
  /** Sprint ids this task was carried over from. */
  carriedOverFrom: ID[]
  /** Ids of tasks that must finish before this one can start. */
  dependsOn: ID[]
  /** Kanban column the task sits in. `status` always mirrors that column's category. */
  columnId: ID
  /** Sort order inside its column (ascending). */
  position: number
  completedAt: string | null
  createdAt: string
}

export interface ActivityEntry {
  id: ID
  projectId: ID
  taskId: ID | null
  actorId: ID
  message: string
  createdAt: string
}

export interface Commit {
  sha: string
  projectId: ID
  message: string
  authorId: ID
  date: string
  taskKey: string | null
  branch: string
}

export interface PullRequest {
  id: ID
  number: number
  projectId: ID
  title: string
  authorId: ID
  status: PullRequestStatus
  taskKey: string | null
  branch: string
  createdAt: string
  mergedAt: string | null
}

export interface GithubRepo {
  fullName: string
  description: string
  defaultBranch: string
  language: string
  isPrivate: boolean
}

export interface NotificationPrefs {
  taskAssigned: boolean
  taskCommented: boolean
  sprintDeadline: boolean
  weeklyDigest: boolean
  githubActivity: boolean
}

export interface UserProfile {
  memberId: ID
  displayName: string
  email: string
  timezone: string
  notifications: NotificationPrefs
}

export interface Notification {
  id: ID
  message: string
  createdAt: string
  read: boolean
}

export interface BoardColumn {
  id: ID
  projectId: ID
  name: string
  /** Which workflow status tasks in this column count as, for progress, burndown and reports. */
  category: TaskStatus
  order: number
}

export interface Milestone {
  id: ID
  projectId: ID
  name: string
  date: string
}

export interface Database {
  version: number
  members: Member[]
  projects: Project[]
  sprints: Sprint[]
  milestones: Milestone[]
  boardColumns: BoardColumn[]
  tasks: Task[]
  activity: ActivityEntry[]
  commits: Commit[]
  pullRequests: PullRequest[]
  notifications: Notification[]
  profile: UserProfile
}
