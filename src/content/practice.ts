const nist = ['NIST SP 800-218 · Secure Software Development Framework','https://csrc.nist.gov/pubs/sp/800/218/final','1.1'] as const
export const practiceLessons = [
 ['D01','SAST·DAST·SCA와 판정','정적 분석은 소스와 바이트코드, 동적 분석은 동작 중 시스템, 구성 분석은 외부 구성요소에 초점을 둡니다. 단일 탐지 결과를 최종 판정으로 사용하지 않습니다.','정적 분석 알림이 올라오면?', '코드와 설정, 실제 영향 범위를 함께 확인합니다.','모든 알림을 자동으로 확정합니다.','M04'],
 ['D02','CVE·CWE·CVSS·SBOM','CVE는 공개 취약점 식별자, CWE는 약점 유형, CVSS는 심각도 표현 체계입니다. SBOM은 소프트웨어 구성 요소 목록입니다.','CVSS 기본 점수만으로 조직의 우선순위를 확정하나요?', '자산 노출과 영향 및 운영 맥락을 함께 평가합니다.','점수만으로 확정합니다.','T06'],
 ['D03','CI/CD와 공급망','빌드 권한을 줄이고 의존성을 고정합니다. 결과물의 출처와 승인된 배포를 확인합니다.','배포에 필요한 권한은 어디에 부여하나요?', '배포 작업에만 좁게 부여합니다.','테스트·문서 작업에도 공유합니다.','M08'],
] as const
export const tools = [
 ['T02','SHA-256·512 해시','고정 방식으로 UTF-8 텍스트의 해시를 계산합니다. 비밀번호를 범용 해시 한 번으로 저장하지 마세요.','abc',['NIST FIPS 180-4','https://csrc.nist.gov/pubs/fips/180-4/upd1/final','2015']],
 ['T03','JWT 구조 보기','헤더와 페이로드를 읽습니다. 서명과 클레임은 검증하지 않습니다. 실제 토큰을 붙여넣지 마세요.','eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.ZGVtbw',['RFC 7519','https://www.rfc-editor.org/rfc/rfc7519.html','2015']],
 ['T04','IPv4 CIDR 계산기','네트워크 경계와 호스트 범위를 계산합니다. /31은 점대점 링크 기준입니다.','192.0.2.13/28',['RFC 4632 / RFC 3021','https://www.rfc-editor.org/rfc/rfc3021.html','2000']],
 ['T05','응답 헤더 체크리스트','붙여넣은 헤더 이름을 확인합니다. 결과는 보안 정책 검토의 시작점입니다.','Content-Type: text/plain\nX-Content-Type-Options: nosniff',['OWASP HTTP Headers Cheat Sheet','https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html','온라인 문서']],
 ['T06','CVSS v3.1 기본 점수','FIRST CVSS v3.1 기본 메트릭을 계산합니다. 환경·시간 점수는 별도 평가 대상입니다.','CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',['FIRST CVSS v3.1 Specification','https://www.first.org/cvss/v3.1/specification-document','3.1']],
 ['T07','합성 로그 타임라인','ISO UTC 타임스탬프가 붙은 로그를 시간순으로 정렬합니다.','2026-12-09T09:04:00Z EXPORT_REQUEST\n2026-12-09T09:02:00Z LOGIN_FAILED',nist],
 ['T08','STRIDE 검토표','가상의 자산과 보호할 경계를 기록하고 여섯 범주의 검토 질문을 확인합니다.','가상 주문 API / 고객 영역과 운영자 영역 경계',['Microsoft Threat Modeling Tool threats','https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats','온라인 문서']],
] as const
export const cases = [
 ['I03','WannaCry 대응','2017-05-12','2017-05-12','랜섬웨어 확산으로 조직의 업무가 중단됐습니다.','지원되는 시스템의 보안 업데이트와 분리된 백업 복원을 확인합니다.',['Microsoft MSRC 업데이트 안내','https://msrc.microsoft.com/update-guide/vulnerability/CVE-2017-0144','2017']],
 ['I04','Equifax 개인정보 침해','2017년','2017-09-07','FTC는 개인정보 침해와 관련한 조사 및 합의를 발표했습니다.','민감 데이터의 보존 범위와 보안 패치 관리, 탐지 후 대응 기록을 확인합니다.',['FTC Equifax 합의 안내','https://www.ftc.gov/enforcement/refunds/equifax-data-breach-settlement','2019']],
 ['I05','SolarWinds 공급망 대응','2020년','2020-12-13','CISA는 영향을 받는 조직을 대상으로 지침을 발행했습니다.','빌드와 릴리스의 신뢰 근거 및 외부 구성요소의 사고 대응 계획을 점검합니다.',['CISA Emergency Directive 21-01','https://www.cisa.gov/news-events/directives/ed-21-01-mitigate-solarwinds-orion-code-compromise','2020']],
 ['I06','Log4j 공개와 대응','2021년','2021-12-10','널리 사용되는 라이브러리의 취약점 공개로 여러 조직에서 영향 범위 확인이 필요했습니다.','전이 종속성을 포함한 자산 목록을 작성하고 수정 버전 적용을 검증합니다.',['Apache Logging Services 보안 안내','https://logging.apache.org/log4j/2.x/security.html','CVE-2021-44228']],
 ['I07','MOVEit Transfer 대응','2023년','2023-05-31','Progress는 MOVEit Transfer 관련 보안 업데이트와 대응 절차를 공개했습니다.','외부 노출 서비스의 패치, 데이터 접근 기록, 복구 후 징후 모니터링을 확인합니다.',['Progress MOVEit Transfer 공식 공지','https://community.progress.com/s/article/MOVEit-Transfer-Critical-Vulnerability-31May2023','2023']],
] as const
const source = ([title,url,version]: readonly [string,string,string])=>[{title,url,version,accessed:'2026-12-09'}]
export const practiceEntries = [
 ...practiceLessons.map(([id,title,summary,,,,related])=>({id,title,summary,section:'academy',related:[related],tags:['DevSecOps'],sources:source(nist),status:'published'})),
 ...tools.map(([id,title,summary,,reference])=>({id,title,summary,section:'toolkit',related:[],tags:['브라우저 로컬'],sources:source(reference),status:'published'})),
 ...cases.map(([id,title,,,summary,,reference])=>({id,title,summary,section:'incidents',related:['D03'],tags:[id==='I06'?'취약점 공개':'공식 자료'],sources:source(reference),status:'published'})),
]
