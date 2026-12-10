import { useState } from 'react'

const encoder = new TextEncoder()
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')

export function HashLab({ done }: { done: () => void }) {
  const [first, setFirst] = useState('abc')
  const [second, setSecond] = useState('abC')
  const [hmac, setHmac] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pair, setPair] = useState<[string, string]>()
  const [error, setError] = useState('')
  async function compare() {
    setBusy(true)
    setError('')
    try {
      const key = hmac ? await crypto.subtle.importKey('raw', encoder.encode('공개 학습 전용 키'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']) : undefined
      const result = await Promise.all([first, second].map(value => key
        ? crypto.subtle.sign('HMAC', key, encoder.encode(value))
        : crypto.subtle.digest('SHA-256', encoder.encode(value))))
      setPair([hex(result[0]), hex(result[1])])
      if (first !== second) done()
    } catch {
      setError('표준 연산에는 HTTPS 또는 localhost가 필요합니다.')
    } finally {
      setBusy(false)
    }
  }
  return <section className="panel">
    <h2>한 글자가 바뀌면 요약값은 어떻게 달라질까?</h2>
    <p>합성 문장 두 개를 입력해 비교하세요. 각 16진수 자리는 4비트를 나타내며, 다른 자리를 표시합니다. HMAC은 비교에 공개 교육용 키를 사용합니다.</p>
    <fieldset disabled={busy}>
      <legend>비교 입력</legend>
      <div className="fields">
        <label>기준 문장<textarea value={first} maxLength={160} onChange={event => { setFirst(event.target.value); setPair(undefined) }} /></label>
        <label>비교 문장<textarea value={second} maxLength={160} onChange={event => { setSecond(event.target.value); setPair(undefined) }} /></label>
      </div>
      <label className="option"><input type="checkbox" checked={hmac} onChange={event => { setHmac(event.target.checked); setPair(undefined) }} /> HMAC-SHA-256으로 비교</label>
    </fieldset>
    <button disabled={busy} onClick={() => { void compare() }}>{busy ? '비교 중' : '요약값 나란히 비교'}</button>
    {pair && <div className="hash-pair">
      {pair.map((digest, row) => <div key={row}><strong>{row === 0 ? '기준' : '비교'}</strong>
        <code aria-label={digest}>{[...digest].map((char, index) => <span key={index}
          data-changed={pair[0][index] !== pair[1][index]}>{char}</span>)}</code></div>)}
      <p role="status">16진수 64자리 중 {[...pair[0]].filter((char, index) => char !== pair[1][index]).length}자리가 다릅니다.</p>
    </div>}
    {error && <p role="alert">{error}</p>}
  </section>
}
