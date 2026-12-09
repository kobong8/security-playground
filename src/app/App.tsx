import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { catalog, entryPath, type Entry } from '../content/catalog'
import { advancedLessons } from '../content/advanced'
import { practiceLessons, tools, cases } from '../content/practice'
import { ToolScreen, CaseScreen } from '../features/Practice'
import { defensiveLessons, defensiveMissions } from '../content/defense'
import { DefenseLab, DefenseLesson, DefenseMission } from '../features/Defense'
import { foundations, miniLabs } from '../content/foundations'
import { FoundationLab, FoundationLesson } from '../features/Foundations'
import { Academy, Detail, Incident, Lab, Mission, Toolkit } from '../features/screens'
import { complete, emptyProgress, progressSchema, readProgress, writeProgress, xp, type Progress } from '../storage/progress'

const menu = [
  ['/', 'Overview', '둘러보기', '◈'],
  ['/academy', 'Academy', '학습', '▤'],
  ['/playground', 'Playground', '실험', '◇'],
  ['/missions', 'Cyber Mission', '미션', '◎'],
  ['/incidents', 'Incident Archive', '사고 분석', '▧'],
  ['/toolkit', 'Security Toolkit', '도구', '⌘'],
  ['/progress', 'My Progress', '내 진도', '◔'],
] as const
const countable = catalog.filter(item => ['academy', 'playground', 'missions'].includes(item.section))
const pathways = ['C06', 'L03', 'M02'].map(id => catalog.find(item => item.id === id)!)

function Card({ item, progress }: { item: Entry; progress: Progress }) {
  const nav = menu.find(([, , , icon], index) => menu[index][0] === '/' + item.section && icon)
  return <Link className={`card ${item.section}`} to={entryPath(item)}>
    <div className="card-top"><span className="tile" aria-hidden="true">{nav?.[3]}</span><small>{item.id}{progress.completed.includes(item.id) ? ' · 완료' : ''}</small></div>
    <div><small>{nav?.[1]}</small><h3>{item.title}</h3><p>{item.summary}</p></div>
    <span className="card-link">열기 <span aria-hidden="true">↗</span></span>
  </Link>
}

