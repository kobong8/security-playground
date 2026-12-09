import { describe, expect, it } from 'vitest'
import { glossary, searchTerms } from '../../src/content/glossary'
import { catalog } from '../../src/content/catalog'

describe('local security glossary',()=>{
 it('ranks exact abbreviations and searches full names and Korean meanings',()=>{
  expect(searchTerms('ＣＢＣ')[0].short).toBe('CBC')
  expect(searchTerms('cipher block chaining')[0].short).toBe('CBC')
  expect(searchTerms('초기화 벡터')[0].short).toBe('IV')
  expect(searchTerms('무결성을 검증')).not.toHaveLength(0)
  expect(searchTerms('OTP').filter(term=>term.short==='OTP')).toHaveLength(2)
  expect(searchTerms('  /  ')).toEqual([])
 })
 it('references a published resource for each term',()=>{
  const ids=new Set(catalog.map(item=>item.id))
  expect(glossary.every(term=>ids.has(term.related))).toBe(true)
 })
})
