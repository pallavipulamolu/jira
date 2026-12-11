import { GitBranch, Webhook } from 'lucide-react'
import { Panel } from '@/components/common/panel'
import { ProjectMark } from '@/components/common/project-mark'
import { ErrorState, PageLoading } from '@/components/common/states'
import { MockDataBanner } from '@/components/github/mock-banner'
import { RepoConnect } from '@/components/github/repo-connect'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { env } from '@/constants'
import { useProjects } from '@/hooks/use-data'

export default function IntegrationsPage() {
  const projects = useProjects()
  if (projects.isLoading) return <PageLoading rows={1} />
  if (projects.isError) return <ErrorState onRetry={() => void projects.refetch()} />
  return (
    <div className="space-y-3">
      <MockDataBanner />
      <div className="grid gap-3 md:grid-cols-2">
        <Panel title="GitHub OAuth" actions={<Badge>Not available yet</Badge>}>
          <p className="mb-2 text-sm text-muted-foreground">
            Account-level sign-in with GitHub arrives with the backend. Until then, repository
            connections are simulated per project.
          </p>
          <div className="flex items-center gap-3">
            <Button disabled>
              <GitBranch />
              Sign in with GitHub
            </Button>
            <span className="text-xs text-muted-foreground">
              Client ID configured: {env.githubClientId ? 'yes' : 'no'}
            </span>
          </div>
        </Panel>
        <Panel
          title="Webhooks"
          actions={
            <Badge className="bg-primary/10 text-primary">
              <Webhook className="size-3" />
              Planned
            </Badge>
          }
        >
          <p className="text-sm text-muted-foreground">
            Push and pull_request webhooks will keep activity current. The commit and PR views are
            already shaped for those events.
          </p>
        </Panel>
      </div>
      <Panel title="Project repositories" flush bodyClassName="divide-y">
        {(projects.data ?? [])
          .filter((p) => !p.archived)
          .map((p) => (
            <div key={p.id} className="space-y-1.5 p-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <ProjectMark project={p} />
                {p.name}
              </p>
              <RepoConnect project={p} />
            </div>
          ))}
      </Panel>
    </div>
  )
}
