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

import { cookieDecision, firewallDecision, objectDecision, spn } from '../../src/engines/models'
import { controls, regressMission, type PolicyMission } from '../../src/engines/missionPolicy'

it('changes the toy SPN state and evaluates first-match and default-deny policies',()=>{
 expect(spn(4,9,60)).toEqual({mixed:117,substituted:143,output:179})
 const deny = {traffic:'any',decision:'deny'} as const
 const allow = {traffic:'customer',decision:'allow'} as const
 expect(firewallDecision('customer',[deny,allow]).decision).toBe('deny')
 expect(firewallDecision('customer',[allow,deny]).decision).toBe('allow')
 expect(firewallDecision('maintenance',[])).toEqual({rule:-1,decision:'deny'})
})
it('keeps modeled cookie attributes and object authorization separate',()=>{
 expect(cookieDecision('Strict',false,true,true)).toBe(false)
 expect(cookieDecision('Lax',false,true,true)).toBe(true)
 expect(cookieDecision('None',false,true,false)).toBe(false)
 expect(objectDecision('auditor','other',false)).toBe(false)
 expect(objectDecision('auditor','other',true)).toBe(true)
})
it('requires both controls for each policy fixture',()=>{
 for(const id of Object.keys(controls) as PolicyMission[]) {
  const all=controls[id].map(()=>true)
  for (const i of all.keys()) {
    expect(regressMission(id,all.map((_,index)=>index!==i)).every(row=>row.passed)).toBe(false)
  }
  expect(regressMission(id,all).every(row=>row.passed)).toBe(true)
 }
})
