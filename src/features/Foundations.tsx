import { useState } from 'react'
import { Link } from 'react-router-dom'
import { foundations, miniLabs } from '../content/foundations'
import { cacheState, certificateState, feistel, queueState, tcpOrder, tcpStep, xorRoundtrip } from '../engines/models'

export function FoundationLesson({ item, done }: { item: typeof foundations[number]; done: () => void }) {
  const [,title,summary,prompt,correct,alternative,lab] = item
  const [result,setResult] = useState('')
  return <section className="panel prose">
    <h2>학습 목표</h2><p>{title}의 핵심 개념을 설명하고 올바른 적용을 선택합니다.</p>
    <h2>핵심 원리</h2><p>{summary}</p>
    <h2>관찰하기</h2><Link to={`/playground/${lab.toLowerCase()}`}>관련 실험 열기</Link>
    <h2>이해도 확인</h2><p>{prompt}</p>
    <div className="actions"><button onClick={() => { setResult('정답입니다. ' + summary); done() }}>{correct}</button>
    <button className="secondary" onClick={() => setResult('핵심 원리를 다시 읽고 답을 확인하세요.')}>{alternative}</button></div>
    <p role="status">{result}</p>
  </section>
}

export function FoundationLab({ item, done }: { item: typeof miniLabs[number]; done: () => void }) {
  const [id,,summary,correct,alternative] = item
  const [value,setValue] = useState(4)
  const [step,setStep] = useState(0)
  const [trusted,setTrusted] = useState(true)
  const [host,setHost] = useState(true)
  const [expired,setExpired] = useState(false)
  const [observed,setObserved] = useState(false)
  const [result,setResult] = useState('')
  const [feedback,setFeedback] = useState('')
  async function observe() {
    switch(id) {
      case 'L01': setResult(xorRoundtrip(value, 60).join(' → ')); break
      case 'L02': setResult(feistel(value, 9).join(' | ')); break
      case 'L04': {
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('abc'))
        setResult(Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')); break
      }
      case 'L06': setResult(cacheState(10,value)); break
      case 'L07': setResult(certificateState(trusted,host,expired)); break
      case 'L08': {
        const state = queueState(value,5)
        setResult(`처리 ${state.processed} · 대기 ${state.waiting} · 제한 ${state.refused}`); break
      }
    }
    setObserved(true)
  }
  return <section className="panel">
    <h2>상태 실험</h2><p>{summary}</p>
    {['L01','L02','L06','L08'].includes(id) && <label>{id==='L06'?'경과 시간(초)':id==='L08'?'가상 작업 수':'입력 값'} ({value}) <input type="range" min="0" max="15" value={value} onChange={event=>{setValue(Number(event.target.value));setObserved(false)}}/></label>}
    {id==='L07' && <div>{([['신뢰 체인',trusted,setTrusted],['호스트 일치',host,setHost],['만료됨',expired,setExpired]] as const).map(([label,checked,update])=><label className="option" key={label}><input type="checkbox" checked={checked} onChange={event=>{update(event.target.checked);setObserved(false)}}/>{label}</label>)}</div>}
    <div className="actions">{id==='L05' ? tcpOrder.map(event=><button key={event} onClick={()=>{
      const next = tcpStep(step,event)
      setStep(next);setObserved(next===3);setResult(next===step?'순서가 맞지 않습니다.':`확인한 단계 ${next}/3`)
    }}>{event}</button>) : <button onClick={()=>{void observe().catch(()=>setResult('표준 연산에는 HTTPS 또는 localhost가 필요합니다.'))}}>상태 계산</button>}
    <button className="secondary" onClick={()=>{setValue(4);setStep(0);setTrusted(true);setHost(true);setExpired(false);setObserved(false);setResult('');setFeedback('')}}>초기화</button></div>
    <p role="status">{result}</p>
    <h2>관찰 확인</h2><div className="actions"><button disabled={!observed} onClick={()=>{setFeedback('올바른 판단입니다.');done()}}>{correct}</button>
      <button className="secondary" disabled={!observed} onClick={()=>setFeedback('실험 결과를 다시 확인하세요.')}>{alternative}</button></div><p role="status">{feedback}</p>
  </section>
}
