import { delay, getDb, resetDb, updateDb, nextId } from '@/data/mock-db'
import type { ActivityEntry, Member, MemberRole, NotificationPrefs, UserProfile } from '@/types'

export const workspaceService = {
  members: () => delay(getDb().members),
  addMember: (input: { name: string; email: string; role: MemberRole }) => {
    updateDb((db) => {
      db.members.push({ ...input, id: nextId('u'), githubHandle: input.email.split('@')[0] })
    })
    return delay(getDb().members as Member[])
  },
  milestones: (projectId?: string) =>
    delay(getDb().milestones.filter((m) => (projectId ? m.projectId === projectId : true))),
  activity: (projectId?: string): Promise<ActivityEntry[]> =>
    delay(getDb().activity.filter((entry) => (projectId ? entry.projectId === projectId : true))),
  notifications: () => delay(getDb().notifications),
  markNotificationsRead: () => {
    updateDb((db) =>
      db.notifications.forEach((item) => {
        item.read = true
      }),
    )
    return delay(true)
  },
  profile: () => delay(getDb().profile),
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'email' | 'timezone'>>) => {
    updateDb((db) => Object.assign(db.profile, patch))
    return delay(true)
  },
  updateNotificationPrefs: (prefs: NotificationPrefs) => {
    updateDb((db) => {
      db.profile.notifications = prefs
    })
    return delay(true)
  },
  resetDemoData: () => {
    resetDb()
    return delay(true)
  },
}
