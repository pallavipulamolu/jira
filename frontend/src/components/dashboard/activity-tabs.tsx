import { GitCommit } from 'lucide-react'
import { ActivityList } from '@/components/common/activity-list'
import { EmptyState } from '@/components/common/states'
import { MemberAvatar } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ActivityEntry, Commit, Member } from '@/types'
import { formatDateTime } from '@/utils/format'

export function ActivityTabs({
  activity,
  commits,
  members,
}: {
  activity: ActivityEntry[]
  commits: Commit[]
  members: Member[]
}) {
  const recent = [...commits].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  return (
    <Tabs defaultValue="activity">
      <div className="px-3 pt-2.5">
        <TabsList>
          <TabsTrigger value="activity">Project activity</TabsTrigger>
          <TabsTrigger value="tasks">Task updates</TabsTrigger>
          <TabsTrigger value="commits">
            Commits <span className="rounded bg-amber-100 px-1 text-2xs text-amber-800">demo</span>
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="activity" className="mt-0 p-3">
        <ActivityList entries={activity} members={members} limit={6} />
      </TabsContent>
      <TabsContent value="tasks" className="mt-0 p-3">
        <ActivityList entries={activity.filter((a) => a.taskId)} members={members} limit={6} />
      </TabsContent>
      <TabsContent value="commits" className="mt-0 p-3">
        {recent.length === 0 ? (
          <EmptyState title="No commits" />
        ) : (
          <ul className="space-y-2">
            {recent.map((c) => (
              <li key={c.sha} className="flex items-start gap-2 text-sm">
                <MemberAvatar member={members.find((m) => m.id === c.authorId)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate">
                    <GitCommit
                      className="mr-1 inline size-3 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {c.message}
                  </p>
                  <p className="text-2xs text-muted-foreground">
                    <code>{c.sha}</code> · {c.branch} · {formatDateTime(c.date)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  )
}
