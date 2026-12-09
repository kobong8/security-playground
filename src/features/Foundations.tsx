import { QueueChart } from './LearningVisuals'
import { useState } from 'react'
import { miniLabs } from '../content/foundations'
import { ArpComparison, FirewallComparison, SpnComparison } from './ModelDetails'
import { cacheState, certificateState, feistel, queueState, tcpOrder, tcpStep, xorRoundtrip } from '../engines/models'

export function FoundationLab({ item, done }: { item: typeof miniLabs[number]; done: () => void }) {
  const [id,,summary,correct,alternative] = item
  const [value,setValue] = useState(4)
  const [step,setStep] = useState(0)
  const [mask,setMask] = useState(60)
  const [trusted,setTrusted] = useState(true)
  const [host,setHost] = useState(true)
  const [expired,setExpired] = useState(false)
  const [hashMode,setHashMode] = useState('digest')
  const [observed,setObserved] = useState(false)
  const [result,setResult] = useState('')
  const [feedback,setFeedback] = useState('')
  async function observe() {
    switch(id) {
      case 'L01': setResult(xorRoundtrip(value, mask).join(' → ')); break
      case 'L02': setResult(feistel(value, 9).join(' | ')); break
      case 'L04': {
        const sample = new TextEncoder().encode('abc')
        const key = hashMode==='hmac' ? await crypto.subtle.importKey('raw',new TextEncoder().encode('공개 학습 전용 키'),{name:'HMAC',hash:'SHA-256'},false,['sign']) : null
        const digest = key ? await crypto.subtle.sign('HMAC',key,sample) : await crypto.subtle.digest('SHA-256',sample)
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
    {['L01','L02','L06','L08'].includes(id) && <label>{id==='L06'?'경과 시간(초)':id==='L08'?'가상 작업 수':'입력 값'} ({value}) <input type="range" min="0" max={id==='L01'?255:15} value={value} onChange={event=>{setValue(Number(event.target.value));setObserved(false)}}/></label>}
    {id==='L01' && <label>8비트 마스크 ({mask}) <input type="range" min="0" max="255" value={mask} onChange={event=>{setMask(Number(event.target.value));setObserved(false)}}/></label>}
    {id==='L07' && <div>{([['신뢰 체인',trusted,setTrusted],['호스트 일치',host,setHost],['만료됨',expired,setExpired]] as const).map(([label,checked,update])=><label className="option" key={label}><input type="checkbox" checked={checked} onChange={event=>{update(event.target.checked);setObserved(false)}}/>{label}</label>)}</div>}
    {id==='L04' && <label>연산<select value={hashMode} onChange={e=>{setHashMode(e.target.value);setObserved(false);setResult('')}}>
      <option value="digest">SHA-256 해시</option><option value="hmac">HMAC-SHA-256 · 고정 교육 키</option>
    </select></label>}
    <div className="actions">{id==='L05'  ? tcpOrder.map(event=><button key={event} onClick={()=>{
      const next = tcpStep(step,event)
      setStep(next);setObserved(next===3);setResult(next===step?'순서가 맞지 않습니다.':`확인한 단계 ${next}/3`)
    }}>{event}</button>) : <button onClick={()=>{void observe().catch(()=>setResult('표준 연산에는 HTTPS 또는 localhost가 필요합니다.'))}}>상태 계산</button>}
    {id==='L05' && <button className="secondary" onClick={()=>{setStep(0);setObserved(false);setResult('가상 응답이 도착하지 않아 아직 연결되지 않았습니다. 시작 메시지부터 다시 확인하세요.')}}>응답 유실 모형</button>}
    <button className="secondary" onClick={()=>{setMask(60);setValue(4);setStep(0);setTrusted(true);setHost(true);setExpired(false);setHashMode('digest');setObserved(false);setResult('');setFeedback('')}}>초기화</button></div>
    {id==='L05' && <figure className="model-figure"><figcaption>가상 연결 상태</figcaption>
      <ol className="model-steps">{([
        ['SYN', '연결 요청'], ['SYN-ACK', '서버의 요청 확인'], ['ACK', '클라이언트의 최종 확인'],
      ] as const).map(([event,label],i)=><li key={event} data-state={step===i?'active':undefined}>
        <strong>{event}</strong><small>{label}</small><small>{step>i?'확인됨':'대기'}</small></li>)}</ol>
    </figure>}
    <p role="status">{result}</p>
    {id==='L02' && <SpnComparison value={value}/>}
    {id==='L06' && <ArpComparison/>}
    {id==='L08' && <><QueueChart {...queueState(value,5)}/><FirewallComparison/></>}
    <h2>관찰 확인</h2><div className="actions"><button disabled={!observed} onClick={()=>{setFeedback('올바른 판단입니다.');done()}}>{correct}</button>
      <button className="secondary" disabled={!observed} onClick={()=>setFeedback('실험 결과를 다시 확인하세요.')}>{alternative}</button></div><p role="status">{feedback}</p>
  </section>
}
