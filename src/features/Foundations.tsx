import { useState } from 'react'
import { miniLabs } from '../content/foundations'
import { ArpComparison, SpnComparison } from './ModelDetails'
import { cacheState, certificateState, feistel, xorRoundtrip } from '../engines/models'

export function FoundationLab({ item, done }: { item: typeof miniLabs[number]; done: () => void }) {
  const [id,,summary,correct,alternative] = item
  const [value,setValue] = useState(4)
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

    }
    setObserved(true)
  }
  return <section className="panel">
    <h2>상태 실험</h2><p>{summary}</p>
    {['L01','L02','L06'].includes(id) && <label>{id==='L06'?'경과 시간(초)':'입력 값'} ({value}) <input type="range" min="0" max={id==='L01'?255:15} value={value} onChange={event=>{setValue(Number(event.target.value));setObserved(false)}}/></label>}
    {id==='L01' && <label>8비트 마스크 ({mask}) <input type="range" min="0" max="255" value={mask} onChange={event=>{setMask(Number(event.target.value));setObserved(false)}}/></label>}
    {id==='L07' && <div>{([['신뢰 체인',trusted,setTrusted],['호스트 일치',host,setHost],['만료됨',expired,setExpired]] as const).map(([label,checked,update])=><label className="option" key={label}><input type="checkbox" checked={checked} onChange={event=>{update(event.target.checked);setObserved(false)}}/>{label}</label>)}</div>}
    {id==='L04' && <label>연산<select value={hashMode} onChange={e=>{setHashMode(e.target.value);setObserved(false);setResult('')}}>
      <option value="digest">SHA-256 해시</option><option value="hmac">HMAC-SHA-256 · 고정 교육 키</option>
    </select></label>}
    <div className="actions"><button onClick={()=>{void observe().catch(()=>setResult('표준 연산에는 HTTPS 또는 localhost가 필요합니다.'))}}>상태 계산</button>
    <button className="secondary" onClick={()=>{setMask(60);setValue(4);setTrusted(true);setHost(true);setExpired(false);setHashMode('digest');setObserved(false);setResult('');setFeedback('')}}>초기화</button></div>
    <p role="status">{result}</p>
    {id==='L02' && <SpnComparison value={value}/>}
    {id==='L06' && <ArpComparison/>}
    <h2>관찰 확인</h2><div className="actions"><button disabled={!observed} onClick={()=>{setFeedback('올바른 판단입니다.');done()}}>{correct}</button>
      <button className="secondary" disabled={!observed} onClick={()=>setFeedback('실험 결과를 다시 확인하세요.')}>{alternative}</button></div><p role="status">{feedback}</p>
  </section>
}
