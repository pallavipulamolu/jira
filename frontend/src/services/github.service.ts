import { delay, getDb } from '@/data/mock-db'
import type { Commit, GithubRepo, PullRequest } from '@/types'

/**
 * MOCK implementation. Everything returned here is demo data and must be labelled as such in the UI.
 *
 * Future work (not implemented): GitHub OAuth (authorization code + PKCE via the backend),
 * a webhook endpoint on the backend for push / pull_request events, and replacing
 * these functions with generated Orval hooks. The signatures are kept stable for that swap.
 */
export const GITHUB_DATA_IS_MOCK = true

const REPOS: GithubRepo[] = [
  {
    fullName: 'devsuite-demo/zira-mobile',
    description: 'Mobile client',
    defaultBranch: 'main',
    language: 'TypeScript',
    isPrivate: true,
  },
  {
    fullName: 'devsuite-demo/customer-portal',
    description: 'Customer web portal',
    defaultBranch: 'main',
    language: 'TypeScript',
    isPrivate: true,
  },
  {
    fullName: 'devsuite-demo/data-platform',
    description: 'Event pipeline',
    defaultBranch: 'develop',
    language: 'Python',
    isPrivate: true,
  },
  {
    fullName: 'devsuite-demo/design-system',
    description: 'Shared UI kit',
    defaultBranch: 'main',
    language: 'TypeScript',
    isPrivate: false,
  },
]

export const githubService = {
  listRepos: () => delay(REPOS, 250),
  commits: (projectId: string): Promise<Commit[]> =>
    delay(getDb().commits.filter((commit) => commit.projectId === projectId)),
  pullRequests: (projectId: string): Promise<PullRequest[]> =>
    delay(getDb().pullRequests.filter((pr) => pr.projectId === projectId)),
  allCommits: () => delay(getDb().commits),
  allPullRequests: () => delay(getDb().pullRequests),
}
