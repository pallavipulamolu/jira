import { delay, getDb, nextId, updateDb } from '@/data/mock-db'
import type { Project, ProjectStatus } from '@/types'
import { defaultColumnsFor } from '@/utils/board'

export interface ProjectInput {
  name: string
  key: string
  description: string
  status: ProjectStatus
  managerId: string
  memberIds: string[]
  startDate: string
  endDate: string
}

export const projectsService = {
  list: () => delay(getDb().projects),
  get: (id: string) => {
    const project = getDb().projects.find((item) => item.id === id)
    return project ? delay(project) : Promise.reject(new Error('Project not found'))
  },
  create: (input: ProjectInput) => {
    const id = nextId('p')
    updateDb((db) => {
      db.projects.unshift({ ...input, id, archived: false, githubRepo: null })
      db.boardColumns.push(...defaultColumnsFor(id))
    })
    return delay(getDb().projects.find((item) => item.id === id) as Project)
  },
  update: (id: string, patch: Partial<ProjectInput>) => {
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === id)
      if (project) Object.assign(project, patch)
    })
    return delay(getDb().projects.find((item) => item.id === id) as Project)
  },
  setArchived: (id: string, archived: boolean) => {
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === id)
      if (project) project.archived = archived
    })
    return delay(true)
  },
  addMember: (id: string, memberId: string) => {
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === id)
      if (project && !project.memberIds.includes(memberId)) project.memberIds.push(memberId)
    })
    return delay(true)
  },
  removeMember: (id: string, memberId: string) => {
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === id)
      if (!project) return
      project.memberIds = project.memberIds.filter((value) => value !== memberId)
      db.tasks.forEach((task) => {
        if (task.projectId === id && task.assigneeId === memberId) task.assigneeId = null
      })
    })
    return delay(true)
  },
  setRepo: (id: string, repo: string | null) => {
    updateDb((db) => {
      const project = db.projects.find((item) => item.id === id)
      if (project) project.githubRepo = repo
    })
    return delay(true)
  },
}
