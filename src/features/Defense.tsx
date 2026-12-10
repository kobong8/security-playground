import { objectDecision } from '../engines/models'
import { useState } from 'react'
import { WebPolicyDetails } from './ModelDetails'

export function DefenseLab({id,done}:{id:string;done:()=>void}) {
 const [value,setValue]=useState('self')
 const [result,setResult]=useState('')
 const [outputObserved,setOutputObserved]=useState(false)
 const [requestObserved,setRequestObserved]=useState(false)
 const [object,setObject]=useState<'own'|'other'>('own')
 const [audit,setAudit]=useState(false)
 const [accessTrials,setAccessTrials]=useState({allowed:false,denied:false})
 const web=id==='L09'
 return <><section className="panel"><h2>{web?'출력 정책 비교':'가상 객체 인가'}</h2>
 <label htmlFor="policy">{web?'렌더링 정책':'요청자'}</label><select id="policy" value={value} onChange={event=>{setValue(event.target.value);setResult('')}}>
   <option value="self">{web?'텍스트 출력':'객체 소유자'}</option>
   <option value="other">{web?'HTML 해석 정책':'권한 없는 다른 사용자'}</option>
   {!web && <option value="audit">감사 역할</option>}
 </select>
 {!web&&<><label htmlFor="access-object">대상 객체</label><select id="access-object" value={object} onChange={event=>{setObject(event.target.value as typeof object);setResult('')}}>
   <option value="own">소유자 본인의 자료</option><option value="other">다른 계정의 자료</option></select>
 <label className="option"><input type="checkbox" checked={audit} onChange={event=>{setAudit(event.target.checked);setResult('')}}/> 승인된 감사 업무</label></>}
 {web && <p>합성 원문 <code>{'<strong>환영합니다</strong>'}</code></p>}
 <div className="actions"><button onClick={()=>{
   if(web){
    setResult(value==='self'?'텍스트 정책: 원문을 문자 그대로 표시합니다.':'HTML 해석 정책은 위험할 수 있어 이 교육 모형에서는 실행하지 않습니다.')
    if(value==='self'){setOutputObserved(true);if(requestObserved)done()}
   } else {
    const role=value==='self'?'owner':value==='audit'?'auditor':'member'
    const allowed=objectDecision(role,object,audit)
    setResult(allowed?'승인: 객체 접근 정책을 통과했습니다.':'거부: 객체 소유권이 일치하지 않습니다.')
    const next={allowed:accessTrials.allowed||allowed,denied:accessTrials.denied||!allowed}
    setAccessTrials(next)
    if(next.allowed&&next.denied)done()
   }
 }}>정책 판정</button><button className="secondary" onClick={()=>{setValue('self');setResult('');setObject('own');setAudit(false);setAccessTrials({allowed:false,denied:false});setOutputObserved(false);setRequestObserved(false)}}>초기화</button></div>
 <p role="status">{result}</p></section>
 {web && <WebPolicyDetails onObserved={()=>{setRequestObserved(true);if(outputObserved)done()}}/>}</>
}
