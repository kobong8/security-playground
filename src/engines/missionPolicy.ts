import { queueState } from './models'

export const controls = {
  M01: ['업무 DB에 승인 역할만 허용', '복원 훈련에 분리된 백업 사용'],
  M04: ['복호화 전에 IV와 암호문 무결성 검증', '암호화 키와 인증 키의 역할 분리', '예측 불가능한 IV와 일관된 실패 처리'],
  M05: ['가상 작업 큐 한도 설정', '정상 고객 작업을 우선 처리'],
  M06: ['고객 메모를 문자 그대로 표시', '승인된 페이지 서식 유지'],
  M07: ['조회 값을 매개변수로 처리', '업무 계정에 읽기 권한만 부여'],
  M08: ['빌드 입력과 의존성 버전 고정', '배포 토큰의 권한과 발급 범위 제한'],
  M09: ['증거를 보존한 뒤 영향 자산 격리', '복구는 상태 검증을 통과한 뒤 승인'],
  M10: ['관리 경계에서 역할 검사', '업무별 최소 권한 정책 적용'],
} as const
export type PolicyMission = keyof typeof controls
type Check = { name:string; expected:string; actual:string; passed:boolean }
function check(name:string,expected:string,actual:string):Check {
  return {name,expected,actual,passed:expected===actual}
}
export function regressMission(id:PolicyMission, selected:readonly boolean[]):Check[] {
  const [primary,secondary,tertiary] = selected
  switch(id) {
    case 'M01': return [
      check('미승인 직원의 업무 DB 접근','거부',primary?'거부':'허용'),
      check('담당자의 업무 자료 읽기','허용','허용'),
      check('독립 백업 복원 검증','성공',secondary?'성공':'사본 없음'),
    ]
    case 'M04': return [
      check('인증에 실패한 가상 메시지','처리 중단',primary?'처리 중단':'처리됨'),
      check('인증이 완료된 정상 메시지','처리','처리'),
      check('키 사용 정책','역할별 분리',secondary?'역할별 분리':'공용'),
      check('IV와 실패 정책 기록','무작위 IV · 처리 중단',tertiary?'무작위 IV · 처리 중단':'검토 누락'),
    ]
    case 'M05': {
      const jobs=12, capacity=5, normal=3
      // FIFO fixture puts eight background jobs first; the policy can reserve the first turns.
      const served=secondary?Math.min(normal,capacity):Math.min(normal,Math.max(0,capacity-8))
      return [
        check('대기 작업 상한','4 이하',primary&&queueState(jobs,capacity).waiting<=4?'4 이하':`${jobs-capacity}개`),
        check('정상 고객 작업 처리','3개',`${served}개`),
      ]
    }
    case 'M06': return [
      check('가상 메모의 태그형 기호','문자 그대로',primary?'문자 그대로':'해석 정책'),
      check('페이지 자체 제목 서식','유지',secondary?'유지':'제거'),
    ]
    case 'M07': return [
      check('기호가 들어 있는 정상 조회 값','값으로 처리',primary?'값으로 처리':'템플릿에 결합'),
      check('조회 계정으로 데이터 쓰기','거부',secondary?'거부':'허용'),
    ]
    case 'M08': return [
      check('깨끗한 환경의 가상 빌드 입력','잠금 파일과 일치',primary?'잠금 파일과 일치':'미고정'),
      check('테스트 작업에서 배포 자격증명 요청','거부',secondary?'거부':'발급'),
      check('승인된 배포 작업의 자격증명 요청','발급','발급'),
    ]
    case 'M09': return [
      check('격리 시점 증거 기록','보존',primary?'보존':'보관 절차 누락'),
      check('회귀 검증 실패 상태에서 복구 승인','보류',secondary?'보류':'승인'),
    ]
    case 'M10': return [
      check('일반 역할의 관리 기능 접근','거부',primary?'거부':'허용'),
      check('관리 목적에 없는 데이터 조회','거부',secondary?'거부':'허용'),
      check('승인된 관리 기능','허용','허용'),
    ]
  }
}
