import { DefenseConsole } from '../features/DefenseConsole'
import { DesCompatibilityLab } from '../features/DesCompatibilityLab'
import { TcpLab } from '../features/PacketLab'
import { QueueLab } from '../features/QueueLab'
import { curriculum, orderedLessons } from '../content/curriculum'
import { ActivityGuide } from '../features/ActivityGuide'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { catalog, categoryOf, entryPath, type Entry } from '../content/catalog'
import { tools } from '../content/practice'
import { Glossary, TermCard, ThemePicker } from '../features/Glossary'
import { searchTerms } from '../content/glossary'
import { ToolScreen } from '../features/Practice'
import { DefenseLab } from '../features/Defense'
import { CertificateLab, DnsLab, RoundLab, XorLab } from '../features/Foundations'
import { HashLab } from '../features/HashLab'
import { Detail, Incident, Lab, Toolkit } from '../features/screens'
import { complete, emptyProgress, mergeProgress, toggleBookmark, progressSchema, readProgress, writeProgress, type Progress } from '../storage/progress'

const labScreens: Partial<Record<string, typeof XorLab>> = {
  L01: XorLab, L02: RoundLab, L04: HashLab, L05: TcpLab, L06: DnsLab, L07: CertificateLab, L08: QueueLab, L11: DesCompatibilityLab, L12: DefenseConsole,
}

const DocumentScreen = lazy(() => import('../features/DocumentScreen').then(module => ({ default: module.DocumentScreen })))

const menu = [
  ['/', 'Overview', '둘러보기', '◈'],
  ['/academy', 'Academy', '학습', '▤'],
  ['/playground', 'Playground', '실험', '◇'],
  ['/incidents', 'Incident Archive', '사고 분석', '▧'],
  ['/toolkit', 'Security Toolkit', '도구', '⌘'],
  ['/progress', 'My Progress', '내 진도', '◔'],
] as const
const countable = catalog
const progressCategories = [...new Set(countable.map(categoryOf))].map(label=>({
  label, entries: countable.filter(item=>categoryOf(item)===label),
}))
const levelName = { intro: '입문', basic: '기초', advanced: '심화' }
const overviewSections = [
  { id: 'academy', title: '학습', empty: '모든 학습 단원을 완료했습니다.', entries: orderedLessons },
  { id: 'playground', title: '실험', empty: '모든 실험을 완료했습니다.', entries: catalog.filter(item => item.section === 'playground').sort((a, b) => a.id.localeCompare(b.id)) },
  { id: 'incidents', title: '사고 분석', empty: '모든 사고 사례를 확인했습니다.', entries: catalog.filter(item => item.section === 'incidents') },
  { id: 'toolkit', title: '도구', empty: '모든 도구를 확인했습니다.', entries: catalog.filter(item => item.section === 'toolkit') },
]

function Card({ item, progress }: { item: Entry; progress: Progress }) {
  const nav = menu.find(([path]) => path === '/' + item.section)
  return <Link className={`card ${item.section}`} to={entryPath(item)}>
    <div className="card-top"><span className="tile" aria-hidden="true">{nav?.[3]}</span><small>{item.id}{progress.completed.includes(item.id) ? ' · 완료' : ''}</small></div>
    <div><small>{item.section === 'academy' ? `${categoryOf(item)} · ${levelName[item.level]}` : nav?.[1]}</small><h3>{item.title}</h3><p>{item.summary}</p></div>
    <span className="card-link">열기 <span aria-hidden="true">↗</span></span>
  </Link>
}