function Overview({ progress }: { progress: Progress }) {
  const next = pathways.find(item => !progress.completed.includes(item.id))
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="hero-tag">Security Playground</span>
        <h1>보안을 배우고,<br />직접 확인하세요.</h1>
        <p>개념을 읽고, 실험으로 원리를 확인하고, 가상의 사고를 조사해 보세요.</p>
        <Link className="button" to={next ? entryPath(next) : '/progress'}>{next ? '학습 시작하기' : '학습 기록 보기'} <span aria-hidden="true">→</span></Link>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="signal signal-a"></div><div className="signal signal-b"></div>
        <div className="orbit orbit-wide"></div><div className="orbit orbit-narrow"></div>
        <div className="core"><span>01</span><span>10</span><span>11</span><span>00</span></div>
        <span className="satellite sat-a">XOR</span><span className="satellite sat-b">IV</span><span className="satellite sat-c">CBC</span>
      </div>
    </section>
    <div className="section-head"><div><h2>학습 경로</h2><p>기초 개념에서 실험과 사고 대응까지</p></div>
      <Link className="secondary button" to="/progress">진도 {progress.completed.length}/{countable.length}</Link></div>
    <div className="cards">{pathways.map(item => <Card key={item.id} item={item} progress={progress}/>)}</div>
    <div className="section-head"><h2>사고 분석과 실무 도구</h2></div>
    <div className="cards cards-two">{catalog.filter(item => item.section === 'incidents' || item.section === 'toolkit').map(item => <Card key={item.id} item={item} progress={progress}/>)}</div>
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
  return <><header className="detail-heading"><span className="eyebrow">My Progress</span><h1>내 진도</h1><p>이 브라우저에 기록된 학습, 실험, 미션 완료 상태입니다.</p></header>
    <div className="stats"><section className="panel"><h2>완료한 활동</h2><strong>{progress.completed.length}/{countable.length}</strong></section>
      <section className="panel"><h2>획득 XP</h2><strong>{xp(progress)}</strong></section></div>
    <section className="panel"><h2>활동별 기록</h2><ul className="records">{countable.map(item => <li key={item.id}><Link to={entryPath(item)}>{item.title}</Link><span>{progress.completed.includes(item.id) ? '완료' : '진행 전'}</span></li>)}</ul></section>
    <section className="panel"><h2>진도 데이터 관리</h2><p>내보내기에는 완료 기록만 포함됩니다.</p>
      <div className="actions"><button onClick={download}>내보내기</button><label className="file-label">진도 파일 가져오기<input type="file" accept=".json,application/json" onChange={async event => {
        const file = event.target.files?.[0]; event.target.value = ''; setCandidate(undefined)
        if (!file) return
        try {
          if (file.size > 1024 * 1024) throw new Error()
          setCandidate(progressSchema.parse(JSON.parse(await file.text()))); setNotice('가져올 기록을 확인하세요.')
        } catch { setNotice('진도 파일 형식 또는 크기가 올바르지 않습니다.') }
      }}/></label><button className="secondary" onClick={() => setClear(true)}>전체 삭제</button></div>
      {candidate && <div className="confirm"><p>완료 기록 {candidate.completed.length}개 · {xp(candidate)} XP</p><div className="actions">
        <button onClick={() => { save(candidate); setCandidate(undefined); setNotice('기록을 교체했습니다.') }}>기록 교체</button>
        <button onClick={() => { save(candidate.completed.reduce(complete, progress)); setCandidate(undefined); setNotice('기록을 병합했습니다.') }}>기록 병합</button>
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
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    readProgress().then(setProgress).catch(() => setMemoryOnly(true)).finally(() => setLoaded(true))
  }, [])
  useEffect(() => {
    main.current?.focus()
    window.scrollTo(0, 0)
  }, [location.key])
  function navigate() { setDrawer(false); setQuery('') }
  function save(value: Progress) {
    setProgress(value)
    if (!memoryOnly) writeQueue.current = writeQueue.current.then(() => writeProgress(value)).catch(() => setMemoryOnly(true))
  }
  const path = location.pathname.replace(/\/$/, '') || '/'
  const entry = catalog.find(item => entryPath(item) === path)
  const section = menu.find(([url]) => url === (entry ? '/' + entry.section : path))
  const matches = query.trim() ? catalog.filter(item => [item.title, item.summary, ...item.tags].some(text =>
    text.toLowerCase().includes(query.trim().toLowerCase()))) : []
  const tool = tools.find(item => item[0] === entry?.id)
  const incidentCase = cases.find(item => item[0] === entry?.id)
  const defenseLesson = [...defensiveLessons, ...practiceLessons, ...advancedLessons].find(item => (item[0] === 'I01' ? 'I02' : item[0]) === entry?.id)
  const defenseMission = defensiveMissions.find(item => item[0] === entry?.id)
  const lesson = foundations.find(item => item[0] === entry?.id)
  const lab = miniLabs.find(item => item[0] === entry?.id)
  const onComplete = () => { if (entry) save(complete(progress, entry.id)) }
  return <div className="layout" onKeyDown={event => {
    if (event.key === 'Escape') { setQuery(''); if (drawer) { setDrawer(false); toggle.current?.focus() } }
  }}>
    <a className="skip" href="#content" onClick={event => { event.preventDefault(); main.current?.focus() }}>본문으로 이동</a>
    <header className="top"><button ref={toggle} className="hamburger secondary" aria-label="메뉴" aria-expanded={drawer} aria-controls="navigation" onClick={() => setDrawer(!drawer)}>☰</button>
      <Link to="/" className="brand" onClick={navigate}><span aria-hidden="true">⬡</span><strong>Security <b>Playground</b></strong></Link>
      <div className="search"><label htmlFor="search" className="sr-only">콘텐츠 검색</label><input id="search" type="search" maxLength={100} placeholder="학습, 실험, 미션 검색" value={query} onChange={event => setQuery(event.target.value)}/>
        {query.trim() && <div className="results" aria-label="검색 결과">{matches.length ?
          matches.map(item => <Link key={item.id} to={entryPath(item)} onClick={navigate}>{item.title}</Link>) : <p>검색 결과가 없습니다.</p>}</div>}</div>
      <Link to="/progress" className="xp" onClick={navigate}>{xp(progress)} XP</Link>
    </header>
    {drawer && <button className="backdrop" onClick={() => { setDrawer(false); toggle.current?.focus() }} aria-label="메뉴 닫기"/>}
    <aside id="navigation" className={drawer ? 'nav open' : 'nav'}><nav aria-label="주 메뉴">{menu.map(([url, name, label, icon]) => <NavLink key={url} to={url} end={url === '/'} onClick={navigate}>
      <span className="nav-icon" aria-hidden="true">{icon}</span><span>{name}<small>{label}</small></span>
    </NavLink>)}</nav><div className="nav-footer"><span>◔</span><div>학습 진행률 <strong>{progress.completed.length}/{countable.length}</strong><progress value={progress.completed.length} max={countable.length}/></div></div></aside>
    <main id="content" tabIndex={-1} ref={main}>
      {path !== '/' && <div className="breadcrumb"><Link to="/">홈</Link> <span aria-hidden="true">/</span> {entry && section ? <><Link to={section[0]}>{section[1]}</Link> <span aria-hidden="true">/</span> {entry.title}</> : section?.[1] ?? '페이지 없음'}</div>}
      {memoryOnly && <p role="status" className="notice">진도 저장소에 접근할 수 없어 이 탭의 메모리에 기록합니다. 기존 기록은 유지됩니다.</p>}
      {!loaded ? <p role="status">진도를 확인하는 중입니다.</p> : path === '/' ? <Overview progress={progress}/> : path === '/progress' ? <ProgressScreen progress={progress} save={save}/> :
        entry ? <article key={entry.id}><Detail item={entry} completed={progress.completed.includes(entry.id)}>
          {tool ? <ToolScreen item={tool}/> : incidentCase ? <CaseScreen item={incidentCase}/> : defenseLesson ? <DefenseLesson lesson={defenseLesson} done={onComplete}/> : defenseMission ? <DefenseMission item={defenseMission} done={onComplete}/> : entry.id === 'L09' || entry.id === 'L10' ? <DefenseLab id={entry.id} done={onComplete}/> : lesson ? <FoundationLesson item={lesson} done={onComplete}/> : lab ? <FoundationLab item={lab} done={onComplete}/> : entry.section === 'academy' ? <Academy onComplete={onComplete}/> : entry.section === 'playground' ? <Lab onComplete={onComplete}/> :
            entry.section === 'missions' ? <Mission onComplete={onComplete}/> : entry.section === 'incidents' ? <Incident/> : <Toolkit/>}
        </Detail></article> : section ? <><header className="detail-heading"><span className="eyebrow">{section[1]}</span><h1>{section[2]}</h1></header>
          <div className="cards">{catalog.filter(item => '/' + item.section === path).map(item => <Card key={item.id} item={item} progress={progress}/>)}</div></> :
        <section className="panel"><h1>페이지를 찾을 수 없습니다</h1><Link to="/">둘러보기로 돌아가기</Link></section>}
      <footer>Security Playground <span>·</span> 한국어 정보보안 학습</footer>
    </main>
  </div>
}
