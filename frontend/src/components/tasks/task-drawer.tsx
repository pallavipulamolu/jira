import { zodResolver } from '@hookform/resolvers/zod'
import { GitCommit, GitPullRequest, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { MemberAvatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogTitle, SheetContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/input'
import { CURRENT_USER_ID } from '@/constants'
import {
  useActivity,
  useAddComment,
  useCommits,
  useDeleteTask,
  usePullRequests,
  useBoardColumns,
  useUpdateTask,
} from '@/hooks/use-data'
import type { Member, Sprint, Task } from '@/types'
import { formatDateTime } from '@/utils/format'
import { TaskForm } from './task-form'

const commentSchema = z.object({
  body: z.string().trim().min(1, 'Write a comment first').max(1000),
})
type CommentValues = z.infer<typeof commentSchema>

function Comments({ task, members }: { task: Task; members: Member[] }) {
  const add = useAddComment()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentValues>({ resolver: zodResolver(commentSchema) })
  return (
    <section aria-labelledby="comments-h" className="space-y-3">
      <h3 id="comments-h" className="text-sm font-semibold">
        Comments ({task.comments.length})
      </h3>
      {task.comments.length === 0 && (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      )}
      {task.comments.map((comment) => {
        const author = members.find((m) => m.id === comment.authorId)
        return (
          <div key={comment.id} className="flex gap-3">
            <MemberAvatar member={author} />
            <div className="min-w-0 rounded-lg bg-muted/60 px-3 py-2">
              <p className="text-xs">
                <span className="font-medium">{author?.name ?? 'Unknown'}</span>{' '}
                <span className="text-muted-foreground">{formatDateTime(comment.createdAt)}</span>
              </p>
              <p className="whitespace-pre-wrap text-sm">{comment.body}</p>
            </div>
          </div>
        )
      })}
      <form
        onSubmit={handleSubmit((values) =>
          add.mutate({ id: task.id, body: values.body }, { onSuccess: () => reset() }),
        )}
        className="space-y-2"
      >
        <Textarea
          aria-label="Add a comment"
          placeholder="Add a comment…"
          rows={2}
          aria-invalid={!!errors.body}
          {...register('body')}
        />
        {errors.body && (
          <p role="alert" className="text-xs text-destructive">
            {errors.body.message}
          </p>
        )}
        <Button type="submit" size="sm" disabled={add.isPending}>
          Comment
        </Button>
      </form>
    </section>
  )
}

function GithubLinks({ task, members }: { task: Task; members: Member[] }) {
  const commits = (useCommits(task.projectId).data ?? []).filter((c) => c.taskKey === task.key)
  const prs = (usePullRequests(task.projectId).data ?? []).filter((p) => p.taskKey === task.key)
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Unknown'
  return (
    <section aria-labelledby="gh-h" className="space-y-2">
      <h3 id="gh-h" className="text-sm font-semibold">
        Linked GitHub activity <Badge className="ml-1 bg-amber-50 text-amber-700">demo data</Badge>
      </h3>
      {commits.length + prs.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No commits or pull requests reference {task.key}.
        </p>
      )}
      {commits.map((c) => (
        <p key={c.sha} className="flex items-center gap-2 text-sm">
          <GitCommit className="size-4 text-muted-foreground" />
          <code className="text-xs">{c.sha}</code>
          <span className="truncate">{c.message}</span>
          <span className="ml-auto shrink-0 text-xs text-muted-foreground">{name(c.authorId)}</span>
        </p>
      ))}
      {prs.map((p) => (
        <p key={p.id} className="flex items-center gap-2 text-sm">
          <GitPullRequest className="size-4 text-muted-foreground" />#{p.number}
          <span className="truncate">{p.title}</span>
          <Badge className="ml-auto shrink-0">{p.status}</Badge>
        </p>
      ))}
    </section>
  )
}

function ActivityLog({ task, members }: { task: Task; members: Member[] }) {
  const entries = (useActivity(task.projectId).data ?? []).filter((e) => e.taskId === task.id)
  return (
    <section aria-labelledby="act-h" className="space-y-2">
      <h3 id="act-h" className="text-sm font-semibold">
        Activity
      </h3>
      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground">No activity recorded.</p>
      )}
      <ul className="space-y-1.5">
        {entries.map((e) => (
          <li key={e.id} className="text-sm">
            <span className="font-medium">
              {members.find((m) => m.id === e.actorId)?.name ?? 'Someone'}
            </span>{' '}
            {e.message}{' '}
            <span className="text-xs text-muted-foreground">· {formatDateTime(e.createdAt)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface TaskDrawerProps {
  task: Task | null
  onClose: () => void
  members: Member[]
  sprints: Sprint[]
}

export function TaskDrawer({ task, onClose, members, sprints }: TaskDrawerProps) {
  const update = useUpdateTask()
  const remove = useDeleteTask()
  const columns = useBoardColumns(task?.projectId ?? '').data ?? []
  const [confirming, setConfirming] = useState(false)
  const sprintName = sprints.find((s) => s.id === task?.sprintId)?.name

  return (
    <Dialog
      open={!!task}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      {task && (
        <SheetContent>
          <DialogTitle className="pr-8 text-lg font-semibold">
            <span className="mr-2 font-mono text-sm text-muted-foreground">{task.key}</span>
            {task.title}
          </DialogTitle>
          <DialogDescription className="mb-3 text-sm text-muted-foreground">
            Reported by {members.find((m) => m.id === task.reporterId)?.name ?? 'Unknown'}
            {sprintName ? ` · ${sprintName}` : ' · Backlog'}
            {task.carriedOverFrom.length > 0 && ` · carried over ${task.carriedOverFrom.length}×`}
          </DialogDescription>
          <div className="space-y-4">
            <TaskForm
              key={`${task.id}-${task.columnId}-${task.sprintId}`}
              task={task}
              columns={columns}
              members={members}
              sprints={sprints}
              reporterId={CURRENT_USER_ID}
              submitLabel="Save changes"
              isSubmitting={update.isPending}
              onSubmit={(input) => update.mutate({ id: task.id, patch: input })}
            />
            <Comments task={task} members={members} />
            <GithubLinks task={task} members={members} />
            <ActivityLog task={task} members={members} />
            <Button
              variant="outline"
              className="text-destructive"
              onClick={() => setConfirming(true)}
            >
              <Trash2 />
              Delete task
            </Button>
          </div>
          <ConfirmDialog
            open={confirming}
            onOpenChange={setConfirming}
            destructive
            confirmLabel="Delete"
            title={`Delete ${task.key}?`}
            description="This permanently removes the task and its comments."
            onConfirm={() => remove.mutate(task.id, { onSuccess: onClose })}
          />
        </SheetContent>
      )}
    </Dialog>
  )
}
