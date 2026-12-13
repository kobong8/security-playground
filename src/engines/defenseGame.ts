export const defenseScenarios = [
  {
    title: '계정 경보 · 협업 포털',
    briefing: '관리자 계정의 실패 이벤트가 몰린 직후 로그인 성공과 자료 내보내기 요청이 발생했습니다. 정상 근무자의 업무를 유지하며 의심 세션을 조사하세요.',
    subjects: [
      { id: 'S17', log: '09:03 로그인 성공 · 09:04 내보내기 요청', evidence: '승인된 변경 기록이 없고 관리자가 이 세션을 사용하지 않았다고 확인했습니다. 내보내기 성공 여부는 로그에 없습니다.' },
      { id: 'S28', log: '09:05 로그인 성공 · 업무 문서 열람', evidence: '등록된 기기와 다중 인증 기록이 일치합니다. 운영팀이 사용 중인 정상 업무 세션입니다.' },
    ],
    suspicious: 'S17',
    lesson: '내보내기 요청과 내보내기 성공은 다른 증거입니다. 확인된 세션을 제한하고 정상 업무를 남겨 두세요.',
  },
  {
    title: '변경 경보 · 문서 서버',
    briefing: '공유 문서의 변경량이 기준치를 넘었습니다. 승인된 백업 작업과 설명되지 않는 쓰기 작업을 구분하세요.',
    subjects: [
      { id: 'W04', log: '13:00 대량 읽기 · 백업 저장', evidence: '백업 작업 번호와 승인 시간이 일치합니다. 정상 업무 복구에 필요한 작업입니다.' },
      { id: 'W09', log: '13:02 승인되지 않은 쓰기 · 확장자 변경', evidence: '업무 요청에 없는 대량 변경이며 변경한 작업 주체가 기록과 일치하지 않습니다. 이 증거만으로 악성코드 유형을 확정할 수 없습니다.' },
    ],
    suspicious: 'W09',
    lesson: '이벤트 발생량만으로 작업을 격리하지 않습니다. 변경 승인과 실제 행위를 대조하고 백업이 계속되는지 확인하세요.',
  },
] as const

type Scenario = typeof defenseScenarios[number]
export const defenseCommands = [
  ['help', '명령 목록'], ['logs', '이벤트 목록'], ['inspect ID', '증거 조사'],
  ['preserve', '로그 보존'], ['contain ID', '가상 작업 격리'], ['restore ID', '가상 작업 격리 해제'],
  ['verify', '정상 업무 재검증'], ['report', '대응 보고 제출'],
] as const

export type DefenseState = {
  logsRead: boolean
  inspected: string[]
  preserved: boolean
  isolated: string[]
  verified: boolean
  finished: boolean
}

export const initialDefenseState: DefenseState = {
  logsRead: false, inspected: [], preserved: false, isolated: [], verified: false, finished: false,
}

export function runDefenseCommand(scenario: Scenario, state: DefenseState, command: string) {
  const [rawVerb, value, extra] = command.trim().split(/\s+/, 3)
  const verb = rawVerb.toLowerCase()
  const subject = scenario.subjects.find(item => item.id === value?.toUpperCase())
  const result = (output: string, changes: Partial<DefenseState> = {}) => ({ output, state: { ...state, ...changes } })
  if (extra || (value && !['inspect', 'contain', 'restore'].includes(verb))) return result('명령 형식을 확인하세요. help로 사용법을 볼 수 있습니다.')
  if (state.finished && ['contain', 'restore'].includes(verb)) return result('보고가 완료됐습니다. 새로 시작하면 다시 대응할 수 있습니다.')
  switch (verb) {
    case 'help':
      return result(defenseCommands.map(([name, description]) => `${name} · ${description}`).join('\n'))
    case 'logs':
      return result(scenario.subjects.map(item => `${item.id} | ${item.log}`).join('\n'), { logsRead: true })
    case 'inspect':
      if (!state.logsRead) return result('먼저 logs로 이벤트의 ID를 확인하세요.')
      return subject ? result(subject.evidence, { inspected: [...new Set([...state.inspected, subject.id])] }) : result('이 사건에 있는 합성 ID를 입력하세요.')
    case 'preserve':
      return state.logsRead ? result('가상 이벤트 사본을 보존했습니다.', { preserved: true }) : result('먼저 logs로 보존할 이벤트를 확인하세요.')
    case 'contain':
      if (!subject || !state.inspected.includes(subject.id)) return result('격리 전에 inspect ID로 대상의 증거를 확인하세요.')
      if (!state.preserved) return result('격리 전에 preserve로 이벤트 사본을 보존하세요.')
      return result(`${subject.id} 격리 완료.`, { isolated: [...new Set([...state.isolated, subject.id])], verified: false })
    case 'restore':
      if (!subject || !state.isolated.includes(subject.id)) return result('현재 격리된 ID를 입력하세요.')
      return result(`${subject.id} 격리 해제.`, { isolated: state.isolated.filter(id => id !== subject.id), verified: false })
    case 'verify': {
      const suspiciousIsolated = state.isolated.includes(scenario.suspicious)
      const serviceRunning = state.isolated.every(id => id === scenario.suspicious)
      if (!serviceRunning) return result('정상 업무가 중단됐습니다. restore ID로 정상 작업을 복원하고 다시 검증하세요.', { verified: false })
      if (!suspiciousIsolated) return result('정상 업무는 유지되지만 의심 작업이 계속됩니다.', { verified: false })
      return result('의심 작업은 제한됐고 정상 업무는 계속됩니다.', { verified: true })
    }
    case 'report':
      if (!state.preserved || !state.verified || state.inspected.length !== scenario.subjects.length) {
        return result('대상별 증거 조사, 로그 보존, 격리 후 정상 업무 검증을 마쳐야 보고할 수 있습니다.')
      }
      return result(`대응 완료. ${scenario.lesson}`, { finished: true })
    default:
      return result('지원되는 가상 명령을 보려면 help를 입력하세요.')
  }
}

