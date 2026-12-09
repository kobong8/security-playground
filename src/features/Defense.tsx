import { useState } from 'react'
import { Link } from 'react-router-dom'
import { defensiveLessons, defensiveMissions } from '../content/defense'
import { advancedLessons } from '../content/advanced'
import { practiceLessons } from '../content/practice'
import { catalog, entryPath } from '../content/catalog'

export function DefenseLesson({lesson,done}:{lesson:typeof defensiveLessons[number] | typeof practiceLessons[number] | typeof advancedLessons[number];done:()=>void}) {
 const [result,setResult]=useState('')
 const [,,,,,,related]=lesson
 const entry=catalog.find(item=>item.id===related)!
 return <section className="panel"><h2>핵심 원리와 적용</h2><p>{lesson[2]}</p><h2>이해도 확인</h2><p>{lesson[3]}</p>
   <div className="actions">{[lesson[5],lesson[4]].map(answer=><button key={answer} onClick={()=>{
    if(answer===lesson[4]) {setResult('정답입니다. '+lesson[2]);done()} else setResult('핵심 원리를 다시 확인하세요.')
   }}>{answer}</button>)}</div><p role="status">{result}</p><Link to={entryPath(entry)}>관련 콘텐츠 열기</Link></section>
}

export function DefenseLab({id,done}:{id:string;done:()=>void}) {
 const [value,setValue]=useState('self')
 const [result,setResult]=useState('')
 const web=id==='L09'
 return <section className="panel"><h2>{web?'출력 정책 비교':'가상 객체 인가'}</h2>
 <label htmlFor="policy">{web?'렌더링 정책':'요청자'}</label><select id="policy" value={value} onChange={event=>{setValue(event.target.value);setResult('')}}>
   <option value="self">{web?'텍스트 출력':'객체 소유자'}</option>
   <option value="other">{web?'HTML 해석 정책':'권한 없는 다른 사용자'}</option>
 </select>
 {web && <p>합성 원문 <code>{'<strong>환영합니다</strong>'}</code></p>}
 <div className="actions"><button onClick={()=>{
   setResult(web ? value==='self'?'텍스트 정책: 원문을 문자 그대로 표시합니다.':'HTML 해석 정책은 위험할 수 있어 이 교육 모형에서는 실행하지 않습니다.' : value==='self'?'승인: 소유권 검사를 통과했습니다.':'거부: 객체 소유권이 일치하지 않습니다.')
   if(web ? value==='self' : value==='other')done()
 }}>정책 판정</button><button className="secondary" onClick={()=>{setValue('self');setResult('')}}>초기화</button></div>
 <p role="status">{result}</p></section>
}
export function DefenseMission({item,done}:{item:typeof defensiveMissions[number];done:()=>void}) {
 const [step,setStep]=useState(0)
 const [message,setMessage]=useState('')
 const [hint,setHint]=useState(false)
 const [,title,role,points,evidence,control,alternative,verification]=item
 function choose(correct:boolean) {
  if(!correct){setMessage('증거와 업무 요구를 함께 고려해 다시 선택하세요.');return}
  setMessage(step===0?'보호 조치를 선택했습니다. 검증 기준을 고르세요.':'정답입니다. 정상 업무와 정책의 효과를 함께 관찰하세요.')
  if(step===1)done()
  setStep(step+1)
 }
 return <section className="panel"><h2>{role} 브리핑</h2><p>Kobong Corporation의 합성 시나리오입니다.</p>
 <div className="confirm"><strong>증거</strong><p>{evidence}</p></div>
 {step<2?<><h2>{step===0?'개선 조치':'재검증'}</h2><div className="actions">
 <button onClick={()=>choose(step===0)}>{step===0?control:'화면이 열리는 것만 확인한다'}</button>
 <button onClick={()=>choose(step===1)}>{step===0?alternative:verification}</button>
 <button className="secondary" aria-expanded={hint} onClick={()=>setHint(!hint)}>힌트</button></div>
 {hint&&<p>보호 조치가 업무를 유지하면서 문제가 반복되지 않는지 확인하세요.</p>}</>:<>
 <h2>{title} 완료</h2><p>최초 완료 {points} XP</p><p>{control}. 완료 전 확인 기준은 다음과 같습니다. {verification}.</p>
 <div className="actions"><Link className="button" to="/progress">진도 확인</Link><button className="secondary" onClick={()=>{setStep(0);setMessage('');setHint(false)}}>다시 풀기</button></div></>}
 <p role="status">{message}</p></section>
}
