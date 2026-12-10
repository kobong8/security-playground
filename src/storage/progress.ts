import { openDB } from 'idb'
import { z } from 'zod'
import { catalog } from '../content/catalog'

const eligible = catalog.filter(item => ['academy', 'playground'].includes(item.section)).map(item => item.id)
const retiredIds = new Set(['A01', ...Array.from({ length: 10 }, (_, index) => `M${String(index + 1).padStart(2, '0')}`)])
export const progressSchema = z.object({
  schemaVersion: z.literal(1),
  bookmarks: z.array(z.string().refine(id => retiredIds.has(id) || catalog.some(item => item.id === id))).max(catalog.length + retiredIds.size).default([]),
  completed: z.array(z.string().refine(id => retiredIds.has(id) || eligible.includes(id))).max(eligible.length + retiredIds.size),
}).strict().transform(value => ({ ...value, completed: [...new Set(value.completed.filter(id => !retiredIds.has(id)))], bookmarks: [...new Set(value.bookmarks.filter(id => !retiredIds.has(id)))] }))
export type Progress = z.infer<typeof progressSchema>
export const emptyProgress: Progress = { schemaVersion: 1, completed: [], bookmarks: [] }
export function complete(progress: Progress, id: string) {
  return progress.completed.includes(id) ? progress : progressSchema.parse({ ...progress, completed: [...progress.completed, id] })
}

let database: ReturnType<typeof openDB> | undefined
function db() {
  return database ??= openDB('security-playground-progress', 1, {
    upgrade(instance) { instance.createObjectStore('progress') },
  })
}
export async function readProgress(): Promise<Progress> {
  const saved = await (await db()).get('progress', 'current')
  return saved === undefined ? emptyProgress : progressSchema.parse(saved)
}
export async function writeProgress(progress: Progress) {
  await (await db()).put('progress', progress, 'current')
}

export function toggleBookmark(progress: Progress, id: string): Progress {
  const bookmarks = progress.bookmarks.includes(id)
    ? progress.bookmarks.filter(bookmark => bookmark !== id)
    : [...progress.bookmarks, id]
  return progressSchema.parse({ ...progress, bookmarks })
}

export function mergeProgress(base: Progress, incoming: Progress): Progress {
  return progressSchema.parse({
    schemaVersion: 1,
    completed: [...new Set([...base.completed, ...incoming.completed])],
    bookmarks: [...new Set([...base.bookmarks, ...incoming.bookmarks])],
  })
}
