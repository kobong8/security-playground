import { useState } from 'react'
import { compareGcm } from '../engines/learning'

export function GcmPractice() {
  const [change, setChange] = useState<'tag' | 'ciphertext' | 'aad'>('tag')
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)

  async function verify() {
    setBusy(true)
    setResult('검증 중입니다.')
    try {
      const { originalMatches, rejected } = await compareGcm(change)
      setResult(`원본: ${originalMatches ? '인증 성공, 원문 복원' : '복원 불일치'} · 변경본: ${rejected ? '인증 실패, 평문 사용 불가' : '거부되지 않음'}`)
    } catch {
      setResult('Web Crypto를 실행할 수 없습니다. HTTPS 또는 localhost에서 열어 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="chapter-figure">
    <h3>직접 확인하기 · AES-GCM 인증</h3>
    <p>브라우저에서 합성 메시지를 새 키와 논스로 암호화한 뒤, 원본과 수신 자료 한 부분을 바꾼 경우를 비교합니다.</p>
    <fieldset disabled={busy}>
      <legend>수신 단계에서 바꿀 부분</legend>
      {([['tag', '인증 태그'], ['ciphertext', '암호문 본문'], ['aad', '연관 데이터(AAD)']] as const).map(([value, label]) =>
        <label key={value} className="option">
          <input type="radio" name="gcm-change" checked={change === value} onChange={() => { setChange(value); setResult('') }} /> {label}
        </label>)}
    </fieldset>
    <button disabled={busy} onClick={() => { void verify() }}>원본과 변경본 검증</button>
    <p role="status">{result}</p>
  </section>
}
