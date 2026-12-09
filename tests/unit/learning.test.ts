import { describe, expect, it } from 'vitest'
import { base64, blockModel, checkCbcVector, compareGcm } from '../../src/engines/learning'
import { rawCatalog, validateCatalog } from '../../src/content/catalog'
import { complete, emptyProgress, progressSchema, xp } from '../../src/storage/progress'

describe('Phase 1', () => {
  it('distinguishes independent blocks and IV chaining', () => {
    expect(blockModel('ECB', [42, 42], 12).map(row => row.output)).toEqual([245, 245])
    expect(blockModel('CBC', [42, 42], 12).map(row => row.link)).toEqual([12, 177])
    expect(blockModel('CBC', [42], 13)[0].output).not.toEqual(177)
  })
  it('verifies the NIST CBC vector and authenticated GCM rejection', async () => {
    expect(await checkCbcVector()).toBe(true)
    expect(await compareGcm()).toEqual({ originalMatches: true, rejected: true })
  })
  it('round trips UTF-8 and rejects malformed data', () => {
    expect(base64('abc', 'encode')).toBe('YWJj')
    expect(base64(base64('한글\ufeff', 'encode'), 'decode')).toBe('한글\ufeff')
    for (const input of ['', '??', 'YR==', '/w==']) expect(() => base64(input, 'decode')).toThrow()
  })
  it('validates references and excludes drafts from public references', () => {
    expect(validateCatalog(rawCatalog)).toHaveLength(rawCatalog.length)
    expect(() => validateCatalog([...rawCatalog, rawCatalog[0]])).toThrow()
    expect(() => validateCatalog(rawCatalog.map(item => item.id === 'L03' ? { ...item, status: 'draft' } : item))).toThrow()
  })
  it('awards XP once and rejects arbitrary imported data', () => {
    const record = complete(emptyProgress, 'M02')
    expect(complete(record, 'M02').completed).toEqual(['M02'])
    expect(xp(record)).toBe(150)
    expect(progressSchema.safeParse({ schemaVersion: 1, completed: [], secret: 'private' }).success).toBe(false)
    expect(progressSchema.safeParse({ schemaVersion: 1, completed: ['T01'] }).success).toBe(false)
  })
})
