import { useState } from 'react'
import { queueState } from '../engines/models'
import { QueueChart } from './LearningVisuals'
import { FirewallComparison } from './ModelDetails'

type Round = { tick: number; carried: number; arrivals: number; budget: number } & ReturnType<typeof queueState>

export function QueueLab({ done }: { done: () => void }) {
  const [arrivals, setArrivals] = useState(9)
  const [budget, setBudget] = useState(5)
  const [history, setHistory] = useState<Round[]>([])
  const [saturated, setSaturated] = useState(false)
  const last = history.at(-1)
  function advance() {
    const carried = last?.waiting ?? 0
    const round = { tick: (last?.tick ?? 0) + 1, carried, arrivals, budget, ...queueState(carried + arrivals, budget) }
    setHistory([...history.slice(-19), round])
    if (round.refused > 0) setSaturated(true)
    if (saturated && round.waiting === 0 && round.refused === 0) done()
  }

  return <section className="panel">
    <h2>쌓이는 요청을 처리하고 복구하기</h2>
    <p>한 구간이 끝날 때 남은 요청은 다음 구간으로 넘어갑니다. 대기열은 최대 4건입니다. 한 번 요청을 포화시킨 뒤 새 요청 수나 처리 예산을 바꿔 대기가 모두 해소되는지 확인하세요.</p>
    <div className="fields">
      <label>새 요청 수 ({arrivals})<input type="range" min="0" max="15" value={arrivals} onChange={event => setArrivals(Number(event.target.value))}/></label>
      <label>처리 예산 ({budget})<input type="range" min="1" max="15" value={budget} onChange={event => setBudget(Number(event.target.value))}/></label>
    </div>
    <div className="actions">
      <button onClick={advance}>한 구간 진행</button>
      <button className="secondary" onClick={() => { setHistory([]); setSaturated(false); setArrivals(9); setBudget(5) }}>기록 초기화</button>
    </div>
    {last && <>
      <p role="status">{last.tick}구간 · 처리 {last.processed}건 · 대기 {last.waiting}건 · 거부 {last.refused}건</p>
      <QueueChart {...last} />
      <div className="table-scroll"><table><caption>최근 20개 구간의 요청 기록</caption>
        <thead><tr>{['구간', '직전 대기', '신규', '예산', '처리', '대기', '거부'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{history.map(round => <tr key={round.tick}>
          <th scope="row">{round.tick}</th><td>{round.carried}</td><td>{round.arrivals}</td><td>{round.budget}</td>
          <td>{round.processed}</td><td>{round.waiting}</td><td>{round.refused}</td>
        </tr>)}</tbody>
      </table></div>
    </>}
    <FirewallComparison />
  </section>
}
