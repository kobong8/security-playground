import { expect, it } from 'vitest'
import { cacheState, certificateState, feistel, queueState, tcpStep, xorRoundtrip } from '../../src/engines/models'
it('preserves XOR round trips and Feistel swapping', () => {
  expect(xorRoundtrip(5, 60)).toEqual([5, 57, 5])
  expect(feistel(4, 9)).toEqual([9, 8])
})
it('checks network model boundaries and denies invalid transitions', () => {
  expect(tcpStep(0, 'ACK')).toBe(0)
  expect(['SYN', 'SYN-ACK', 'ACK'].reduce(tcpStep, 0)).toBe(3)
  expect(cacheState(10, 9)).toBe('캐시 사용')
  expect(cacheState(10, 10)).toBe('갱신 필요')
  expect(certificateState(true, false, false)).toBe('호스트 불일치')
  expect(queueState(12, 5)).toEqual({ processed: 5, waiting: 4, refused: 3 })
})
