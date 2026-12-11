import { GitBranch, GitCommit, GitMerge, GitPullRequest, GitPullRequestClosed } from 'lucide-react'
import { EmptyState } from '@/components/common/states'
import { MemberAvatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Commit, Member, PullRequest, PullRequestStatus } from '@/types'
import { formatDateTime } from '@/utils/format'

const PR_STYLES: Record<PullRequestStatus, { className: string; label: string }> = {
  open: { className: 'bg-status-done/10 text-status-done', label: 'Open' },
  merged: { className: 'bg-status-progress/10 text-status-progress', label: 'Merged' },
  closed: { className: 'bg-status-critical/10 text-status-critical', label: 'Closed' },
}

const TaskLink = ({ taskKey }: { taskKey: string | null }) =>
  taskKey ? (
    <Badge className="bg-accent font-mono text-accent-foreground">{taskKey}</Badge>
  ) : (
    <span className="text-2xs text-muted-foreground">Unlinked</span>
  )

const BranchChip = ({ branch }: { branch: string }) => (
  <span className="inline-flex max-w-full items-center gap-1 rounded bg-muted px-1.5 py-px font-mono text-2xs">
    <GitBranch className="size-3 shrink-0" aria-hidden="true" />
    <span className="truncate">{branch}</span>
  </span>
)

