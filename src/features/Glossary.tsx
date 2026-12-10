import { useEffect, useId, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { catalog, entryPath } from '../content/catalog'
import { glossary, glossarySections, searchTerms, type GlossaryOrder } from '../content/glossary'

export function TermCard({term,onNavigate,headingLink,showName=true}:{term:typeof glossary[number];onNavigate?:()=>void;headingLink?:string;showName?:boolean}) {
  const related=catalog.find(item=>item.id===term.related)
  return <div className="term-card">
    {showName && <strong>{headingLink ? <Link to={headingLink}>{term.short ? `${term.short} ` : ''}{term.ko}</Link> : <>{term.short} <span>{term.ko}</span></>}</strong>}
    <small lang="en">{term.full}</small>
    <p>{term.definition}</p>
    {related&&<Link to={entryPath(related)} onClick={onNavigate}>관련 학습 · {related.title}</Link>}
  </div>
}

export function Glossary() {
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const detailHeading = useRef<HTMLHeadingElement>(null)
  const searchLabel = useId()
  const order: GlossaryOrder = params.get('order') === 'en' ? 'en' : 'ko'
  const selected = params.get('index')
  const termName = params.get('term')
  const results = query.trim() ? searchTerms(query) : glossary
  const sections = glossarySections(results, order)
  const active = sections.find(section => section.label === selected)
  const term = glossary.find(entry => entry.full === termName)
  const visible = active ? [active] : sections
  useEffect(() => { detailHeading.current?.focus() }, [termName])

  function directoryPath(mode: GlossaryOrder, index?: string) {
    const next = new URLSearchParams({ order: mode })
    if (index) next.set('index', index)
    return `/glossary?${next}`
  }

  return <>
    <header className="detail-heading"><h1>보안 용어 사전</h1><p>약자, 영문 풀네임, 한국어 이름 또는 뜻으로 검색하거나 색인에서 골라 보세요.</p></header>
    {term ? <section className="panel glossary-panel">
      <Link to={directoryPath(order, selected ?? undefined)}>색인으로 돌아가기</Link>
      <h2 ref={detailHeading} tabIndex={-1}>{term.short ? `${term.short} · ` : ''}{term.ko}</h2>
      <TermCard term={term} showName={false} />
    </section> : <div className="panel glossary-panel">
      <label htmlFor={searchLabel}>용어 검색</label>
      <input type="search" id={searchLabel} value={query} maxLength={100} onChange={event => {
        setQuery(event.target.value)
        if (selected) setParams({ order }, { replace: true })
      }} />
      <nav className="glossary-index" aria-label="용어 정렬 기준">
        <Link to={directoryPath('ko')} aria-current={order === 'ko' ? 'true' : undefined}>한글 초성</Link>
        <Link to={directoryPath('en')} aria-current={order === 'en' ? 'true' : undefined}>영문 A–Z</Link>
      </nav>
      <nav className="glossary-index" aria-label="용어 색인">
        <Link to={directoryPath(order)} aria-current={!active ? 'true' : undefined}>전체</Link>
        {sections.map(({ label: index }) => <Link key={index} to={directoryPath(order, index)}
          aria-current={active?.label === index ? 'true' : undefined}>{index}</Link>)}
      </nav>
      <p role="status">{active ? `${active.label} · ` : ''}{active?.entries.length ?? results.length}개 용어</p>
      {results.length === 0 && <p>검색 조건에 맞는 용어가 없습니다.</p>}
      {visible.map(({ label, entries }) => <section className="glossary-group" key={label}>
        <h2>{label}</h2>
        {entries.map(entry => {
          const next = new URLSearchParams({ order, term: entry.full })
          if (active) next.set('index', active.label)
          return <TermCard key={entry.full} term={entry} headingLink={`/glossary?${next}`} />
        })}
      </section>)}
    </div>}
  </>
}

export function ThemePicker() {
  type Theme='system'|'light'|'dark'
  const [theme,setTheme]=useState<Theme>(()=>{
    try {
      const value=localStorage.getItem('security-playground-theme')
      return value==='light'||value==='dark'?value:'system'
    } catch { return 'system' }
  })
  function apply(value:Theme) {
    setTheme(value)
    document.documentElement.dataset.theme=value
    try { localStorage.setItem('security-playground-theme',value) } catch { /* UI still changes for this tab. */ }
  }
  return <select className="theme-choice" aria-label="화면 테마" value={theme} onChange={event=>apply(event.target.value as Theme)}>
    <option value="system">시스템</option><option value="light">라이트</option><option value="dark">다크</option>
  </select>
}
