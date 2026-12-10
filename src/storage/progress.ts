import { openDB } from 'idb'
import { z } from 'zod'
import { catalog } from '../content/catalog'

const eligible = catalog.filter(item => ['academy', 'playground', 'missions'].includes(item.section)).map(item => item.id)
const removedLesson = 'A01'
export const progressSchema = z.object({
  schemaVersion: z.literal(1),
  bookmarks: z.array(z.string().refine(id => id === removedLesson || catalog.some(item => item.id === id))).max(catalog.length + 1).default([]),
  completed: z.array(z.string().refine(id => id === removedLesson || eligible.includes(id))).max(eligible.length + 1),
}).strict().transform(value => ({ ...value, completed: [...new Set(value.completed.filter(id => id !== removedLesson))], bookmarks: [...new Set(value.bookmarks.filter(id => id !== removedLesson))] }))
export type Progress = z.infer<typeof progressSchema>
export const emptyProgress: Progress = { schemaVersion: 1, completed: [], bookmarks: [] }
export function complete(progress: Progress, id: string) {
  return progress.completed.includes(id) ? progress : progressSchema.parse({ ...progress, completed: [...progress.completed, id] })
}
export const xp = (progress: Progress) => progress.completed.reduce((total,id)=>total+(catalog.find(item=>item.id===id)?.points??0),0)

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
