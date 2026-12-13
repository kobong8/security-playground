import { useSearchParams } from 'react-router-dom'
import { curriculum } from '../content/curriculum'
import { consoleMissions, isConsoleMission } from '../content/consoleMissions'
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { defenseCommands, defenseScenarios, initialDefenseState, reviewCommands, runDefenseCommand, runReviewCommand, type ReviewState } from '../engines/defenseGame'

type SessionState = typeof initialDefenseState & ReviewState

function ConsoleScenario({ scenarioIndex, missionId, done }: {
  scenarioIndex: number
  missionId: string
  done: () => void
}) {
  const [command, setCommand] = useState('')
  const [state, setState] = useState<SessionState>(initialDefenseState)
  const mission = isConsoleMission(missionId) ? consoleMissions[missionId] : undefined
  const scenario = defenseScenarios[scenarioIndex]
  const correct = Number(missionId.slice(1)) % 2 === 0 ? 'A' : 'B'
  const commands = mission ? reviewCommands : defenseCommands
  const [history, setHistory] = useState<Array<{ id: number; command: string; output: string }>>([])
  const nextEntry = useRef(0)
  const log = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }, [history])
  const steps = [
    ['증거 조사', state.inspected.length === (mission ? 2 : scenario.subjects.length)],
    ['로그 보존', state.preserved],
    ['정상 업무 검증', state.verified],
    ['보고 제출', state.finished],
  ] as const
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = command.trim()
    if (!input) return
    const next = mission ? runReviewCommand(mission, correct, state, input) : runDefenseCommand(scenario, state, input)
    const id = nextEntry.current++
    setHistory(previous => [...previous.slice(-19), { id, command: input, output: next.output }])
    setState({ ...state, ...next.state })
    setCommand('')
    if (next.state.finished && !state.finished) done()
  }
  return <>
    {mission ? <><h3>{mission[0]}</h3><p>두 근거를 대조해 가상 조치를 선택하고 검증한 다음 보고하세요.</p></> : <p>{scenario.briefing}</p>}
    <ul className="defense-checklist" aria-label="대응 목표">{steps.map(([label, reached]) =>
      <li key={label}><strong>{label}</strong><span>{reached ? '완료' : '대기'}</span></li>
    )}</ul>
    <section className="defense-console" aria-label="방어 콘솔">
      <div className="console-heading"><h3>방어 콘솔</h3><span>합성 사건</span></div>
      <div className="console-log" ref={log} role="log" aria-label="대응 기록" tabIndex={0}>
        {history.length === 0 && <p><code>help</code> 또는 <code>logs</code>를 입력해 시작하세요.</p>}
        {history.map(entry => <div key={entry.id}><p><code>{'> '}{entry.command}</code></p><p className="console-output">{entry.output}</p></div>)}
      </div>
      <form className="console-input" onSubmit={submit}>
        <label htmlFor="defense-command">명령 입력</label>
        <div><input id="defense-command" value={command} maxLength={72} onChange={event => setCommand(event.target.value)}
          autoComplete="off" spellCheck={false} placeholder="예: logs" /><button>실행</button></div>
      </form>
    </section>
    <p className="console-status">{mission ? `현재 적용된 조치: ${state.applied ?? '없음'}` : `현재 격리된 작업: ${state.isolated.join(', ') || '없음'}`}</p>
    <details className="panel"><summary>명령어와 대응 힌트</summary>
      <dl>{commands.map(([name, description]) => <div key={name}><dt><code>{name}</code></dt><dd>{description}</dd></div>)}</dl>
      {mission ? <p><code>logs</code>를 읽고 <code>inspect E1</code>, <code>inspect E2</code>로 근거를 대조하세요. <code>actions</code>로 가능한 조치를 볼 수 있습니다.</p> :
      <p>ID는 <code>logs</code>에서 확인합니다. 정상 작업까지 격리했다면 <code>restore ID</code>로 복구한 뒤 다시 검증하세요.</p>}
    </details>
  </>
}

export function DefenseConsole({ done }: { done: () => void }) {
  const [params, setParams] = useSearchParams()
  const requested = params.get('case') ?? '0'
  const selected = isConsoleMission(requested) || requested === '1' ? requested : '0'
  const [revision, setRevision] = useState(0)
  return <section className="panel defense-game">
    <h2>보안관제 교대 근무</h2>
    <div className="actions">
      <label>사건 선택<select value={selected} onChange={event => setParams({ case: event.target.value })}>
        <optgroup label="종합 사건">
          {defenseScenarios.map((scenario, index) => <option key={scenario.title} value={index}>{scenario.title}</option>)}
        </optgroup>
        {curriculum.map(group => <optgroup label={group.title} key={group.title}>
          {group.lessons.filter(item => isConsoleMission(item.id)).map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
        </optgroup>)}
      </select></label>
      <button className="secondary" onClick={() => setRevision(revision + 1)}>사건 다시 시작</button>
    </div>
    <ConsoleScenario key={`${selected}-${revision}`} scenarioIndex={selected === '1' ? 1 : 0} missionId={selected} done={done} />
  </section>
}
