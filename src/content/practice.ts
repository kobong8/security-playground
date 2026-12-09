const nist = ['NIST SP 800-218 · Secure Software Development Framework','https://csrc.nist.gov/pubs/sp/800/218/final','1.1'] as const
export const tools = [
 ['T02','SHA-256·512 해시','고정 방식으로 UTF-8 텍스트의 해시를 계산합니다. 비밀번호를 범용 해시 한 번으로 저장하지 마세요.','abc',['NIST FIPS 180-4','https://csrc.nist.gov/pubs/fips/180-4/upd1/final','2015']],
 ['T03','JWT 구조 보기','헤더와 페이로드를 읽습니다. 서명과 클레임은 검증하지 않습니다. 실제 토큰을 붙여넣지 마세요.','eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.ZGVtbw',['RFC 7519','https://www.rfc-editor.org/rfc/rfc7519.html','2015']],
 ['T04','IPv4 CIDR 계산기','네트워크 경계와 호스트 범위를 계산합니다. /31은 점대점 링크 기준입니다.','192.0.2.13/28',['RFC 4632 / RFC 3021','https://www.rfc-editor.org/rfc/rfc3021.html','2000']],
 ['T05','응답 헤더 체크리스트','붙여넣은 헤더 이름을 확인합니다. 결과는 보안 정책 검토의 시작점입니다.','Content-Type: text/plain\nX-Content-Type-Options: nosniff',['OWASP HTTP Headers Cheat Sheet','https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html','온라인 문서']],
 ['T06','CVSS v3.1 기본 점수','FIRST CVSS v3.1 기본 메트릭을 계산합니다. 환경·시간 점수는 별도 평가 대상입니다.','CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',['FIRST CVSS v3.1 Specification','https://www.first.org/cvss/v3.1/specification-document','3.1']],
 ['T07','합성 로그 타임라인','ISO UTC 타임스탬프가 붙은 로그를 시간순으로 정렬합니다.','2026-12-09T09:04:00Z EXPORT_REQUEST\n2026-12-09T09:02:00Z LOGIN_FAILED',nist],
 ['T08','STRIDE 검토표','가상의 자산과 보호할 경계를 기록하고 여섯 범주의 검토 질문을 확인합니다.','가상 주문 API / 고객 영역과 운영자 영역 경계',['Microsoft Threat Modeling Tool threats','https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats','온라인 문서']],
] as const
const source = ([title,url,version]: readonly [string,string,string])=>[{title,url,version,accessed:'2026-12-09'}]
export const practiceEntries = [
 ...tools.map(([id,title,summary,,reference])=>({id,title,summary,section:'toolkit',related:[],tags:['브라우저 로컬'],sources:source(reference),status:'published'})),
]
