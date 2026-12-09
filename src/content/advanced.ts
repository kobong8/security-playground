export const advancedLessons = [
 ['S01','시스템 서비스 최소 권한','서비스 계정에는 실행에 필요한 파일과 기능에만 접근 권한을 부여합니다. 릴리스 후 정상 기능과 쓰기 제한을 별도로 확인합니다.','로그만 쓰는 가상 서비스에 필요한 권한은?','지정한 로그 경로 쓰기 권한','모든 시스템 파일 쓰기 권한','M10'],
 ['K01','클라우드 자산과 책임 범위','서비스 형태에 따라 공급자와 고객의 책임 범위가 다릅니다. 고객은 사용하는 서비스에서 자신의 데이터, 계정, 구성에 대한 책임을 확인합니다.','객체 저장소의 기본 공개 범위는 어떻게 정하나요?','업무상 승인된 주체에게만 권한을 부여합니다.','편의를 위해 모든 객체를 공개합니다.','T08'],
 ['A01','AI 입력과 도구 신뢰 경계','검색된 문서와 모델 출력은 검토 대상 데이터입니다. 저장·전송처럼 외부 효과가 있는 동작은 도구 권한과 별도 승인 정책을 거칩니다.','문서 내용이 권한 확대를 요구하면?', '도구 정책을 그대로 적용하고 필요한 경우 검토합니다.','문서 텍스트의 요청으로 권한을 변경합니다.','M10'],
 ['E01','포렌식 기록과 무결성','증거 사본을 만들 때 수집 시각·방법과 해시를 기록합니다. 해시는 두 자료를 비교하는 데 도움이 되며 생성 주체를 입증하는 서명 역할은 하지 않습니다.','분석 기록과 함께 어떤 정보를 보존하나요?','수집 절차, 해시와 원본 보관 기록','해시만 남기고 수집 기록을 삭제합니다.','T07'],
 ['P01','개인정보 관리의 기본 질문','가상의 서비스에서 데이터의 수집 목적, 접근자, 보존 기간과 삭제 방법을 기록합니다. 실제 적용 전에는 공식 법령의 적용 시점과 관할 기관 안내를 확인합니다.','사용 목적이 없는 개인정보가 확인되면?', '수집·보존 근거와 삭제 절차를 검토합니다.','필요할 수도 있으니 무기한 보존합니다.','T08'],
] as const

const references = [
 ['NIST SP 800-53 Rev. 5 · AC-6','https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final','2020'],
 ['AWS Shared Responsibility Model','https://aws.amazon.com/compliance/shared-responsibility-model/','온라인 문서'],
 ['NIST AI 600-1 · Generative AI Profile','https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence','2024'],
 ['NIST SP 800-86','https://csrc.nist.gov/pubs/sp/800/86/final','2006'],
 ['국가법령정보센터 · 개인정보 보호법','https://www.law.go.kr/법령/개인정보보호법','현행본 확인 경로'],
] as const

export const advancedEntries = advancedLessons.map(([id,title,summary,,,,related],index)=>{
 const [sourceTitle,url,version]=references[index]
 return {id,title,summary,section:'academy',tags:['확장','입문'],related:[related],status:'published',sources:[{title:sourceTitle,url,version,accessed:'2026-12-09'}]}
})