function Overview({ progress }: { progress: Progress }) {
  const completed = new Set(progress.completed)
  const remaining = overviewSections.map(section => ({ ...section, pending: section.entries.filter(item => !completed.has(item.id)) }))
  const next = remaining.find(section => section.pending.length > 0)?.pending[0]
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="hero-tag">Security Playground</span>
        <h1>보안을 배우고,<br />직접 확인하세요.</h1>
        <p>개념을 읽고, 실험으로 원리를 확인하고, 가상의 사고를 조사해 보세요.</p>
        <Link className="button" to={next ? entryPath(next) : '/progress'}>{next ? (completed.size === 0 ? '학습 시작하기' : '이어서 학습하기') : '학습 기록 보기'} <span aria-hidden="true">→</span></Link>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="signal signal-a"></div><div className="signal signal-b"></div>
        <div className="orbit orbit-wide"></div><div className="orbit orbit-narrow"></div>
        <div className="core"><span>01</span><span>10</span><span>11</span><span>00</span></div>
        <span className="satellite sat-a">기밀성</span><span className="satellite sat-b">무결성</span><span className="satellite sat-c">가용성</span>
      </div>
    </section>
    <div className="section-head"><h2>남은 콘텐츠</h2>
      <Link className="secondary button" to="/progress">진도 {completed.size}/{countable.length}</Link></div>
    {remaining.map(({ id, title, empty, pending }) => <section key={id} aria-labelledby={`overview-${id}`}>
      <div className="section-head">
        <div><h3 id={`overview-${id}`}>{title}</h3><p>남은 항목 {pending.length}개</p></div>
        <Link className="secondary button" to={`/${id}`}>{title} 전체 보기</Link>
      </div>
      {pending.length ? <div className="cards">{pending.slice(0, 3).map(item => <Card key={item.id} item={item} progress={progress} />)}</div>
        : <p>{empty}</p>}
    </section>)}
  </>
}

function ProgressScreen({ progress, save }: { progress: Progress; save: (value: Progress) => void }) {
  const [candidate, setCandidate] = useState<Progress>()
  const [clear, setClear] = useState(false)
  const [notice, setNotice] = useState('')
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'security-playground-progress.json'; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <><header className="detail-heading"><span className="eyebrow">My Progress</span><h1>내 진도</h1><p>이 브라우저에 기록된 학습·실험 완료와 사고 분석·도구 확인 상태입니다.</p></header>
    <div className="stats"><section className="panel"><h2>완료한 활동</h2><strong>{progress.completed.length}/{countable.length}</strong></section>
      <section className="panel"><h2>저장한 항목</h2><strong>{progress.bookmarks.length}개</strong></section></div>
    <section className="panel"><h2>분야별 진도</h2><ul className="records">{progressCategories.map(({label,entries})=><li key={label}>
      <span>{label}</span><span>{entries.filter(item=>progress.completed.includes(item.id)).length}/{entries.length}</span>
    </li>)}</ul></section>
    <section className="panel"><h2>활동별 기록</h2><ul className="records">{countable.map(item => <li key={item.id}><Link to={entryPath(item)}>{item.title}</Link><span>{progress.completed.includes(item.id) ? '완료' : '진행 전'}</span></li>)}</ul></section>
    <section className="panel"><h2>북마크</h2>{progress.bookmarks.length ? <ul className="records">
      {catalog.filter(item => progress.bookmarks.includes(item.id)).map(item => <li key={item.id}>
        <Link to={entryPath(item)}>{item.title}</Link><button className="secondary" onClick={()=>save(toggleBookmark(progress,item.id))}>북마크 제거</button>
      </li>)}</ul> : <p>상세 화면에서 콘텐츠를 북마크할 수 있습니다.</p>}</section>
    <section className="panel"><h2>진도 데이터 관리</h2><p>내보내기에는 완료 기록과 북마크가 포함됩니다.</p>
      <div className="actions"><button onClick={download}>내보내기</button><label className="file-label">진도 파일 가져오기<input type="file" accept=".json,application/json" onChange={async event => {
        const file = event.target.files?.[0]; event.target.value = ''; setCandidate(undefined)
        if (!file) return
        try {
          if (file.size > 1024 * 1024) throw new Error()
          setCandidate(progressSchema.parse(JSON.parse(await file.text()))); setNotice('가져올 기록을 확인하세요.')
        } catch { setNotice('진도 파일 형식 또는 크기가 올바르지 않습니다.') }
      }}/></label><button className="secondary" onClick={() => setClear(true)}>전체 삭제</button></div>
      {candidate && <div className="confirm"><p>완료 기록 {candidate.completed.length}개</p><div className="actions">
        <button onClick={() => { save(candidate); setCandidate(undefined); setNotice('기록을 교체했습니다.') }}>기록 교체</button>
        <button onClick={() => { save(mergeProgress(progress, candidate)); setCandidate(undefined); setNotice('기록을 병합했습니다.') }}>기록 병합</button>
        <button className="secondary" onClick={() => setCandidate(undefined)}>취소</button></div></div>}
      {clear && <div className="confirm"><p>이 브라우저의 진도를 모두 지울까요?</p><button onClick={() => { save(emptyProgress); setClear(false); setNotice('진도를 지웠습니다.') }}>삭제 확인</button> <button className="secondary" onClick={() => setClear(false)}>취소</button></div>}
      <p role="status">{notice}</p>
    </section></>
}