export const reviewCommands = [
  ['help', '명령 목록'], ['logs', '근거 목록'], ['inspect ID', '근거 읽기'],
  ['preserve', '로그 보존'], ['actions', '조치 선택지'], ['apply A|B', '가상 정책 적용'],
  ['verify', '조치 결과 검증'], ['report', '대응 보고 제출'],
] as const

export type ReviewMission = readonly [
  title: string, signal: string, baseline: string, approved: string, shortcut: string, verified: string,
]

export type ReviewState = {
  logsRead: boolean
  inspected: string[]
  preserved: boolean
  applied?: 'A' | 'B'
  verified: boolean
  finished: boolean
}

export function runReviewCommand(mission: ReviewMission, correct: 'A' | 'B', state: ReviewState, command: string) {
  const [rawVerb, rawValue, extra] = command.trim().split(/\s+/, 3)
  const verb = rawVerb.toLowerCase()
  const value = rawValue?.toUpperCase()
  const [, signal, baseline, approved, shortcut, verification] = mission
  const result = (output: string, changes: Partial<ReviewState> = {}) => ({ output, state: { ...state, ...changes } })
  if (extra || (value && verb !== 'inspect' && verb !== 'apply')) return result('명령 형식을 확인하세요. help로 사용법을 볼 수 있습니다.')
  switch (verb) {
    case 'help':
      return result(reviewCommands.map(([name, description]) => `${name} · ${description}`).join('\n'))
    case 'logs':
      return result('E1 · 관찰 기록\nE2 · 정상 기준 또는 추가 증거', { logsRead: true })
    case 'inspect':
      if (!state.logsRead) return result('먼저 logs로 조사할 근거를 확인하세요.')
      if (value !== 'E1' && value !== 'E2') return result('inspect E1 또는 inspect E2를 입력하세요.')
      return result(value === 'E1' ? signal : baseline, { inspected: [...new Set([...state.inspected, value])] })
    case 'preserve':
      return state.logsRead ? result('가상 근거 사본을 보존했습니다.', { preserved: true }) : result('먼저 logs로 보존할 항목을 확인하세요.')
    case 'actions':
      return result(`A · ${correct === 'A' ? approved : shortcut}\nB · ${correct === 'B' ? approved : shortcut}`)
    case 'apply':
      if (state.finished) return result('보고가 끝났습니다. 사건을 다시 시작하면 변경할 수 있습니다.')
      if (value !== 'A' && value !== 'B') return result('actions로 선택지를 보고 apply A 또는 apply B를 입력하세요.')
      if (state.inspected.length !== 2 || !state.preserved) return result('정책을 바꾸기 전에 E1·E2를 조사하고 preserve로 근거를 보존하세요.')
      return result(`가상 조치 ${value} 적용. verify로 결과를 확인하세요.`, { applied: value, verified: false })
    case 'verify':
      if (!state.applied) return result('apply A 또는 apply B로 가상 조치를 적용하세요.')
      return state.applied === correct
        ? result(`검증 통과 · ${verification}`, { verified: true })
        : result(`검증 실패 · 선택한 조치: ${shortcut}\n기준을 충족하지 못했습니다: ${verification}\n다른 조치를 적용하고 다시 검증하세요.`, { verified: false })
    case 'report':
      return state.verified ? result(`대응 완료 · ${approved}\n${verification}`, { finished: true })
        : result('검증을 통과한 뒤 보고할 수 있습니다.')
    default:
      return result('지원되는 가상 명령을 보려면 help를 입력하세요.')
  }
}
