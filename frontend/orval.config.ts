import { defineConfig } from 'orval'

// Generates a typed client + TanStack Query hooks into src/generated/api.
// Run `yarn api:generate` once a real backend OpenAPI spec replaces openapi.json.
export default defineConfig({
  devsuite: {
    input: './openapi.json',
    output: {
      mode: 'tags-split',
      target: './src/generated/api',
      schemas: './src/generated/api/model',
      client: 'react-query',
      override: { mutator: { path: './src/shared/api-client/orval-mutator.ts', name: 'orvalMutator' } },
    },
  },
})
