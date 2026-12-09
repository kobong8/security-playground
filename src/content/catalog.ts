import { defensiveMissions, defenseEntries } from './defense'
import { practiceEntries } from './practice'
import generated from './generated/catalog.json'
import { z } from 'zod'
import { foundationEntries } from './foundations'

// Keep schema validation compatible with the production Content Security Policy.
z.config({ jitless: true })
const source = z.object({ title: z.string().min(1), url: z.url().refine(url => url.startsWith('https://')), version: z.string(), accessed: z.iso.date() })
const question = z.object({
  prompt: z.string().min(1), options: z.array(z.string().min(1)).min(2),
  answer: z.number().int().nonnegative(), explanation: z.string().min(1),
}).refine(({answer, options}) => answer < options.length && new Set(options).size === options.length)
const entry = z.object({
  id: z.string().regex(/^[A-Z][0-9]{2}$/),
  section: z.enum(['academy', 'playground', 'missions', 'incidents', 'toolkit']),
  title: z.string().min(1), summary: z.string().min(1), tags: z.array(z.string()).min(1),
  level: z.enum(['intro', 'basic', 'advanced']).default('intro'),
  category: z.string().min(1).optional(),
  prerequisites: z.array(z.string()).default([]),
  objectives: z.array(z.string().min(1)).min(2).max(4).optional(),
  quiz: z.array(question).min(3).optional(),
  updatedAt: z.iso.date().optional(),
  body: z.string().min(1).max(64000).optional(),
  points: z.number().int().min(0).max(500).optional(),
  external: z.boolean().optional(),
  template: z.enum(['policy','login']).optional(),
  sources: z.array(source).min(1), related: z.array(z.string()), status: z.enum(['published', 'draft']),
}).superRefine((value, ctx) => {
  if (!value.external || value.status !== 'published') return
  const missing = !value.body || !value.updatedAt
    || (value.section === 'academy' && (!value.category || !value.objectives || !value.quiz))
    || (value.section === 'missions' && (!value.objectives || (!value.quiz && !value.template) || value.points == null))
  if (missing) ctx.addIssue({ code: 'custom', message: '공개 콘텐츠 필수 필드 누락' })
})
const checked = '2026-12-09'
const nist = { title: 'NIST SP 800-38A · §6.1–6.2, Appendix C', url: 'https://csrc.nist.gov/pubs/sp/800/38/a/final', version: '2001', accessed: checked }
const incident = { title: 'NIST SP 800-61 Rev. 3 · Incident Response Recommendations', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', version: 'Rev. 3', accessed: checked }
export const rawCatalog = [
  ...foundationEntries,
  ...defenseEntries,
  ...practiceEntries,
  ...generated,
  { id: 'L03', section: 'playground', title: '블록 암호 운영 모드', summary: '블록을 바꾸고 ECB와 CBC의 연결 구조를 직접 비교해요.', tags: ['암호학', '교육 모형'], sources: [nist], related: ['C06'], status: 'published' },
  { id: 'I01', section: 'incidents', title: '관리자 계정 이상 징후', summary: '관찰 사실, 조사 중인 가설, 대응 조치를 구분하는 가상 사례예요.', tags: ['가상 사례', '인증 로그'], sources: [incident], related: ['M02'], status: 'published' },
  { id: 'T01', section: 'toolkit', title: 'Base64·URL·HEX 변환기', summary: 'UTF-8 텍스트와 Base64, URL 구성요소, HEX 표현을 변환해요.', tags: ['데이터 변환', 'UTF-8'], sources: [{ title: 'RFC 4648 · §4 Base 64 Encoding', url: 'https://www.rfc-editor.org/rfc/rfc4648.html#section-4', version: '2006', accessed: checked }], related: ['C06'], status: 'published' },
]
export type Entry = z.infer<typeof entry>
export function validateCatalog(input: unknown) {
  const entries = z.array(entry).parse(input)
  const ids = new Set(entries.map(item => item.id))
  const academyIds = new Set(entries.filter(item=>item.section==='academy').map(item=>item.id))
  const policyIds = new Set<string>(defensiveMissions.map(item=>item[0]))
  if (ids.size !== entries.length) throw new Error('중복 콘텐츠 ID')
  const publicIds = new Set(entries.filter(item => item.status === 'published').map(item => item.id))
  for (const item of entries) {
    const available = item.status === 'published' ? publicIds : ids
    if(item.template==='login' && (item.id!=='M02' || item.section!=='missions')) throw new Error('M02 로그인 템플릿 ID 불일치')
    if (item.template==='policy' && (item.section!=='missions' || !policyIds.has(item.id))) throw new Error(`${item.id}: 등록되지 않은 정책 시뮬레이터`)
    if (item.prerequisites.some(id=>!academyIds.has(id))) throw new Error(`${item.id}: 선수 참조가 단원이 아님`)
    if ([...item.related, ...item.prerequisites].some(id => id === item.id || !available.has(id))) throw new Error(`${item.id}: 잘못된 콘텐츠 참조`)
  }
  return entries
}
export const catalog = validateCatalog(rawCatalog).filter(item => item.status === 'published')
export const entryPath = (item: Entry) => `/${item.section}/${item.id.toLowerCase()}`

export const categories: Record<string,string> = {
  C:'암호학', N:'네트워크', W:'웹 보안', F:'보안 개론', I:'사고 대응', D:'DevSecOps',
  A:'AI', S:'시스템', K:'클라우드', E:'포렌식', P:'개인정보',
}
export const categoryOf = (item: Entry) => item.category ?? categories[item.id[0]] ?? '기타'
