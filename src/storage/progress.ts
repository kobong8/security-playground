import { missionPoints } from '../content/defense'
import { openDB } from 'idb'
import { z } from 'zod'
import { catalog } from '../content/catalog'

const eligible = catalog.filter(item => ['academy', 'playground', 'missions'].includes(item.section)).map(item => item.id)
export const progressSchema = z.object({
  schemaVersion: z.literal(1),
  completed: z.array(z.string().refine(id => eligible.includes(id))).max(eligible.length),
}).strict().transform(value => ({ ...value, completed: [...new Set(value.completed)] }))
export type Progress = z.infer<typeof progressSchema>
export const emptyProgress: Progress = { schemaVersion: 1, completed: [] }
export function complete(progress: Progress, id: string) {
  return progress.completed.includes(id) ? progress : progressSchema.parse({ ...progress, completed: [...progress.completed, id] })
}
export const xp = (progress: Progress) => progress.completed.reduce((total,id)=>total+(id==='M02'?150:missionPoints[id]??0),0)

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
