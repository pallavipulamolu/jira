import { GitBranch, GitCommit, GitMerge, GitPullRequest } from 'lucide-react'
import { Panel } from '@/components/common/panel'
import { StatStrip, StatTile } from '@/components/common/stat-tile'
import {
  ActivityTimeline,
  BranchActivity,
  CommitList,
  PullRequestList,
} from '@/components/github/activity-tables'
import { MockDataBanner } from '@/components/github/mock-banner'
import { RepoConnect } from '@/components/github/repo-connect'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCommits, usePullRequests } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'

export default function ProjectGithubTab() {
  const { project, allMembers } = useProjectContext()
  const commits = useCommits(project.id).data ?? []
  const prs = usePullRequests(project.id).data ?? []
  const connected = !!project.githubRepo
  const branches = new Set([...commits.map((c) => c.branch), ...prs.map((p) => p.branch)]).size

  return (
    <div className="space-y-3">
      <RepoConnect project={project} />
      <MockDataBanner />
      {connected && (
        <>
          <StatStrip cols="xl:grid-cols-4">
            <StatTile
              icon={GitCommit}
              label="Commits"
              value={commits.length}
              tone="primary"
              hint={`${commits.filter((c) => c.taskKey).length} linked to tasks`}
            />
            <StatTile
              icon={GitPullRequest}
              label="Open PRs"
              value={prs.filter((p) => p.status === 'open').length}
              tone="success"
            />
            <StatTile
              icon={GitMerge}
              label="Merged PRs"
              value={prs.filter((p) => p.status === 'merged').length}
              tone="info"
            />
            <StatTile icon={GitBranch} label="Branches" value={branches} tone="neutral" />
          </StatStrip>
          <div className="grid gap-3 xl:grid-cols-12">
            <Panel className="xl:col-span-9" flush>
              <Tabs defaultValue="commits">
                <div className="px-3 pt-2.5">
                  <TabsList>
                    <TabsTrigger value="commits">Commits ({commits.length})</TabsTrigger>
                    <TabsTrigger value="prs">Pull requests ({prs.length})</TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="commits" className="mt-2 border-t">
                  <CommitList commits={commits} members={allMembers} />
                </TabsContent>
                <TabsContent value="prs" className="mt-2 border-t">
                  <PullRequestList prs={prs} members={allMembers} />
                </TabsContent>
              </Tabs>
            </Panel>
            <div className="space-y-3 xl:col-span-3">
              <Panel title="Branch activity" flush>
                <BranchActivity commits={commits} prs={prs} />
              </Panel>
              <Panel title="Activity timeline" flush>
                <ActivityTimeline commits={commits} prs={prs} members={allMembers} />
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