export function App() {
  const location = useLocation()
  const [progress, setProgress] = useState(emptyProgress)
  const [loaded, setLoaded] = useState(false)
  const [memoryOnly, setMemoryOnly] = useState(false)
  const writeQueue = useRef(Promise.resolve())
  const [drawer, setDrawer] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const searchRegion = useRef<HTMLDivElement>(null)
  const [bookmarkSave, setBookmarkSave] = useState<{id:string; state:'saving'|'saved'|'removed'|'temporary'} | null>(null)
  const [completionSave, setCompletionSave] = useState<{ id: string; state: 'saving' | 'saved' | 'temporary' } | null>(null)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    readProgress().then(setProgress).catch(() => setMemoryOnly(true)).finally(() => setLoaded(true))
  }, [])
  useLayoutEffect(() => {
    if (!searchRegion.current?.contains(document.activeElement)) main.current?.focus()
    window.scrollTo(0, 0)
  }, [location.key])
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !searchRegion.current?.contains(event.target)) setQuery('')
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])
  function navigate() { setDrawer(false); setQuery('') }
  function save(value: Progress): Promise<boolean> {
    setProgress(value)
    if (memoryOnly) return Promise.resolve(false)
    const write = writeQueue.current.then(() => writeProgress(value))
    writeQueue.current = write.catch(() => setMemoryOnly(true))
    return write.then(() => true, () => false)
  }
  async function saveBookmark(id: string) {
    const value = toggleBookmark(progress, id)
    setBookmarkSave({id, state:'saving'})
    const stored = await save(value)
    setBookmarkSave({id, state: stored ? (value.bookmarks.includes(id) ? 'saved' : 'removed') : 'temporary'})
  }
  const path = location.pathname.replace(/\/$/, '') || '/'
  const entry = catalog.find(item => entryPath(item) === path)
  const section = menu.find(([url]) => url === (entry ? '/' + entry.section : path))
  const matches = query.trim() ? catalog.filter(item => [item.title, item.summary, ...item.tags].some(text =>
    text.toLowerCase().includes(query.trim().toLowerCase()))) : []
  const terms = searchTerms(query)
  const tool = tools.find(item => item[0] === entry?.id)
  const LabScreen = entry && labScreens[entry.id]
  async function onComplete() {
    if (!entry || progress.completed.includes(entry.id)) return
    const id = entry.id
    setCompletionSave({ id, state: 'saving' })
    const stored = await save(complete(progress, id))
    setCompletionSave(current => current?.id === id ? { id, state: stored ? 'saved' : 'temporary' } : current)
  }
  return <div className="layout" onKeyDown={event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k') {
      event.preventDefault()
      search.current?.focus()
    }
    if (event.key === 'Escape') { setQuery(''); if (drawer) { setDrawer(false); toggle.current?.focus() } }
  }}>
    <a className="skip" href="#content" onClick={event => { event.preventDefault(); main.current?.focus() }}>본문으로 이동</a>
    <header className="top"><button ref={toggle} className="hamburger secondary" aria-label="메뉴" aria-expanded={drawer} aria-controls="navigation" onClick={() => setDrawer(!drawer)}>☰</button>
      <Link to="/" className="brand" onClick={navigate}><span aria-hidden="true">⬡</span><strong>Security <b>Playground</b></strong></Link>
      <div className="search" ref={searchRegion} onBlur={event=>{if(event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))setQuery('')}}>
        <label htmlFor="search" className="sr-only">콘텐츠와 용어 검색</label><input id="search" ref={search} type="search" aria-keyshortcuts="Control+K Meta+K" maxLength={100} placeholder="콘텐츠·보안 용어 검색" value={query} onChange={event => setQuery(event.target.value)}/>
        {query.trim() && <div className="results" aria-label="검색 결과">
          {terms.length>0 && <section aria-label="용어 검색 결과"><h2>보안 용어</h2>
            {terms.slice(0,3).map(term=><TermCard key={term.full} term={term} onNavigate={navigate}/>)}</section>}
          {matches.length>0 && <section aria-label="콘텐츠 검색 결과"><h2>학습과 실습</h2>
            {matches.slice(0,8).map(item => <Link key={item.id} to={entryPath(item)} onClick={navigate}>{item.title}</Link>)}</section>}
          {!terms.length&&!matches.length&&<p role="status">검색 결과가 없습니다.</p>}
          <Link to="/glossary" onClick={navigate}>전체 용어 사전 열기</Link>
        </div>}</div>
      <ThemePicker/>
      <Link to="/progress" className="xp" onClick={navigate}>내 진도</Link>
    </header>
    {drawer && <button className="backdrop" onClick={() => { setDrawer(false); toggle.current?.focus() }} aria-label="메뉴 닫기"/>}
    <aside id="navigation" className={drawer ? 'nav open' : 'nav'}><nav aria-label="주 메뉴">{menu.map(([url, name, label, icon]) => <NavLink key={url} to={url} end={url === '/'} onClick={navigate}>
      <span className="nav-icon" aria-hidden="true">{icon}</span><span>{name}<small>{label}</small></span>
    </NavLink>)}<NavLink to="/glossary" onClick={navigate}><span className="nav-icon" aria-hidden="true">≡</span><span>용어 사전<small>Glossary</small></span></NavLink></nav><div className="nav-footer"><span>◔</span><div>학습 진행률 <strong>{progress.completed.length}/{countable.length}</strong><progress aria-label="학습 진행률" value={progress.completed.length} max={countable.length}/></div></div></aside>
    <main id="content" tabIndex={-1} ref={main}>
      {path !== '/' && <div className="breadcrumb"><Link to="/">홈</Link> <span aria-hidden="true">/</span> {entry && section ? <><Link to={section[0]}>{section[1]}</Link> <span aria-hidden="true">/</span> {entry.title}</> : path==='/glossary'?'보안 용어 사전':section?.[1] ?? '페이지 없음'}</div>}
      {memoryOnly && <p role="status" className="notice">진도 저장소에 접근할 수 없어 이 탭의 메모리에 기록합니다. 기존 기록은 유지됩니다.</p>}
      {!loaded ? <p role="status">진도를 확인하는 중입니다.</p> : path === '/' ? <Overview progress={progress}/> : path === '/glossary' ? <Glossary/> : path === '/progress' ? <ProgressScreen progress={progress} save={save}/> :
        entry ? <article key={entry.id}><Detail item={entry} completed={progress.completed.includes(entry.id)}>
          <div className="actions detail-actions"><button className="secondary" aria-pressed={progress.bookmarks.includes(entry.id)}
            disabled={bookmarkSave?.state==='saving'}
            onClick={()=>{void saveBookmark(entry.id)}}>{progress.bookmarks.includes(entry.id) ? '북마크 해제' : '북마크 추가'}</button>
            {bookmarkSave?.id===entry.id && <small role="status">{{saving:'북마크 저장 중…',saved:'북마크를 저장했습니다.',removed:'북마크를 삭제했습니다.',temporary:'이 탭에만 북마크를 적용했습니다.'}[bookmarkSave.state]}</small>}
          </div>
          {completionSave?.id === entry.id && <p role="status">{{
            saving: '완료 기록 저장 중…',
            saved: '완료 기록을 저장했습니다.',
            temporary: '이 탭에만 완료 기록을 적용했습니다.',
          }[completionSave.state]}</p>}
          <ActivityGuide id={entry.id} />
          {entry.external ? <Suspense fallback={<p role="status">콘텐츠를 여는 중입니다.</p>}><DocumentScreen item={entry} done={onComplete}/></Suspense> : tool ? <ToolScreen item={tool}/> : entry.id === 'L09' || entry.id === 'L10' ? <DefenseLab id={entry.id} done={onComplete}/> : LabScreen ? <LabScreen done={onComplete}/> : entry.section === 'playground' ? <Lab onComplete={onComplete}/> :
            entry.section === 'incidents' ? <Incident/> : <Toolkit/>}
          {(entry.section === 'incidents' || entry.section === 'toolkit') && <section className="panel">
            <button disabled={progress.completed.includes(entry.id)} onClick={onComplete}>
              {progress.completed.includes(entry.id) ? '확인 완료' : '확인 완료로 표시'}
            </button>
          </section>}
        </Detail>{entry.section==='academy' && <LessonNavigation entry={entry}/>}</article> : section ? <><header className="detail-heading"><span className="eyebrow">{section[1]}</span><h1>{section[2]}</h1></header>
          <CatalogList key={path} path={path} progress={progress}/></> :
        <section className="panel"><h1>페이지를 찾을 수 없습니다</h1><Link to="/">둘러보기로 돌아가기</Link></section>}
      <footer>Security Playground <span>·</span> <Link to="/glossary">보안 용어 사전</Link></footer>
    </main>
  </div>
}

