import { useState } from 'react'
import { tcpOrder } from '../engines/models'

const packets = [
  { name: 'DNS 질의', protocol: 'DNS', route: '클라이언트 → 가상 DNS', detail: '클라이언트가 lesson.example의 주소를 묻습니다.' },
  { name: 'DNS 응답', protocol: 'DNS', route: '가상 DNS → 클라이언트', detail: '응답에 예약된 예제 주소 192.0.2.10이 들어 있습니다.' },
  { name: 'SYN', protocol: 'TCP', route: '클라이언트 → 서버', detail: '초기 순서 번호 100으로 연결을 요청합니다.' },
  { name: 'SYN-ACK', protocol: 'TCP', route: '서버 → 클라이언트', detail: '서버 순서 번호는 400이고 확인 번호 101은 클라이언트의 SYN 수신을 뜻합니다.' },
  { name: 'ACK', protocol: 'TCP', route: '클라이언트 → 서버', detail: '확인 번호 401로 응답을 확인합니다. 이 ACK가 서버에 전달되면 양쪽 연결이 성립합니다.' },
  { name: 'TLS 애플리케이션 데이터', protocol: 'TLS', route: '클라이언트 → 서버', detail: '이 예제에서는 TLS 협상 과정이 생략됐습니다. 암호화된 본문은 이 기록에 표시되지 않습니다.' },
] as const

function PacketList({ trace }: { trace: ReadonlyArray<{ packet: typeof packets[number]; lost?: boolean }> }) {
  const [filter, setFilter] = useState('전체')
  const [selected, setSelected] = useState<number>()
  const visible = trace.map((entry, index) => ({ ...entry, index }))
    .filter(({ packet }) => filter === '전체' || packet.protocol === filter)
  const detail = visible.find(entry => entry.index === selected)
  return <>
    <label>프로토콜 표시 필터<select value={filter} onChange={event => setFilter(event.target.value)}>
      {['전체', 'DNS', 'TCP', 'TLS'].map(value => <option key={value}>{value}</option>)}
    </select></label>
    <p role="status">{trace.length}개 중 {visible.length}개 표시</p>
    <ol className="packet-trace">{visible.map(({ packet, lost, index }) => <li key={index}>
      <button className="secondary" aria-pressed={selected === index} onClick={() => setSelected(index)}>
        {index + 1}. {packet.name}{lost && ' · 유실'}
      </button>
      <small>{packet.route}</small>
    </li>)}</ol>
    {detail && <p className="notice" role="status"><strong>{detail.packet.name}</strong> · {detail.packet.detail}
      {detail.lost && ' 이 합성 기록에서는 패킷이 수신 측에 도착하지 않았습니다.'}</p>}
  </>
}

const sampleTrace = packets.map(packet => ({ packet }))

export function PacketSample() {
  return <section className="chapter-figure">
    <h3>합성 패킷으로 표시 필터 읽기</h3>
    <p>TCP만 선택한 뒤 SYN-ACK를 열어 확인 번호를 읽어 보세요. 필터를 전체로 돌리면 DNS와 TLS 기록을 다시 볼 수 있습니다.</p>
    <PacketList trace={sampleTrace} />
  </section>
}

export function TcpLab({ done }: { done: () => void }) {
  const [stage, setStage] = useState(0)
  const [dropResponse, setDropResponse] = useState(false)
  const [trace, setTrace] = useState<Array<{ packet: typeof packets[number]; lost?: boolean }>>([])
  const dropped = trace.some(entry => entry.lost)
  const states = ['연결 시작 전', '서버 응답 대기', '클라이언트 확인 대기', '연결 성립']

  function advance() {
    const lost = stage === 1 && dropResponse && !dropped
    setTrace([...trace, { packet: packets[stage + 2], lost }])
    if (lost) return
    setStage(stage + 1)
    if (stage === 2) done()
  }

  return <section className="panel">
    <h2>TCP 연결의 세 패킷 보내기</h2>
    <p>가상 클라이언트와 서버의 연결을 한 단계씩 진행하세요. 응답 유실을 선택하면 SYN-ACK가 한 번 도착하지 않아 재전송해야 합니다.</p>
    <label className="option"><input type="checkbox" checked={dropResponse} disabled={stage > 1 || dropped}
      onChange={event => setDropResponse(event.target.checked)} /> 첫 SYN-ACK 유실</label>
    <div className="actions">
      <button disabled={stage === 3} onClick={advance}>
        {stage === 3 ? '연결 성립' : stage === 1 && dropped ? 'SYN-ACK 재전송' : `${tcpOrder[stage]} 보내기`}
      </button>
      <button className="secondary" onClick={() => { setStage(0); setTrace([]); setDropResponse(false) }}>연결 초기화</button>
    </div>
    <p role="status">연결 상태 · {states[stage]}</p>
    <PacketList trace={trace} />
  </section>
}
