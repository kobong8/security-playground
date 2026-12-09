import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { base64, blockModel, checkCbcVector, compareGcm, mission, questions } from '../engines/learning'
import { textEncoding } from '../engines/toolkit'
import { catalog, entryPath, type Entry } from '../content/catalog'

export function Sources({ item }: { item: Entry }) {
  return <section className="panel"><h2>출처</h2><ul>{item.sources.map(source => <li key={source.url}>
    <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> <small>{source.version} · 확인 {source.accessed}</small>
  </li>)}</ul>{item.related.length > 0 && <p>관련 콘텐츠 {item.related.map(id => {
    const related = catalog.find(entry => entry.id === id)
    return related && <Link className="pill" key={id} to={entryPath(related)}>{related.title}</Link>
  })}</p>}</section>
}

function Question({ prompt, options, selected, onChange, name }: {
  prompt: string; options: string[]; selected: number | undefined; onChange: (value: number) => void; name: string
}) {
  return <fieldset><legend>{prompt}</legend>{options.map((option, index) => <label className="option" key={option}>
    <input type="radio" name={name} checked={selected === index} onChange={() => onChange(index)} /> {option}
  </label>)}</fieldset>
}

export function Academy({ onComplete }: { onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [graded, setGraded] = useState(false)
  return <>
    <section className="panel prose">
      <h2>학습 목표</h2><ul><li>ECB와 CBC의 블록 처리 차이를 설명합니다.</li><li>초기화 벡터(IV)와 메시지 인증을 구분합니다.</li></ul>
      <p><strong>선수 지식</strong> 블록 암호와 배타적 논리합(XOR)의 기초</p>
      <h2>왜 운영 모드가 필요할까요?</h2><p>블록 암호는 고정 길이 블록을 처리합니다. 더 긴 메시지를 처리하려면 블록과 블록을 어떻게 연결할지 정해야 합니다.</p>
      <h2>ECB와 CBC의 차이</h2>
      <p>전자 코드북(ECB)은 각 블록을 독립적으로 암호화합니다. 동일한 키와 평문 블록은 동일한 암호문을 만듭니다.</p>
      <p>암호 블록 연결(CBC)은 첫 평문 블록을 IV와 XOR하고, 이후 블록은 직전 암호문과 XOR한 뒤 암호화합니다.</p>
      <h2>실험</h2><p>반복 평문을 사용하고 IV를 바꿔 보세요. 어떤 모드에서 첫 출력이 바뀌나요?</p>
      <Link className="button" to="/playground/l03">블록 모드 실험 열기</Link>
      <h2>실무에서 확인할 점</h2><p>CBC의 IV는 예측 불가능해야 합니다. CBC 자체는 무결성을 제공하지 않습니다. 신규 설계에서는 인증된 암호화 방식을 우선 검토하세요.</p>
    </section>
    <section className="panel"><h2>이해도 확인</h2>{questions.map((q, i) => <div key={q.prompt}>
      <Question {...q} name={`quiz-${i}`} selected={answers[i]} onChange={value => { setAnswers({ ...answers, [i]: value }); setGraded(false) }} />
      {graded && <p role="status">{answers[i] === q.answer ? '정답' : '다시 확인'} · {q.explanation}</p>}
    </div>)}
    <button disabled={Object.keys(answers).length !== questions.length} onClick={() => {
      setGraded(true)
      if (questions.every((q, i) => answers[i] === q.answer)) onComplete()
    }}>답안 확인</button></section>
  </>
}

export function Lab({ onComplete }: { onComplete: () => void }) {
  const [mode, setMode] = useState<'ECB' | 'CBC'>('CBC')
  const [input, setInput] = useState([42, 42, 42])
  const [iv, setIv] = useState(12)
  const [step, setStep] = useState(0)
  const [observed, setObserved] = useState<string[]>([])
  const [answer, setAnswer] = useState<number>()
  const [feedback, setFeedback] = useState('')
  const [cryptoResult, setCryptoResult] = useState('')
  const [checkingCrypto, setCheckingCrypto] = useState(false)
  const rows = blockModel(mode, input, iv)
  async function runCryptoCheck() {
    setCheckingCrypto(true)
    try {
      const [cbc, gcm] = await Promise.all([checkCbcVector(), compareGcm()])
      setCryptoResult(`CBC 표준 벡터: ${cbc ? '첫 블록 일치' : '불일치'} · GCM 원본 검증: ${gcm.originalMatches ? '성공' : '실패'} · 태그 변경: ${gcm.rejected ? '인증 실패로 거부' : '거부되지 않음'}`)
    } catch { setCryptoResult('Web Crypto를 실행할 수 없습니다. HTTPS 또는 localhost에서 확인하세요.') }
    finally { setCheckingCrypto(false) }
  }
  function reset() { setMode('CBC'); setInput([42, 42, 42]); setIv(12); setStep(0); setObserved([]); setAnswer(undefined); setFeedback(''); setCryptoResult('') }
  return <><section className="panel">
    <h2>한 블록씩 따라가기</h2><p>8비트 교육 모형입니다. 실제 AES 연산이나 호환 암호문을 생성하지 않습니다.</p>
    <div className="fields"><label>모드<select value={mode} onChange={event => { setMode(event.target.value === 'CBC' ? 'CBC' : 'ECB'); setStep(0) }}><option>CBC</option><option>ECB</option></select></label>
      <label>IV ({iv})<input type="range" min="0" max="255" disabled={mode === 'ECB'} value={iv} onChange={event => { setIv(Number(event.target.value)); setStep(0) }} /></label>
      {input.map((value, index) => <label key={index}>블록 {index + 1} ({value})<input type="range" min="0" max="255" value={value} onChange={event => {
        setInput(input.map((old, i) => i === index ? Number(event.target.value) : old)); setStep(0)
      }} /></label>)}</div>
    <div className="flow" aria-label="평문, 연결값과 XOR, 교육용 블록 변환, 출력"><span>평문</span><b>→</b><span>{mode === 'CBC' ? '연결값과 XOR' : '독립 처리'}</span><b>→</b><span>블록 변환</span><b>→</b><span>출력</span></div>
    <div className="table-scroll"><table><thead><tr>{['블록', '평문', '연결값', '변환 입력', '출력'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
      {rows.map(row => <tr key={row.index}><th>{row.index}</th><td>{row.plain}</td><td>{row.index <= step ? row.link ?? '—' : '대기'}</td><td>{row.index <= step ? row.mixed : '—'}</td><td>{row.index <= step ? row.output : '—'}</td></tr>)}
    </tbody></table></div>
    <div className="actions"><button disabled={step === 0} onClick={() => setStep(step - 1)}>이전 단계</button><button disabled={step === rows.length} onClick={() => {
      setStep(step + 1)
      if (step + 1 === rows.length && !observed.includes(mode)) setObserved([...observed, mode])
    }}>다음 단계</button><button className="secondary" disabled={checkingCrypto} onClick={reset}>초기화</button></div>
    <p role="status">{mode} · {step}/{rows.length}단계 · 관찰한 모드 {observed.length}/2</p>
  </section><section className="panel"><h2>실제 연산 · Web Crypto</h2>
    <p>NIST 예제의 AES-CBC 첫 블록을 비교하고, AES-GCM이 브라우저에서 만든 샘플의 태그 변경을 거부하는지 확인합니다. 개인 입력은 사용하지 않습니다.</p>
    <button disabled={checkingCrypto} onClick={runCryptoCheck}>{checkingCrypto ? '검증 중…' : '표준 연산 검증'}</button>
    <p role="status">{cryptoResult}</p>
  </section><section className="panel"><h2>관찰 질문</h2>
    <Question name="lab-check" prompt="반복된 평문에서도 직전 암호문이 다음 블록에 연결되는 모드는?" options={['ECB', 'CBC']} selected={answer} onChange={setAnswer} />
    <p>두 모드에서 마지막 단계까지 확인한 뒤 제출할 수 있어요.</p>
    <button disabled={observed.length !== 2 || answer === undefined} onClick={() => {
      if (answer === 1) { setFeedback('정답입니다. CBC는 앞 블록의 출력을 다음 블록 처리에 사용합니다.'); onComplete() }
      else setFeedback('ECB의 각 블록은 독립적입니다. CBC 표의 연결값을 다시 확인하세요.')
    }}>관찰 확인</button><p role="status">{feedback}</p>
  </section></>
}

export function Mission({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState(0)
  const [choice, setChoice] = useState<number>()
  const [feedback, setFeedback] = useState('')
  const [hint, setHint] = useState(false)
  const [passed, setPassed] = useState(false)
  const current = mission[stage]
  return <><section className="panel"><h2>Kobong Corporation · 보안관제 브리핑</h2><p>아래 로그는 학습용 합성 자료입니다. 이상 징후를 조사하고 정상 업무 복구를 검증하세요.</p>
    <Evidence />
  </section><section className="panel"><h2>조사 결정 · {Math.min(stage + 1, mission.length)}/{mission.length}</h2>
    {current ? <>
      <Question {...current} name="decision" selected={choice} onChange={value => { setChoice(value); setFeedback(''); setPassed(false) }} />
      <div className="actions">
        {passed ? <button onClick={() => {
          if (stage + 1 === mission.length) onComplete()
          setStage(stage + 1); setChoice(undefined); setFeedback(''); setPassed(false); setHint(false)
        }}>{stage + 1 === mission.length ? '미션 완료' : '다음 결정'}</button> :
        <button disabled={choice === undefined} onClick={() => { const correct = choice === current.answer; setPassed(correct); setFeedback(`${correct ? '올바른 결정' : '다시 검토'} · ${current.explanation}`) }}>결정 제출</button>}
        <button className="secondary" onClick={() => setHint(!hint)} aria-expanded={hint}>힌트</button>
      </div>
      {hint && <p>로그에 기록된 사실만 단정하고, 정상 업무와 증거 보존을 함께 고려하세요.</p>}
      <p role="status">{feedback}</p>
    </> : <><p role="status">미션 완료 · 최초 완료 시 150 XP</p><ol>{mission.map(q => <li key={q.prompt}>{q.explanation}</li>)}</ol><div className="actions"><Link className="button" to="/progress">진도 확인</Link><button className="secondary" onClick={() => setStage(0)}>다시 풀기</button></div></>}
  </section></>
}

function Evidence() {
  return <div className="table-scroll"><table><thead><tr><th>시각</th><th>계정</th><th>이벤트</th></tr></thead><tbody>
    <tr><td>09:00</td><td>user01</td><td>LOGIN_SUCCESS</td></tr>
    <tr><td>09:02</td><td>admin</td><td>LOGIN_FAILED ×35</td></tr>
    <tr><td>09:03</td><td>admin</td><td>LOGIN_SUCCESS</td></tr>
    <tr><td>09:04</td><td>admin</td><td>EXPORT_REQUEST</td></tr>
  </tbody></table></div>
}

export function Incident() {
  return <section className="panel prose"><div className="pill">가상 훈련 기록 · 조사 중</div>
    <h2>관찰 시간과 기록 상태</h2><dl><dt>발생 시각</dt><dd>가상 시나리오 09:02–09:04</dd><dt>공개일</dt><dd>해당 없음 (가상 사례)</dd><dt>확인 기준</dt><dd>합성 로그에 포함된 이벤트</dd></dl>
    <h2>확인된 사실</h2><Evidence />
    <h2>원인과 영향</h2><p>계정 탈취는 가능한 가설입니다. 내보내기 요청의 성공 여부 및 실제 데이터 반출은 확인되지 않았습니다.</p>
    <h2>대응 및 재검증</h2><p>인증·세션 기록을 보존하고, 기기와 다중 인증(MFA) 정보를 확인합니다. 의심 세션 조치 후 정상 업무와 기록 보존 여부를 검증합니다.</p>
    <Link className="button" to="/missions/m02">관련 미션 열기</Link>
  </section>
}

export function Toolkit() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const modes = ['encode','decode','url-encode','url-decode','hex-encode','hex-decode'] as const
  const [mode, setMode] = useState<typeof modes[number]>('encode')
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  function update(text: string) { setInput(text); setOutput(''); setMessage(''); setError(false) }
  return <section className="panel">
    <h2>UTF-8 ↔ Base64·URL·HEX</h2><p>인코딩은 암호화가 아닙니다. 입력은 이 화면의 메모리에서 처리합니다. 브라우저 확장이나 같은 출처의 스크립트에 노출될 수 있으므로 민감한 원문은 입력하지 마세요.</p>
    <label>변환 방향<select value={mode} onChange={event => { setMode(modes.find(item=>item===event.target.value) ?? 'encode'); update(input) }}>
      <option value="encode">텍스트 → Base64</option><option value="decode">Base64 → 텍스트</option>
      <option value="url-encode">텍스트 → URL 구성요소</option><option value="url-decode">URL 구성요소 → 텍스트</option>
      <option value="hex-encode">텍스트 → HEX</option><option value="hex-decode">HEX → 텍스트</option>
    </select></label>
    <div className="split"><div><label htmlFor="tool-input">입력</label><textarea id="tool-input" maxLength={349528} value={input} onChange={event => update(event.target.value)} /></div>
      <div><label htmlFor="tool-output">결과</label><textarea id="tool-output" value={output} readOnly /></div></div>
    <div className="actions">
      <button onClick={() => { try { setOutput(mode==='encode'||mode==='decode'?base64(input,mode):textEncoding(input,mode)); setMessage('변환 완료'); setError(false) }
        catch (reason) { setOutput(''); setMessage(reason instanceof Error ? reason.message : '변환 실패'); setError(true) } }}>변환</button>
      <button className="secondary" onClick={() => update(mode==='decode'?'7JWI64WV7ZWY7IS47JqU':mode==='url-decode'?'hello%20world':mode==='hex-decode'?'68656c6c6f':'안녕하세요')}>예제 입력</button>
      <button className="secondary" disabled={!output} onClick={async () => {
        try { await navigator.clipboard.writeText(output); setMessage('결과를 복사했습니다.'); setError(false) }
        catch { setMessage('클립보드 접근에 실패했습니다. 결과를 직접 선택해 복사하세요.'); setError(true) }
      }}>결과 복사</button>
      <button className="secondary" onClick={() => update('')}>초기화</button>
    </div>
    <p role="status" className={error ? 'error' : ''}>{message}</p>
  </section>
}

export function Detail({ item, completed, children }: { item: Entry; completed: boolean; children: ReactNode }) {
  const [message, setMessage] = useState('')
  return <><div className="detail-heading"><div className="tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}{completed && <span className="success">완료</span>}</div>
    <h1>{item.title}</h1><p>{item.summary}</p><button className="secondary" onClick={async () => {
      try { await navigator.clipboard.writeText(location.href); setMessage('링크를 복사했습니다.') }
      catch { setMessage('주소창에서 현재 링크를 복사하세요.') }
    }}>링크 복사</button> <small role="status">{message}</small></div>{children}<Sources item={item}/></>
}
