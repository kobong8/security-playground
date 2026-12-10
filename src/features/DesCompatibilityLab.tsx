import { useState } from 'react'

const message = 10
const legacyKeys = [5, 5, 5] as const
const tripleKeys = [5, 3, 7] as const

export function DesCompatibilityLab({ done }: { done: () => void }) {
  const [keys, setKeys] = useState<readonly number[]>(legacyKeys)
  const [sequence, setSequence] = useState<'EDE' | 'EEE'>('EDE')
  const [terminal, setTerminal] = useState<'legacy' | 'upgraded'>('legacy')
  const [observed, setObserved] = useState<string[]>([])
  const [verdict, setVerdict] = useState('')
  const [k1, k2, k3] = keys
  const middleDelta = sequence === 'EDE' ? -k2 : k2
  const values = [message, message + k1, message + k1 + middleDelta, message + k1 + middleDelta + k3]
  const cancelsFirst = sequence === 'EDE' && k1 === k2
  const cancelsLast = sequence === 'EDE' && k2 === k3

  function checkTerminal() {
    const expected = terminal === 'legacy' ? legacyKeys : tripleKeys
    const matchesProfile = sequence === 'EDE' && keys.every((key, index) => key === expected[index])
    if (!matchesProfile) {
      setVerdict('이 시나리오의 키 구성과 연산 순서가 ATM의 설정과 다릅니다.')
      return
    }
    setVerdict(terminal === 'legacy'
      ? '기존 ATM과 호환됩니다. 단일 DES의 덧셈 모형과 같은 결과 15입니다.'
      : '교체된 ATM과 구성이 일치합니다. 서로 다른 키를 적용한 EDE 모형의 결과는 19입니다.')
    const next = [...new Set([...observed, terminal])]
    setObserved(next)
    if (next.length === 2) done()
  }

  return <>
    <section className="panel des-compatibility">
      <h2>키를 바꾸며 EDE에서 무엇이 상쇄되는지 보기</h2>
      <p>평문을 나타내는 숫자 10에서 시작합니다. 암호화는 키를 더하고 복호화는 키를 빼는 비유입니다. 실제 DES 암호문이나 보안 강도를 계산하는 실험은 아닙니다.</p>
      <div className="actions">
        <button className="secondary" onClick={() => { setKeys(legacyKeys); setSequence('EDE'); setVerdict('') }}>같은 키 5·5·5</button>
        <button className="secondary" onClick={() => { setKeys(tripleKeys); setSequence('EDE'); setVerdict('') }}>서로 다른 키 5·3·7</button>
      </div>
      <div className="fields">
        <label>연산 순서<select value={sequence} onChange={event => { setSequence(event.target.value === 'EEE' ? 'EEE' : 'EDE'); setVerdict('') }}>
          <option value="EDE">EDE · 암호화 → 복호화 → 암호화</option>
          <option value="EEE">EEE · 암호화 → 암호화 → 암호화</option>
        </select></label>
        {keys.map((key, index) => <label key={index}>키 K{index + 1} ({key})
          <input type="range" min="1" max="10" value={key} onChange={event => {
            setKeys(keys.map((value, position) => position === index ? Number(event.target.value) : value))
            setVerdict('')
          }} />
        </label>)}
      </div>
      <ol className="chapter-flow" aria-label="연산 단계별 값">
        {values.map((value, index) => <li key={index}>
          {index > 0 && <span aria-hidden="true" className="chapter-arrow" />}
          <span>{['평문', `암호화 +${k1}`, sequence === 'EDE' ? `복호화 −${k2}` : `암호화 +${k2}`, `암호화 +${k3}`][index]}</span>
          <strong>{value}</strong>
        </li>)}
      </ol>
      <p role="status">{values.join(' → ')} · {
        cancelsFirst && cancelsLast ? '세 키가 같아 EDE는 같은 키의 단일 암호화와 같습니다.'
          : cancelsFirst ? '첫 암호화와 다음 복호화가 상쇄돼 세 번째 키의 암호화만 남습니다.'
          : cancelsLast ? '가운데 복호화와 마지막 암호화가 상쇄돼 첫 번째 키의 암호화만 남습니다.'
          : sequence === 'EEE' ? '세 단계가 모두 덧셈입니다. 같은 키를 써도 중간에 역연산이 없습니다.'
          : '인접한 암호화와 복호화에 서로 다른 키를 썼으므로 그 두 연산이 상쇄되지 않습니다.'
      }</p>
    </section>
    <section className="panel">
      <h2>가상 은행의 ATM 호환성 확인</h2>
      <p>가상 본사 서버는 일부 ATM만 먼저 교체한 상태입니다. 기존 ATM과 교체된 ATM에 맞춰 각각 어떤 키 구성과 연산 순서가 필요한지 확인하세요.</p>
      <div className="split">
        <div className="confirm"><h3>기존 ATM</h3><p>시나리오 설정은 단일 DES이며 공통 키 5를 사용합니다.</p></div>
        <div className="confirm"><h3>교체된 ATM</h3><p>시나리오 설정은 EDE이며 키 순서는 5·3·7입니다.</p></div>
      </div>
      <label>확인할 ATM<select value={terminal} onChange={event => { setTerminal(event.target.value === 'legacy' ? 'legacy' : 'upgraded'); setVerdict('') }}>
        <option value="legacy">기존 ATM · DES</option><option value="upgraded">교체된 ATM · 3DES</option>
      </select></label>
      <button onClick={checkTerminal}>호환성 확인</button>
      <p role="status">{verdict}</p>
      <p>확인한 ATM {observed.length}/2 · 이 사례는 레거시 호환성을 설명하기 위한 가상 시나리오입니다.</p>
    </section>
  </>
}
