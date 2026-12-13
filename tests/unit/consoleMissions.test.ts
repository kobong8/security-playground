import { expect, it } from 'vitest'
import { orderedLessons } from '../../src/content/curriculum'
import { consoleMissions, isConsoleMission } from '../../src/content/consoleMissions'
import { initialDefenseState, runReviewCommand, type ReviewState } from '../../src/engines/defenseGame'

it('gives every Academy lesson a unique, playable review scenario', () => {
  expect(Object.keys(consoleMissions).sort()).toEqual(orderedLessons.map(lesson => lesson.id).sort())
  expect(new Set(Object.values(consoleMissions).map(mission => mission[0])).size).toBe(orderedLessons.length)
  for (const { id } of orderedLessons) {
    if (!isConsoleMission(id)) throw new Error(id)
    const mission = consoleMissions[id]
    const correct = Number(id.slice(1)) % 2 === 0 ? 'A' : 'B'
    const wrong = correct === 'A' ? 'B' : 'A'
    let state: ReviewState = initialDefenseState
    const enter = (command: string) => { state = runReviewCommand(mission, correct, state, command).state }
    enter(`apply ${correct}`)
    expect(state.applied, id).toBeUndefined()
    for (const command of ['logs', 'inspect E1', 'inspect E2', 'preserve', `apply ${wrong}`, 'verify', 'report']) enter(command)
    expect(state.finished, id).toBe(false)
    for (const command of [`apply ${correct}`, 'verify', 'report']) enter(command)
    expect(state.finished, id).toBe(true)
  }
})
