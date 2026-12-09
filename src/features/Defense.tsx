import { MissionSteps } from './LearningVisuals'
import { objectDecision } from '../engines/models'
import { useState } from 'react'
import type { Entry } from '../content/catalog'
import { Link } from 'react-router-dom'
import { defensiveMissions } from '../content/defense'
import { AccessRegression, MissionRegression, WebPolicyDetails } from './ModelDetails'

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
export function DefenseMission({item,entry,done}:{item:typeof defensiveMissions[number];entry:Entry;done:()=>void}) {
 const [step,setStep]=useState(0)
 const [verified,setVerified]=useState(false)
 const [message,setMessage]=useState('')
 const [hint,setHint]=useState(false)
 const [,,role,,,control,alternative,verification]=item
 const {title,points,body:evidence}=entry
 function choose(correct:boolean) {
  if(!correct){setMessage('증거와 업무 요구를 함께 고려해 다시 선택하세요.');return}
  setMessage(step===0?'보호 조치를 선택했습니다. 검증 기준을 고르세요.':'정답입니다. 정상 업무와 정책의 효과를 함께 관찰하세요.')
  if(step===1)done()
  setStep(step+1)
 }
 return <section className="panel"><h2>{role} 브리핑</h2><p>Kobong Corporation의 합성 시나리오입니다.</p>
 {entry.objectives&&<ul>{entry.objectives.map(objective=><li key={objective}>{objective}</li>)}</ul>}
 <MissionSteps step={step}/><div className="confirm"><strong>증거</strong><p>{evidence}</p></div>
 {step<2?<><h2>{step===0?'개선 조치':'재검증'}</h2><div className="actions">
 <button onClick={()=>choose(step===0)}>{step===0?control:'화면이 열리는 것만 확인한다'}</button>
 <button disabled={step===1 && !verified} onClick={()=>choose(step===1)}>{step===0?alternative:verification}</button>
 <button className="secondary" aria-expanded={hint} onClick={()=>setHint(!hint)}>힌트</button></div>
 {step===1 && (item[0]==='M03' ? <AccessRegression onRun={setVerified}/> : <MissionRegression id={item[0]} onRun={setVerified}/>)}
 {hint&&<p>보호 조치가 업무를 유지하면서 문제가 반복되지 않는지 확인하세요.</p>}</>:<>
 <h2>{title} 완료</h2><p>최초 완료 {points} XP</p><p>{control}. 완료 전 확인 기준은 다음과 같습니다. {verification}.</p>
 <div className="actions"><Link className="button" to="/progress">진도 확인</Link><button className="secondary" onClick={()=>{setStep(0);setMessage('');setHint(false);setVerified(false)}}>다시 풀기</button></div></>}
 <p role="status">{message}</p></section>
}