export function CommitList({ commits, members }: { commits: Commit[]; members: Member[] }) {
  if (commits.length === 0)
    return (
      <EmptyState
        title="No commits"
        description="Commits appear here once a repository is connected."
        className="m-3"
      />
    )
  const sorted = [...commits].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[640px]">
        <thead>
          <tr>
            <th className="w-20">Commit</th>
            <th className="min-w-[240px]">Message</th>
            <th className="w-40">Branch</th>
            <th className="w-24">Task</th>
            <th className="w-32">Author</th>
            <th className="w-36">Date</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => {
            const author = members.find((m) => m.id === c.authorId)
            return (
              <tr key={c.sha}>
                <td>
                  <code className="rounded bg-muted px-1 py-px text-2xs">{c.sha}</code>
                </td>
                <td className="max-w-0 min-w-[240px]">
                  <span className="flex items-center gap-1.5">
                    <GitCommit
                      className="size-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="truncate">{c.message}</span>
                  </span>
                </td>
                <td className="max-w-0">
                  <BranchChip branch={c.branch} />
                </td>
                <td>
                  <TaskLink taskKey={c.taskKey} />
                </td>
                <td>
                  <span className="flex items-center gap-1.5">
                    <MemberAvatar member={author} className="size-5" />
                    <span className="truncate text-xs">{author?.name ?? 'Unknown'}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap text-xs text-muted-foreground">
                  {formatDateTime(c.date)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function PullRequestList({ prs, members }: { prs: PullRequest[]; members: Member[] }) {
  if (prs.length === 0) return <EmptyState title="No pull requests" className="m-3" />
  const sorted = [...prs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[640px]">
        <thead>
          <tr>
            <th className="w-14">#</th>
            <th>Title</th>
            <th className="w-36">Branch</th>
            <th className="w-24">Task</th>
            <th className="w-24">Status</th>
            <th className="w-32">Author</th>
            <th className="w-36">Opened</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((p) => {
            const author = members.find((m) => m.id === p.authorId)
            const Icon =
              p.status === 'merged'
                ? GitMerge
                : p.status === 'closed'
                  ? GitPullRequestClosed
                  : GitPullRequest
            return (
              <tr key={p.id}>
                <td className="text-xs text-muted-foreground">#{p.number}</td>
                <td className="max-w-0">
                  <span className="flex items-center gap-1.5">
                    <Icon
                      className={cn(
                        'size-3.5 shrink-0',
                        p.status === 'open'
                          ? 'text-status-done'
                          : p.status === 'merged'
                            ? 'text-status-progress'
                            : 'text-status-critical',
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{p.title}</span>
                  </span>
                </td>
                <td className="max-w-0">
                  <BranchChip branch={p.branch} />
                </td>
                <td>
                  <TaskLink taskKey={p.taskKey} />
                </td>
                <td>
                  <Badge className={PR_STYLES[p.status].className}>
                    {PR_STYLES[p.status].label}
                  </Badge>
                </td>
                <td>
                  <span className="flex items-center gap-1.5">
                    <MemberAvatar member={author} className="size-5" />
                    <span className="truncate text-xs">{author?.name ?? 'Unknown'}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap text-xs text-muted-foreground">
                  {formatDateTime(p.createdAt)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Commits and PRs grouped by branch with last activity. */
export function BranchActivity({ commits, prs }: { commits: Commit[]; prs: PullRequest[] }) {
  const names = [...new Set([...commits.map((c) => c.branch), ...prs.map((p) => p.branch)])]
  const rows = names
    .map((branch) => {
      const c = commits.filter((x) => x.branch === branch)
      const p = prs.filter((x) => x.branch === branch)
      const last = [...c.map((x) => x.date), ...p.map((x) => x.createdAt)].sort().pop() ?? ''
      return { branch, commits: c.length, pr: p[0]?.status, last }
    })
    .sort((a, b) => b.last.localeCompare(a.last))
  if (rows.length === 0) return <EmptyState title="No branches" className="m-3" />
  return (
    <ul className="divide-y">
      {rows.map((r) => (
        <li key={r.branch} className="flex items-center gap-2 px-3 py-1.5 text-sm">
          <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-mono text-xs">{r.branch}</span>
          <span className="tabular text-2xs text-muted-foreground">
            {r.commits} commit{r.commits === 1 ? '' : 's'}
          </span>
          {r.pr && <Badge className={PR_STYLES[r.pr].className}>{PR_STYLES[r.pr].label}</Badge>}
        </li>
      ))}
    </ul>
  )
}

/** Merged feed of commits and pull request events, newest first. */
export function ActivityTimeline({
  commits,
  prs,
  members,
  limit = 8,
}: {
  commits: Commit[]
  prs: PullRequest[]
  members: Member[]
  limit?: number
}) {
  type Event = {
    id: string
    at: string
    icon: typeof GitCommit
    tone: string
    text: string
    actorId: string
  }
  const events: Event[] = [
    ...commits.map((c) => ({
      id: `c-${c.sha}`,
      at: c.date,
      icon: GitCommit,
      tone: 'text-muted-foreground',
      text: c.message,
      actorId: c.authorId,
    })),
    ...prs.map((p) => ({
      id: `p-${p.id}`,
      at: p.mergedAt ?? p.createdAt,
      actorId: p.authorId,
      icon:
        p.status === 'merged'
          ? GitMerge
          : p.status === 'closed'
            ? GitPullRequestClosed
            : GitPullRequest,
      tone:
        p.status === 'merged'
          ? 'text-status-progress'
          : p.status === 'closed'
            ? 'text-status-critical'
            : 'text-status-done',
      text: `${p.status === 'merged' ? 'Merged' : p.status === 'closed' ? 'Closed' : 'Opened'} #${p.number} ${p.title}`,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit)
  if (events.length === 0) return <EmptyState title="No activity" className="m-3" />
  return (
    <ol className="relative space-y-2.5 p-3 before:absolute before:bottom-5 before:left-[22px] before:top-5 before:w-px before:bg-border">
      {events.map((e) => (
        <li key={e.id} className="relative flex items-start gap-2.5">
          <span className="relative flex size-5 shrink-0 items-center justify-center rounded-full bg-card ring-2 ring-card">
            <e.icon className={cn('size-3.5', e.tone)} aria-hidden="true" />
          </span>
          <div className="min-w-0 text-sm leading-snug">
            <p className="truncate">{e.text}</p>
            <p className="text-2xs text-muted-foreground">
              {members.find((m) => m.id === e.actorId)?.name ?? 'Unknown'} · {formatDateTime(e.at)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
