import { objectDecision } from '../engines/models'
import { useState } from 'react'
import { WebPolicyDetails } from './ModelDetails'

const sampleNotes = [
  { label: '강조가 들어간 환영 문구', source: '<strong>환영합니다</strong>', text: '환영합니다', format: 'strong' },
  { label: '기울임이 들어간 배송 문구', source: '<em>문 앞에 놓아주세요</em>', text: '문 앞에 놓아주세요', format: 'em' },
  { label: '꺾쇠가 들어간 일반 메모', source: '예약 수량 < 3', text: '예약 수량 < 3', format: 'text' },
] as const

function OutputLab({ done }: { done: () => void }) {
  const [noteIndex, setNoteIndex] = useState(0)
  const [preview, setPreview] = useState<'text' | 'format'>('text')
  const [modes, setModes] = useState<Array<typeof preview>>([])
  const [requestObserved, setRequestObserved] = useState(false)
  const note = sampleNotes[noteIndex]

  function observe(mode: typeof preview) {
    setPreview(mode)
    if (modes.includes(mode)) return
    const next = [...modes, mode]
    setModes(next)
    if (next.length === 2 && requestObserved) done()
  }

  return <><section className="panel">
    <h2>같은 메모를 두 출력 창에서 비교하기</h2>
    <p>가상 고객 메모를 선택한 뒤, 원문을 그대로 표시하는 방식과 미리 정한 강조 서식만 표시하는 방식으로 비교해 보세요.</p>
    <label>합성 메모<select value={noteIndex} onChange={event => setNoteIndex(Number(event.target.value))}>
      {sampleNotes.map(({ label }, index) => <option value={index} key={label}>{label}</option>)}
    </select></label>
    <div className="actions">
      <button className="secondary" aria-pressed={preview === 'text'} onClick={() => observe('text')}>원문 그대로 보기</button>
      <button className="secondary" aria-pressed={preview === 'format'} onClick={() => observe('format')}>허용된 서식으로 보기</button>
    </div>
    <div className="split">
      <div className="confirm"><h3>메모의 원문</h3><code>{note.source}</code></div>
      <div className="confirm"><h3>고객 화면 미리보기</h3>
        {preview === 'text' ? note.source : note.format === 'strong' ? <strong>{note.text}</strong> : note.format === 'em' ? <em>{note.text}</em> : note.text}
      </div>
    </div>
    <p role="status">{preview === 'text' ? '원문 보기에서는 꺾쇠와 태그 이름도 문자로 표시합니다.' : '미리 준비한 강조와 기울임 예제만 React 요소로 표시합니다.'}</p>
  </section>
  <WebPolicyDetails onObserved={() => { setRequestObserved(true); if (modes.length === 2) done() }} /></>
}

function AccessLab({ done }: { done: () => void }) {
  const [value, setValue] = useState('self')
  const [result, setResult] = useState('')
  const [object, setObject] = useState<'own' | 'other'>('own')
  const [audit, setAudit] = useState(false)
  const [trials, setTrials] = useState({ allowed: false, denied: false })
  return <section className="panel"><h2>가상 객체 인가</h2>
    <label htmlFor="policy">요청자</label><select id="policy" value={value} onChange={event => { setValue(event.target.value); setResult('') }}>
      <option value="self">객체 소유자</option><option value="other">권한 없는 다른 사용자</option><option value="audit">감사 역할</option>
    </select>
    <label htmlFor="access-object">대상 객체</label><select id="access-object" value={object} onChange={event => { setObject(event.target.value as typeof object); setResult('') }}>
      <option value="own">소유자 본인의 자료</option><option value="other">다른 계정의 자료</option>
    </select>
    <label className="option"><input type="checkbox" checked={audit} onChange={event => { setAudit(event.target.checked); setResult('') }} /> 승인된 감사 업무</label>
    <div className="actions"><button onClick={() => {
      const role = value === 'self' ? 'owner' : value === 'audit' ? 'auditor' : 'member'
      const allowed = objectDecision(role, object, audit)
      setResult(allowed ? '승인: 객체 접근 정책을 통과했습니다.' : '거부: 객체 소유권이 일치하지 않습니다.')
      const next = { allowed: trials.allowed || allowed, denied: trials.denied || !allowed }
      setTrials(next)
      if (next.allowed && next.denied) done()
    }}>정책 판정</button><button className="secondary" onClick={() => {
      setValue('self'); setResult(''); setObject('own'); setAudit(false); setTrials({ allowed: false, denied: false })
    }}>초기화</button></div>
    <p role="status">{result}</p>
  </section>
}

export function DefenseLab({ id, done }: { id: string; done: () => void }) {
  return id === 'L09' ? <OutputLab done={done} /> : <AccessLab done={done} />
}
