import { useState } from 'react'
import { ArpComparison, SpnComparison } from './ModelDetails'
import { cacheState, certificateState, feistel, xorRoundtrip } from '../engines/models'

const binary = (value: number, width: number) => value.toString(2).padStart(width, '0')

export function XorLab({ done }: { done: () => void }) {
  const original = 5
  const [target, setTarget] = useState(6)
  const [mask, setMask] = useState(0)
  const [restored, setRestored] = useState(false)
  const [, output, roundTrip] = xorRoundtrip(original, mask)
  return <section className="panel">
    <h2>스위치로 목표 비트 만들기</h2>
    <p>마스크의 1은 같은 위치의 입력을 뒤집습니다. 입력과 목표가 다른 칸을 찾아 스위치를 켜세요.</p>
    <label>목표 비트열<select value={target} onChange={event => { setTarget(Number(event.target.value)); setMask(0); setRestored(false) }}>
      <option value="6">0110</option><option value="12">1100</option>
    </select></label>
    <table className="xor-table"><caption>입력과 목표의 자리별 비교</caption>
      <thead><tr><th scope="col">행</th>{[8, 4, 2, 1].map(place => <th scope="col" key={place}>{place}의 자리</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">입력</th>{[...binary(original, 4)].map((bit, i) => <td key={i}>{bit}</td>)}</tr>
        <tr><th scope="row">목표</th>{[...binary(target, 4)].map((bit, i) => <td key={i}>{bit}</td>)}</tr>
        <tr><th scope="row">마스크</th>{[8, 4, 2, 1].map(place => <td key={place}>
          <button className="secondary bit-switch" aria-label={`마스크 ${place}의 자리 뒤집기`} aria-pressed={Boolean(mask & place)}
            onClick={() => { setMask(mask ^ place); setRestored(false) }}>{mask & place ? '1' : '0'}</button>
        </td>)}</tr>
        <tr><th scope="row">결과</th>{[...binary(output, 4)].map((bit, i) => <td key={i}>{bit}</td>)}</tr>
      </tbody>
    </table>
    <p role="status">{restored ? `복원 결과 ${binary(roundTrip, 4)} · 처음 입력과 일치합니다.` :
      output === target ? '목표를 만들었습니다. 같은 마스크를 결과에 한 번 더 적용해 보세요.' : '결과에서 목표와 다른 자리를 찾아보세요.'}</p>
    <button disabled={output !== target || restored} onClick={() => { setRestored(true); done() }}>같은 마스크로 복원</button>
  </section>
}

export function RoundLab({ done }: { done: () => void }) {
  const [left, setLeft] = useState(4)
  const [right, setRight] = useState(9)
  const [history, setHistory] = useState<number[][]>([])
  const [currentLeft, currentRight] = history.at(-1) ?? [left, right]
  function advance() {
    const next = feistel(currentLeft, currentRight)
    setHistory([...history, next])
    if (history.length === 2) done()
  }
  return <section className="panel">
    <h2>Feistel 라운드 기록 되감기</h2>
    <p>4비트씩 나눈 두 값을 고르고 세 라운드까지 진행하세요. 직전 오른쪽 값이 다음 왼쪽으로 이동하는 모습을 표에서 따라가 보세요.</p>
    <div className="fields">
      <label>왼쪽 시작 ({left}) <input type="range" min="0" max="15" value={left} onChange={event => { setLeft(Number(event.target.value)); setHistory([]) }} /></label>
      <label>오른쪽 시작 ({right}) <input type="range" min="0" max="15" value={right} onChange={event => { setRight(Number(event.target.value)); setHistory([]) }} /></label>
    </div>
    <div className="actions">
      <button disabled={history.length === 3} onClick={advance}>다음 라운드</button>
      <button className="secondary" disabled={history.length === 0} onClick={() => setHistory(history.slice(0, -1))}>한 단계 되감기</button>
    </div>
    <table><caption>Feistel 라운드 상태</caption>
      <thead><tr><th scope="col">라운드</th><th scope="col">왼쪽</th><th scope="col">오른쪽</th></tr></thead>
      <tbody>{[[left, right], ...history].map(([l, r], index) => <tr key={index}><th scope="row">{index}</th><td>{binary(l, 4)}</td><td>{binary(r, 4)}</td></tr>)}</tbody>
    </table>
    <SpnComparison value={left} right={right} />
  </section>
}

export function DnsLab({ done }: { done: () => void }) {
  const ttl = 10
  const [time, setTime] = useState(0)
  const [address, setAddress] = useState('192.0.2.10')
  const [cache, setCache] = useState<{ address: string; storedAt: number }>()
  const [events, setEvents] = useState<Array<{ time: number; address: string; result: string }>>([])
  const remaining = cache ? Math.max(0, ttl - (time - cache.storedAt)) : 0

  function lookup() {
    const hit = cache && cacheState(ttl, time - cache.storedAt) === '캐시 사용'
    const answer = hit ? cache.address : address
    if (!hit) setCache({ address: answer, storedAt: time })
    setEvents([...events.slice(-9), { time, address: answer, result: hit ? '캐시 사용' : '가상 서버 조회' }])
    if (!hit && cache && cache.address !== answer && events.some(event => event.result === '캐시 사용')) done()
  }

  return <section className="panel">
    <h2>DNS 주소를 바꾸고 캐시 만료 관찰하기</h2>
    <p>먼저 이름을 조회한 뒤 서버 주소를 변경하고 즉시 다시 조회하세요. 시간을 10초 이상 진행한 다음 얻는 주소와 비교하세요.</p>
    <dl><dt>가상 시각</dt><dd>{time}초</dd><dt>가상 서버의 주소</dt><dd>{address}</dd>
      <dt>로컬 캐시</dt><dd>{remaining ? `${cache?.address} · 남은 시간 ${remaining}초` : '유효한 항목 없음'}</dd></dl>
    <div className="actions">
      <button onClick={lookup}>lesson.example 조회</button>
      <button className="secondary" onClick={() => setAddress(address.endsWith('.10') ? '192.0.2.20' : '192.0.2.10')}>서버 주소 변경</button>
      <button className="secondary" onClick={() => setTime(time + 5)}>5초 진행</button>
      <button className="secondary" onClick={() => { setTime(0); setCache(undefined); setAddress('192.0.2.10'); setEvents([]) }}>초기화</button>
    </div>
    {events.length > 0 && <table><caption>최근 DNS 조회 결과</caption><thead><tr><th scope="col">시각</th><th scope="col">응답 주소</th><th scope="col">경로</th></tr></thead>
      <tbody>{events.map((event, index) => <tr key={index}><th scope="row">{event.time}초</th><td>{event.address}</td><td>{event.result}</td></tr>)}</tbody></table>}
    <ArpComparison />
  </section>
}

const certificates = [
  { name: '유효한 인증서', host: 'shop.example', issuer: '신뢰된 예제 발급자', expires: '2027-01-31', trusted: true, expired: false },
  { name: '다른 주소의 인증서', host: 'cdn.example', issuer: '신뢰된 예제 발급자', expires: '2027-01-31', trusted: true, expired: false },
  { name: '만료된 인증서', host: 'shop.example', issuer: '신뢰된 예제 발급자', expires: '2026-11-30', trusted: true, expired: true },
  { name: '신뢰할 수 없는 인증서', host: 'shop.example', issuer: '등록되지 않은 예제 발급자', expires: '2027-01-31', trusted: false, expired: false },
]

export function CertificateLab({ done }: { done: () => void }) {
  const [selected, setSelected] = useState(0)
  const [guess, setGuess] = useState('')
  const [checked, setChecked] = useState(false)
  const [solved, setSolved] = useState<number[]>([])
  const cert = certificates[selected]
  const outcome = certificateState(cert.trusted, cert.host === 'shop.example', cert.expired)
  return <section className="panel">
    <h2>인증서에서 근거 찾아 판정하기</h2>
    <p>접속하려는 이름은 <strong>shop.example</strong>, 가상 시각은 2026-12-10입니다. 아래 카드를 하나씩 조사해 네 가지 사례를 판정하세요.</p>
    <div className="actions">{certificates.map((item, index) => <button key={item.name} className="secondary" aria-pressed={selected === index}
      onClick={() => { setSelected(index); setGuess(''); setChecked(false) }}>사례 {index + 1}{solved.includes(index) && ' · 확인 완료'}</button>)}</div>
    <dl><dt>인증서에 적힌 이름</dt><dd>{cert.host}</dd><dt>발급자</dt><dd>{cert.issuer}</dd><dt>만료일</dt><dd>{cert.expires}</dd></dl>
    <label>검증 결과 예측<select value={guess} onChange={event => { setGuess(event.target.value); setChecked(false) }}>
      <option value="">판정 선택</option>
      {['인증 조건 통과', '호스트 불일치', '유효 기간 만료', '신뢰 체인 실패'].map(value => <option key={value}>{value}</option>)}
    </select></label>
    <button disabled={!guess} onClick={() => {
      setChecked(true)
      if (guess === outcome && !solved.includes(selected)) {
        setSolved([...solved, selected])
        if (solved.length === certificates.length - 1) done()
      }
    }}>근거 대조하기</button>
    {checked && <p role="status">{guess === outcome ? `정답 · ${outcome}` : '이름, 발급자, 만료일을 접속 조건과 다시 비교하세요.'}</p>}
  </section>
}
