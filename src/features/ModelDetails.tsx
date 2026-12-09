import { useState } from 'react'
import { controls, regressMission, type PolicyMission } from "../engines/missionPolicy"
import { cookieDecision, firewallDecision, objectDecision, spn } from '../engines/models'

export function SpnComparison({value}:{value:number}) {
  const result = spn(value,9,60)
  return <div className="confirm"><h3>치환·순열 네트워크(SPN) 비교</h3>
    <p>교육용 8비트 모형입니다. 두 절반을 교환하는 Feistel과 달리, SPN은 전체 비트의 위치를 바꿉니다.</p>
    <dl><dt>키 결합</dt><dd>{result.mixed.toString(2).padStart(8,'0')}</dd>
    <dt>치환</dt><dd>{result.substituted.toString(2).padStart(8,'0')}</dd>
    <dt>순열</dt><dd>{result.output.toString(2).padStart(8,'0')}</dd></dl></div>
}

export function ArpComparison() {
  const [cached,setCached] = useState(false)
  return <div className="confirm"><h3>가상 ARP 매핑</h3>
    <p>로컬 링크에서 예제 주소 192.0.2.2를 찾습니다. DNS의 이름 레코드와 독립된 캐시입니다.</p>
    <button className="secondary" onClick={()=>setCached(!cached)}>{cached?'캐시 제거':'합성 매핑 조회'}</button>
    <p role="status">{cached?'192.0.2.2 → 02:00:00:00:00:02':'캐시에 매핑 없음'}</p></div>
}

export function FirewallComparison() {
  const [blockFirst,setBlockFirst] = useState(false)
  const deny = {traffic:'any',decision:'deny'} as const
  const allow = {traffic:'customer',decision:'allow'} as const
  const rules = blockFirst ? [deny,allow] : [allow,deny]
  return <div className="confirm"><h3>규칙 우선순위</h3>
    <button className="secondary" onClick={()=>setBlockFirst(!blockFirst)}>규칙 순서 바꾸기</button>
    <ol>{rules.map(rule=><li key={rule.traffic}>{rule.traffic==='customer'?'고객 요청':'모든 요청'} {rule.decision==='allow'?'허용':'거부'}</li>)}</ol>
    <table><caption>고정 입력에 대한 최초 일치 결과</caption><thead><tr><th>요청</th><th>판정</th><th>규칙</th></tr></thead>
    <tbody>{(['customer','maintenance'] as const).map(traffic=>{
      const result=firewallDecision(traffic,rules)
      return <tr key={traffic}><th>{traffic==='customer'?'고객':'관리'}</th><td>{result.decision==='allow'?'허용':'거부'}</td><td>{result.rule+1}</td></tr>
    })}</tbody></table></div>
}

export function WebPolicyDetails({onObserved}:{onObserved:()=>void}) {
  const [sameSite,setSameSite] = useState<'Strict'|'Lax'|'None'>('Lax')
  const [sameOrigin,setSameOrigin] = useState(false)
  const [cors,setCors] = useState(false)
  const [firstParty,setFirstParty] = useState(false)
  const [topLevel,setTopLevel] = useState(true)
  const [https,setHttps] = useState(true)
  const [observed,setObserved] = useState(false)
  function change() {setObserved(false)}
  return <section className="panel"><h2>가상 요청의 출처와 쿠키</h2>
    <p>고정 시나리오이며 브라우저 요청이나 쿠키를 생성하지 않습니다. 출처와 사이트는 서로 다른 기준입니다.</p>
    <label>SameSite<select value={sameSite} onChange={e=>{setSameSite(e.target.value as typeof sameSite);change()}}>
      <option>Strict</option><option>Lax</option><option>None</option></select></label>
    {([['동일 출처',sameOrigin,setSameOrigin],['서버가 교차 출처 읽기를 승인',cors,setCors],['동일 사이트',firstParty,setFirstParty],['최상위 안전한 탐색',topLevel,setTopLevel],['HTTPS',https,setHttps]] as const).map(([label,value,set])=><label className="option" key={label}>
      <input type="checkbox" checked={value} onChange={e=>{set(e.target.checked);change()}}/> {label}</label>)}
    <div className="actions"><button onClick={()=>{setObserved(true);onObserved()}}>요청 상태 비교</button><button className="secondary" onClick={()=>{
      setSameSite('Lax');setSameOrigin(false);setCors(false);setFirstParty(false);setTopLevel(true);setHttps(true);change()
    }}>요청 모형 초기화</button></div>
    {observed&&<p role="status">응답 읽기 {sameOrigin||cors?'허용':'제한'} · Secure 쿠키 {cookieDecision(sameSite,firstParty,topLevel,https)?'포함':'제외'}</p>}
  </section>
}

export function AccessRegression({onRun}:{onRun:(passed:boolean)=>void}) {
  const [auditor,setAuditor] = useState(false)
  const [tested,setTested] = useState(false)
  const rows = [
    {label:'소유자 → 자기 자료',actual:objectDecision('owner','own',auditor),expected:true},
    {label:'일반 구성원 → 다른 자료',actual:objectDecision('member','other',auditor),expected:false},
    {label:'업무가 승인된 감사 역할 → 감사 대상 자료',actual:objectDecision('auditor','other',auditor),expected:true},
  ]
  return <div className="confirm"><h3>객체 정책 편집</h3>
    <label className="option"><input type="checkbox" checked={auditor} onChange={event=>{setAuditor(event.target.checked);setTested(false);onRun(false)}}/> 승인된 감사 역할에 읽기 허용</label>
    <button onClick={()=>{setTested(true);onRun(rows.every(row=>row.actual===row.expected))}}>가상 권한 회귀 검증</button>
    {tested&&<div className="table-scroll"><table><thead><tr><th>시나리오</th><th>기대</th><th>결과</th></tr></thead>
      <tbody>{rows.map(row=><tr key={row.label}><th>{row.label}</th><td>{row.expected?'허용':'거부'}</td><td>{row.actual?'허용':'거부'} · {row.actual===row.expected?'통과':'실패'}</td></tr>)}</tbody></table></div>}
  </div>
}

export function MissionRegression({id,onRun}:{id:PolicyMission;onRun:(passed:boolean)=>void}) {
  const [selected,setSelected]=useState(()=>controls[id].map(()=>false))
  const [rows,setRows]=useState<ReturnType<typeof regressMission>>([])
  return <div className="confirm"><h3>가상 정책 편집</h3>
    {controls[id].map((label,index)=><label className="option" key={label}>
      <input type="checkbox" checked={selected[index]} onChange={event=>{
        setSelected(selected.map((value,i)=>i===index?event.target.checked:value));setRows([]);onRun(false)
      }}/> {label}</label>)}
    <button onClick={()=>{
      const results=regressMission(id,selected)
      setRows(results);onRun(results.every(result=>result.passed))
    }}>가상 정책 회귀 검증</button>
    {rows.length>0&&<div className="table-scroll"><table><thead><tr><th>검증 항목</th><th>기대</th><th>실제</th></tr></thead>
      <tbody>{rows.map(row=><tr key={row.name}><th>{row.name}</th><td>{row.expected}</td><td>{row.actual} · {row.passed?'통과':'실패'}</td></tr>)}</tbody></table></div>}
  </div>
}
