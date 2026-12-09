import { useState } from 'react'
import { tools } from '../content/practice'
import { parseTimeline, runTool } from '../engines/toolkit'
export function ToolScreen({item}:{item:typeof tools[number]}) {
 const [input,setInput]=useState('')
 const [output,setOutput]=useState('')
 const [status,setStatus]=useState('')
 const [hash,setHash]=useState('SHA-256')
 const [running,setRunning]=useState(false)
 const [filter,setFilter]=useState('')
 const [descending,setDescending]=useState(false)
 const [boundary,setBoundary]=useState('')
 const [controls,setControls]=useState('')
 const [residual,setResidual]=useState('')
 const [id,,summary,sample]=item
 const timeline=id==='T07' && output ? parseTimeline(output) : []
 const visibleTimeline=timeline.filter(row=>row.event.toLowerCase().includes(filter.trim().toLowerCase()))
 if(descending) visibleTimeline.reverse()
 function download() {
   const report=new Blob([`${output}\n\n신뢰 경계: ${boundary}\n통제: ${controls}\n잔여 위험: ${residual}\n`],{type:'text/plain;charset=utf-8'})
   const path=URL.createObjectURL(report)
   const link=document.createElement('a')
   link.href=path;link.download='stride-review.txt';link.click()
   setTimeout(()=>URL.revokeObjectURL(path),1000)
 }
 function change(value:string){setInput(value);setOutput('');setStatus('')}
 return <section className="panel"><h2>브라우저에서 계산</h2><p>{summary}</p><p>민감한 데이터는 입력하지 마세요. 입력은 이 화면의 메모리에서 처리합니다.</p>
 {id==='T02'&&<label>알고리즘<select value={hash} onChange={event=>{setHash(event.target.value);setOutput('')}}><option>SHA-256</option><option>SHA-512</option></select></label>}
 <div className="split"><div><label htmlFor="practice-in">입력</label><textarea id="practice-in" maxLength={262144} value={input} disabled={running} onChange={event=>change(event.target.value)}/></div>
 <div><label htmlFor="practice-out">결과</label><textarea id="practice-out" readOnly value={output}/></div></div>
 <div className="actions"><button disabled={running} onClick={async()=>{
   setRunning(true)
   try{setOutput(await runTool(id,input,hash));setStatus('계산 완료')}catch(error){setOutput('');setStatus(error instanceof Error?error.message:'계산에 실패했습니다.')}finally{setRunning(false)}
 }}>계산</button><button className="secondary" disabled={running} onClick={()=>change(sample)}>예제 입력</button>
 <button className="secondary" disabled={!output||running} onClick={async()=>{try{await navigator.clipboard.writeText(output);setStatus('복사했습니다.')}catch{setStatus('결과를 선택하여 복사하세요.')}}}>결과 복사</button>
 <button className="secondary" disabled={running} onClick={()=>{change('');setFilter('');setDescending(false);setBoundary('');setControls('');setResidual('')}}>초기화</button></div><p role="status">{status}</p>
 {id==='T07' && output && <><h3>이벤트 타임라인</h3><div className="actions"><label>이벤트 검색 <input type="search" value={filter} maxLength={120} onChange={e=>setFilter(e.target.value)}/></label>
  <button className="secondary" onClick={()=>setDescending(!descending)}>{descending?'오래된 시간 먼저':'최신 시간 먼저'}</button></div>
  <p role="status">{visibleTimeline.length}/{timeline.length}개</p><div className="table-scroll"><table><thead><tr><th>UTC 시간</th><th>이벤트</th></tr></thead>
  <tbody>{visibleTimeline.map((row,i)=><tr key={i}><td>{row.time}</td><td>{row.event}</td></tr>)}</tbody></table></div></>}
 {id==='T08' && output && <><h3>보고서 작성</h3><div className="split">{([['신뢰 경계',boundary,setBoundary],['통제',controls,setControls],['잔여 위험',residual,setResidual]] as const).map(([label,value,set])=><div key={label}>
   <label htmlFor={`stride-${label}`}>{label}</label><textarea id={`stride-${label}`} value={value} maxLength={4000} onChange={e=>set(e.target.value)}/>
 </div>)}</div><button className="secondary" onClick={download}>STRIDE 보고서 내보내기</button></>}
 </section>
}
