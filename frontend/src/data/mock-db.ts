import { DB_VERSION, STORAGE_KEY } from '@/constants'
import type { Database } from '@/types'
import { ensureBoard } from '@/utils/board'
import { createSeedDatabase } from './seed'

let cache: Database | null = null

function load(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Database
      if (parsed.version === DB_VERSION) return ensureBoard(parsed)
    }
  } catch {
    // Corrupt or unavailable storage: fall back to seed data.
  }
  return createSeedDatabase()
}

export function getDb(): Database {
  cache ??= load()
  return cache
}

export function commitDb(next: Database): void {
  cache = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Persistence is best-effort for the demo.
  }
}

export function updateDb(mutator: (db: Database) => void): void {
  const draft = structuredClone(getDb())
  mutator(draft)
  commitDb(draft)
}

export function resetDb(): void {
  commitDb(createSeedDatabase())
}

let idCounter = Date.now()
export function nextId(prefix: string): string {
  idCounter += 1
  return `${prefix}${idCounter}`
}

/** Simulates network latency so loading states are exercised. */
export function delay<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms))
}
