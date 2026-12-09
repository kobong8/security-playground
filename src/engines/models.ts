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