function CatalogList({path,progress}:{path:string;progress:Progress}) {
  const [category,setCategory] = useState('')
  const [level,setLevel] = useState('')
  const [tag,setTag] = useState('')
  const entries = path === '/academy' ? orderedLessons : catalog.filter(item => '/' + item.section === path)
  const visible = entries.filter(item => (!category || categoryOf(item)===category)
    && (!level || item.level===level) && (!tag || item.tags.includes(tag)))
  const fields = [
    {label:'분야',value:category,update:setCategory,options:[...new Set(entries.map(categoryOf))].map(value=>[value,value])},
    {label:'난이도',value:level,update:setLevel,options:Object.entries(levelName)},
    {label:'태그',value:tag,update:setTag,options:[...new Set(entries.flatMap(item=>item.tags))].map(value=>[value,value])},
  ]
  return <>
    {path==='/academy' && <div className="panel fields">
      {fields.map(field=><div key={field.label}><label htmlFor={`filter-${field.label}`}>{field.label}</label>
        <select id={`filter-${field.label}`} value={field.value} onChange={event=>field.update(event.target.value)}>
          <option value="">전체</option>{field.options.map(([value,label])=><option key={value} value={value}>{label}</option>)}
        </select></div>)}
      <small role="status">{visible.length}개 단원</small>
    </div>}
    {visible.length === 0 && <p role="status">선택한 조건에 맞는 단원이 없습니다.</p>}
    {path === '/academy' ? curriculum.map(group => {
      const groupLessons = group.lessons.filter(item => visible.includes(item))
      return groupLessons.length > 0 && <section key={group.title}>
        <div className="section-head"><h2>{group.title}</h2></div>
        <div className="cards">{groupLessons.map(item => <Card key={item.id} item={item} progress={progress} />)}</div>
      </section>
    }) : path === '/toolkit' ? [
      ['실무 도구 가이드', true], ['브라우저에서 바로 쓰는 도구', false],
    ].map(([title, guide]) => <section key={String(title)}>
      <div className="section-head"><h2>{title}</h2></div>
      <div className="cards">{visible.filter(item => Boolean(item.external) === guide)
        .map(item => <Card key={item.id} item={item} progress={progress} />)}</div>
    </section>) : <div className="cards">{visible.map(item => <Card key={item.id} item={item} progress={progress} />)}</div>}
  </>
}

function LessonNavigation({entry}:{entry:Entry}) {
  const index = orderedLessons.indexOf(entry)
  const previous = orderedLessons[index - 1], next = orderedLessons[index + 1]
  if(!previous&&!next) return null
  return <nav aria-label="이전 및 다음 단원" className="actions">
    {previous&&<Link className="button secondary" to={entryPath(previous)}>이전 · {previous.title}</Link>}
    {next&&<Link className="button secondary" to={entryPath(next)}>다음 · {next.title}</Link>}
  </nav>
}
