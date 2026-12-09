import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalog, entryPath } from '../content/catalog'
import { glossary, searchTerms } from '../content/glossary'

export function TermCard({term,onNavigate}:{term:typeof glossary[number];onNavigate?:()=>void}) {
  const related=catalog.find(item=>item.id===term.related)
  return <div className="term-card">
    <strong>{term.short} <span>{term.ko}</span></strong>
    <small lang="en">{term.full}</small>
    <p>{term.definition}</p>
    {related&&<Link to={entryPath(related)} onClick={onNavigate}>관련 학습 · {related.title}</Link>}
  </div>
}

export function Glossary() {
  const [query,setQuery]=useState('')
  const label=useId()
  const results=query.trim()?searchTerms(query):glossary
  return <>
    <header className="detail-heading"><h1>보안 용어 사전</h1><p>약자, 영문 풀네임, 한국어 이름 또는 뜻으로 찾아보세요.</p></header>
    <div className="panel glossary-panel">
      <label htmlFor={label}>용어 검색</label>
      <input type="search" id={label} value={query} maxLength={100} onChange={event=>setQuery(event.target.value)}/>
      <p role="status">{results.length}개 용어</p>
      {results.map(term=><TermCard key={term.full} term={term}/>)}
    </div>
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
