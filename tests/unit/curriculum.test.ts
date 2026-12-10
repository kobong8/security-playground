import { describe, expect, it } from 'vitest'
import { catalog } from '../../src/content/catalog'
import { orderedLessons } from '../../src/content/curriculum'
import { progressSchema } from '../../src/storage/progress'

describe('beginner curriculum', () => {
  it('covers each academy lesson exactly once, after its prerequisites', () => {
    const ids = orderedLessons.map(lesson => lesson.id)
    expect(ids[0]).toBe('F01')
    expect([...ids].sort()).toEqual(catalog.filter(item => item.section === 'academy').map(lesson => lesson.id).sort())
    for (const lesson of orderedLessons) {
      for (const prerequisite of lesson.prerequisites) {
        expect(ids.indexOf(prerequisite)).toBeLessThan(ids.indexOf(lesson.id))
      }
    }
  })

  it('drops the removed lesson while restoring other progress and bookmarks', () => {
    expect(progressSchema.parse({
      schemaVersion: 1, completed: ['F01', 'A01', 'M03'], bookmarks: ['A01', 'C02', 'M10'],
    })).toEqual({ schemaVersion: 1, completed: ['F01'], bookmarks: ['C02'] })
  })
})
