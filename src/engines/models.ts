export function xorRoundtrip(value: number, mask: number) {
  return [value, value ^ mask, value ^ mask ^ mask]
}
export function feistel(left: number, right: number) {
  return [right, left ^ ((right * 3 + 1) & 15)]
}
export const tcpOrder = ['SYN', 'SYN-ACK', 'ACK'] as const
export function tcpStep(step: number, event: string) {
  return step < tcpOrder.length && event === tcpOrder[step] ? step + 1 : step
}
export function cacheState(ttl: number, elapsed: number) {
  return elapsed < ttl ? '캐시 사용' : '갱신 필요'
}
export function certificateState(trusted: boolean, hostMatches: boolean, expired: boolean) {
  if (!trusted) return '신뢰 체인 실패'
  if (!hostMatches) return '호스트 불일치'
  return expired ? '유효 기간 만료' : '인증 조건 통과'
}
export function queueState(jobs: number, capacity: number) {
  return { processed: Math.min(jobs, capacity), waiting: Math.min(4, Math.max(0, jobs - capacity)), refused: Math.max(0, jobs - capacity - 4) }
}

export function spn(left: number, right: number, key: number) {
  const box = [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7]
  const mixed = ((left << 4) | right) ^ key
  const substituted = (box[mixed >> 4] << 4) | box[mixed & 15]
  let output = 0
  for (let bit = 0; bit < 8; bit++) {
    output |= ((substituted >> bit) & 1) << ((bit % 2) * 4 + (bit >> 1))
  }
  return { mixed, substituted, output }
}

export type TrafficClass = 'customer' | 'maintenance'
export type FirewallRule = { traffic: TrafficClass | 'any'; decision: 'allow' | 'deny' }
export function firewallDecision(traffic: TrafficClass, rules: readonly FirewallRule[]) {
  const rule = rules.findIndex(candidate => candidate.traffic === traffic || candidate.traffic === 'any')
  return { rule, decision: rule < 0 ? 'deny' : rules[rule].decision }
}

export function cookieDecision(sameSite: 'Strict' | 'Lax' | 'None', sameSiteRequest: boolean, topLevelNavigation: boolean, https: boolean) {
  if (!https) return false // The simulated cookie always has Secure.
  return sameSiteRequest || sameSite === 'None' || (sameSite === 'Lax' && topLevelNavigation)
}

export function objectDecision(role: 'owner' | 'member' | 'auditor', object: 'own' | 'other', auditEnabled: boolean) {
  return (role === 'owner' && object === 'own') || (role === 'auditor' && auditEnabled)
}
