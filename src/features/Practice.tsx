import { useState } from 'react'
import { cases, tools } from '../content/practice'
import { runTool } from '../engines/toolkit'
export function ToolScreen({item}:{item:typeof tools[number]}) {
 const [input,setInput]=useState('')
 const [output,setOutput]=useState('')
 const [status,setStatus]=useState('')
 const [hash,setHash]=useState('SHA-256')
 const [running,setRunning]=useState(false)
 const [id,,summary,sample]=item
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
 <button className="secondary" disabled={running} onClick={()=>change('')}>초기화</button></div><p role="status">{status}</p>
 </section>
}
export function CaseScreen({item}:{item:typeof cases[number]}) {
 const [id,,period,published,known,response]=item
 return <section className="panel prose"><h2>{id==='I06'?'공개 기록':'사고 기록'}</h2>
 <dl><dt>발생 또는 확인 기간</dt><dd>{period}</dd><dt>공개 기준일</dt><dd>{published}</dd></dl>
 <h2>공식 자료에서 확인할 내용</h2><p>{known}</p><h2>대응 검토</h2><p>{response}</p>
 <p>조직별 원인과 영향은 다를 수 있습니다. 인용한 공식 자료의 확인 범위를 참고하세요.</p></section>
}
