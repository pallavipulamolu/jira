import { GitBranch, Lock, Unlink } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useRepos, useSetRepo } from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import type { Project } from '@/types'

/** Compact repository bar: connection state, repo info and connect/disconnect actions. */
export function RepoConnect({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const repos = useRepos()
  const setRepo = useSetRepo()
  const connected = repos.data?.find((r) => r.fullName === project.githubRepo)

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-lg border bg-card px-3 py-2 shadow-card">
      <span
        className={cn(
          'flex size-7 items-center justify-center rounded-md',
          project.githubRepo ? 'bg-slate-900 text-white' : 'bg-muted text-muted-foreground',
        )}
      >
        <GitBranch className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        {project.githubRepo ? (
          <>
            <p className="flex items-center gap-1.5 truncate text-sm font-medium">
              {project.githubRepo}
              <Badge className="bg-amber-50 text-amber-800">demo connection</Badge>
            </p>
            {connected && (
              <p className="truncate text-2xs text-muted-foreground">
                {connected.description} · default branch <code>{connected.defaultBranch}</code> ·{' '}
                {connected.language}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="text-sm font-medium">No repository connected</p>
            <p className="text-2xs text-muted-foreground">
              Connect one to link commits and pull requests to tasks.
            </p>
          </>
        )}
      </div>
      {project.githubRepo ? (
        <Button
          variant="outline"
          size="sm"
          disabled={setRepo.isPending}
          onClick={() => setRepo.mutate({ id: project.id, repo: null })}
        >
          <Unlink />
          Disconnect
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={() => {
            setPicked(null)
            setOpen(true)
          }}
        >
          <GitBranch />
          Connect GitHub
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select a repository</DialogTitle>
            <DialogDescription>
              This is a simulated connection. Real GitHub OAuth will replace this step.
            </DialogDescription>
          </DialogHeader>
          {repos.isLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <ul className="space-y-1" role="radiogroup" aria-label="Repositories">
              {(repos.data ?? []).map((r) => (
                <li key={r.fullName}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={picked === r.fullName}
                    onClick={() => setPicked(r.fullName)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-accent/50',
                      picked === r.fullName && 'border-primary bg-accent',
                    )}
                  >
                    <span className="flex-1">
                      <span className="block font-medium">{r.fullName}</span>
                      <span className="text-xs text-muted-foreground">
                        {r.description} · {r.language}
                      </span>
                    </span>
                    {r.isPrivate && (
                      <Lock className="size-3.5 text-muted-foreground" aria-label="Private" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!picked || setRepo.isPending}
              onClick={() =>
                picked &&
                setRepo.mutate(
                  { id: project.id, repo: picked },
                  { onSuccess: () => setOpen(false) },
                )
              }
            >
              Connect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
