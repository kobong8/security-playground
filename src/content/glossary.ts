const vocabulary = [
  ['CIA','Confidentiality, Integrity, Availability','기밀성·무결성·가용성','인가된 사람만 읽고, 올바른 변경만 반영되며, 필요한 때 서비스를 이용할 수 있어야 한다는 세 가지 보안 목표.','F01'],
  ['', 'Confidentiality', '기밀성', '정보를 볼 수 있는 범위를 지키는 성질. 학생이 자신의 성적표만 읽게 제한하는 것이 한 예입니다.', 'F01'],
  ['', 'Integrity', '무결성', '정보가 승인 없이 바뀌거나 손상되지 않게 보호하는 성질. 성적표의 변경 권한과 변경 이력을 점검할 수 있습니다.', 'F01'],
  ['', 'Availability', '가용성', '권한을 가진 사람이 필요한 때 정보나 서비스를 이용할 수 있는 성질. 백업으로 서비스를 복구하고 조회를 확인하는 것이 한 예입니다.', 'F01'],
  ['AAD', 'Additional Authenticated Data', '연관 데이터', '암호화하지 않아도 인증 태그의 검증 범위에 들어가는 자료. 메시지 형식 번호처럼 수신자가 먼저 읽어야 하는 값을 넣을 수 있습니다.', 'C07'],
  ['', 'Authentication Tag', '인증 태그', '공유 키로 계산하며, 받은 암호문이나 연관 데이터가 변경됐는지 확인하는 값. AES-GCM에서는 검증에 실패한 평문을 사용하지 않습니다.', 'C07'],
  ['AuthN','Authentication','인증','요청자가 누구인지 확인하는 과정. 로그인이나 다중 인증이 대표적인 예입니다.','F02'],
  ['AuthZ','Authorization','인가','확인된 사용자가 특정 기능이나 데이터에 접근해도 되는지 판단하는 과정.','F02'],
  ['MFA','Multi-Factor Authentication','다중 인증','비밀번호 같은 지식과 보안 키 같은 소유 등 서로 다른 유형의 증거를 조합해 신원을 확인하는 방식.','I02'],
  ['RBAC','Role-Based Access Control','역할 기반 접근 제어','사용자에게 직접 모든 권한을 부여하는 대신 업무 역할에 권한을 연결하는 방식.','W06'],
  ['IAM','Identity and Access Management','신원 및 접근 관리','계정과 역할을 만들고 서비스나 데이터에 대한 접근 권한을 부여·검토·회수하는 체계.','K01'],
  ['XOR','Exclusive OR','배타적 논리합','두 비트가 서로 다를 때만 결과가 1이 되는 연산. 같은 마스크를 두 번 적용하면 처음 값이 돌아옵니다.','L01'],
  ['OTP','One-Time Pad','일회용 패드','메시지와 같은 길이의 균일한 무작위 비밀 키를 단 한 번만 사용하는 암호 방식. 일회용 비밀번호도 OTP로 약칭합니다.','C02'],
  ['OTP','One-Time Password','일회용 비밀번호','한 번의 인증에 사용하는 임시 비밀번호. 일회용 패드(One-Time Pad)와는 용도가 다릅니다.','I02'],
  ['SPN','Substitution–Permutation Network','치환·순열 네트워크','비트 묶음의 값을 치환하고 위치를 재배열하는 과정을 반복하는 블록 암호 구조.','L02'],
  ['DES','Data Encryption Standard','데이터 암호화 표준','현대 기준에 적합하지 않은 레거시 블록 암호. 기존 사용 위치와 전환 경로를 확인할 때 접할 수 있습니다.','C04'],
  ['3DES','Triple Data Encryption Standard','삼중 DES','DES 연산을 여러 번 조합한 레거시 방식. 새 시스템에서는 현대 표준을 사용합니다.','C04'],
  ['AES','Advanced Encryption Standard','고급 암호화 표준','128비트 블록에 작동하는 대칭키 암호 표준. 사용하는 키 길이는 128·192·256비트 중 하나입니다.','C05'],
  ['ECB','Electronic Codebook','전자 코드북','각 블록을 독립적으로 처리하는 방식. 같은 키로 동일한 평문 블록을 처리하면 암호문도 같습니다.','C06'],
  ['CBC','Cipher Block Chaining','암호 블록 연결','첫 블록은 IV, 이후 블록은 직전 암호문과 평문을 XOR한 뒤 암호화하는 방식. 자체 인증 기능이 없습니다.','C06'],
  ['CFB','Cipher Feedback','암호 피드백','직전 암호문을 다음 키스트림 생성에 되먹이는 블록 암호 운영 모드.','C07'],
  ['OFB','Output Feedback','출력 피드백','블록 암호의 이전 출력을 되먹여 데이터와 별도로 키스트림을 생성하는 모드.','C07'],
  ['CTR','Counter Mode','카운터 모드','카운터 값을 암호화해 키스트림을 만드는 방식. 같은 키에서 카운터 입력이 반복되지 않아야 합니다.','C07'],
  ['GCM','Galois/Counter Mode','갈루아·카운터 모드','암호화와 인증 태그 생성을 결합한 운영 모드. 검증에 실패한 데이터는 사용하지 않습니다.','C07'],
  ['AEAD','Authenticated Encryption with Associated Data','연관 데이터가 있는 인증 암호화','내용을 암호화하면서 무결성을 검증하고, 함께 제공한 공개 메타데이터도 인증에 포함하는 방식.','C07'],
  ['IV','Initialization Vector','초기화 벡터','암호화의 첫 상태를 정하는 값. 필요한 무작위성이나 고유성은 운영 모드에 따라 달라집니다.','C06'],
  ['Nonce','Number Used Once','논스','정해진 범위에서 한 번씩 사용하는 값. 예를 들어 GCM에서는 같은 키로 논스를 반복하지 않습니다.','C07'],
  ['Salt','Salt','솔트','같은 비밀번호라도 계정별로 다른 계산 결과가 나오도록 추가하는 일반적으로 공개 가능한 고유 입력.','C08'],
  ['KDF','Key Derivation Function','키 유도 함수','입력 비밀에서 목적에 맞는 키를 만드는 함수. 비밀번호 저장에는 비용을 조절할 수 있는 전용 KDF를 사용합니다.','C08'],
  ['SHA','Secure Hash Algorithm','안전 해시 알고리즘','임의 길이 데이터를 고정 길이 요약으로 계산하는 알고리즘 계열. 복호화 기능을 제공하지 않습니다.','T02'],
  ['MAC','Message Authentication Code','메시지 인증 코드','공유 비밀을 사용해 메시지의 무결성과 인증 여부를 확인하는 값. 네트워크 MAC 주소와는 별개입니다.','C09'],
  ['HMAC','Hash-based Message Authentication Code','해시 기반 메시지 인증 코드','표준 해시 알고리즘과 공유 비밀을 조합해 메시지 인증 코드를 만드는 방식.','L04'],
  ['PKI','Public Key Infrastructure','공개키 기반 구조','공개키를 신원에 연결하기 위해 인증서를 발급·검증·폐기하는 제도와 기술.','C10'],
  ['TLS','Transport Layer Security','전송 계층 보안','네트워크 연결에서 서버를 인증하고 전송되는 데이터의 기밀성과 무결성을 보호하는 프로토콜.','L07'],
  ['CA','Certificate Authority','인증 기관','공개키와 신원의 연결을 확인하고 인증서에 서명하는 기관.','L07'],
  ['OSI','Open Systems Interconnection','개방형 시스템 상호 연결','네트워크의 기능을 일곱 계층으로 나눠 이해하는 참조 모델.','N01'],
  ['IP','Internet Protocol','인터넷 프로토콜','출발지와 목적지 주소를 사용해 패킷을 네트워크 사이로 전달하는 프로토콜.','N02'],
  ['CIDR','Classless Inter-Domain Routing','클래스 없는 도메인 간 라우팅','주소 뒤의 /숫자로 네트워크 접두사 길이를 나타내는 주소 표현 및 라우팅 방식.','T04'],
  ['NAT','Network Address Translation','네트워크 주소 변환','네트워크 경계를 지나는 패킷의 주소를 변환하는 기능. 접근 제어 정책과는 구분합니다.','N02'],
  ['TCP','Transmission Control Protocol','전송 제어 프로토콜','연결을 수립하고 순서가 보장되는 바이트 스트림을 제공하는 전송 계층 프로토콜.','L05'],
  ['UDP','User Datagram Protocol','사용자 데이터그램 프로토콜','연결 수립 없이 개별 데이터그램을 전달하는 전송 계층 프로토콜.','N03'],
  ['ICMP','Internet Control Message Protocol','인터넷 제어 메시지 프로토콜','네트워크 통신의 오류와 전달 상태 같은 제어 정보를 나타내는 프로토콜.','N03'],
  ['DNS','Domain Name System','도메인 이름 시스템','도메인 이름을 IP 주소 등 여러 종류의 레코드와 연결하는 분산 시스템.','L06'],
  ['ARP','Address Resolution Protocol','주소 결정 프로토콜','로컬 네트워크의 IPv4 주소를 링크 계층 주소와 연결하는 프로토콜.','L06'],
  ['TTL','Time to Live','유효 수명','DNS에서 캐시를 재사용할 수 있는 시간. IP에서는 패킷의 전달 범위를 제한하는 필드를 가리킵니다.','L06'],
  ['DoS','Denial of Service','서비스 거부','정상 사용자가 서비스를 쓰기 어려워지는 상황. DDoS는 여러 출처에서 발생하는 분산 형태입니다.','N05'],
  ['IDS','Intrusion Detection System','침입 탐지 시스템','정책이나 관찰 기준에 맞는 이상 활동을 찾아 알림을 만드는 시스템.','N06'],
  ['IPS','Intrusion Prevention System','침입 방지 시스템','탐지 조건에 맞는 트래픽을 차단할 수 있는 방어 시스템.','N06'],
  ['WAF','Web Application Firewall','웹 애플리케이션 방화벽','HTTP 요청·응답을 정책으로 검사해 웹 서비스 앞에서 위험을 줄이는 도구.','N06'],
  ['HTTP','Hypertext Transfer Protocol','하이퍼텍스트 전송 프로토콜','브라우저와 서버가 요청과 응답을 교환하는 애플리케이션 프로토콜.','W01'],
  ['SOP','Same-Origin Policy','동일 출처 정책','브라우저가 다른 출처의 데이터를 임의로 읽지 못하도록 제한하는 기본 정책. 출처는 프로토콜·호스트·포트 조합입니다.','W02'],
  ['CORS','Cross-Origin Resource Sharing','교차 출처 리소스 공유','서버가 다른 출처의 브라우저 코드에 응답 읽기를 허용할 수 있게 하는 HTTP 정책.','W02'],
  ['CSP','Content Security Policy','콘텐츠 보안 정책','문서의 스크립트, 스타일 등 리소스의 허용 출처와 로드 방식을 브라우저에 지시하는 정책.','W02'],
  ['XSS','Cross-Site Scripting','교차 사이트 스크립팅','신뢰하지 않는 데이터가 페이지에서 실행 코드로 해석되는 위험. 출력할 문맥에 맞게 데이터를 처리합니다.','W03'],
  ['SQL','Structured Query Language','구조화 질의 언어','관계형 데이터의 조회와 변경을 표현하는 언어. 입력값은 쿼리 구조와 분리해 전달합니다.','W04'],
  ['CSRF','Cross-Site Request Forgery','교차 사이트 요청 위조','브라우저에 이미 있는 인증 상태를 이용해 의도하지 않은 요청이 처리될 위험.','W05'],
  ['IDOR','Insecure Direct Object Reference','안전하지 않은 직접 객체 참조','서버가 요청된 객체의 권한을 충분히 확인하지 않아 다른 사람의 자료에 접근할 위험.','W06'],
  ['JWT','JSON Web Token','JSON 웹 토큰','클레임을 전달하는 토큰 형식. 디코딩으로 내용을 읽는 것과 서명·클레임의 신뢰성을 검증하는 것은 별개입니다.','T03'],
  ['OAuth','Open Authorization','접근 권한 위임','사용자의 자격증명을 앱에 직접 전달하지 않고 정해진 범위의 접근 권한을 위임하는 표준 프레임워크.','W07'],
  ['OIDC','OpenID Connect','오픈아이디 커넥트','OAuth 2.0 위에서 로그인한 사용자의 신원을 확인하기 위한 인증 계층.','W07'],
  ['SAST','Static Application Security Testing','정적 애플리케이션 보안 테스트','실행 전 소스나 바이트코드를 분석해 보안상 검토할 지점을 찾는 방법.','D01'],
  ['DAST','Dynamic Application Security Testing','동적 애플리케이션 보안 테스트','허가받은 실행 환경의 동작을 관찰해 보안 요구사항을 확인하는 방법.','D01'],
  ['SCA','Software Composition Analysis','소프트웨어 구성 분석','패키지와 종속성을 식별해 버전, 라이선스, 알려진 위험을 검토하는 방법.','D01'],
  ['SBOM','Software Bill of Materials','소프트웨어 자재 명세서','빌드나 제품에 포함된 구성요소와 관계를 추적하기 위한 목록.','D02'],
  ['CVE','Common Vulnerabilities and Exposures','공개 취약점 식별 체계','공개적으로 알려진 개별 취약점을 참조할 수 있게 식별자를 부여하는 체계.','D02'],
  ['CWE','Common Weakness Enumeration','공통 약점 열거','소프트웨어와 하드웨어에서 반복적으로 나타나는 약점 유형의 목록.','D02'],
  ['CVSS','Common Vulnerability Scoring System','공통 취약점 점수 체계','취약점의 기술적 심각도를 표준 메트릭으로 나타내는 체계. 조직별 실제 위험을 단독으로 결정하지 않습니다.','T06'],
  ['CI/CD','Continuous Integration / Continuous Delivery or Deployment','지속적 통합·제공 또는 배포','코드 변경을 반복적으로 통합하고 검증하며, 배포 가능한 결과물을 일관되게 만드는 과정.','D03'],
  ['STRIDE','Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege','위협 분류 모델','스푸핑·변조·부인·정보 공개·서비스 거부·권한 상승의 여섯 관점으로 설계를 검토하는 틀.','T08'],
] as const

export const glossary = vocabulary.map(([short,full,ko,definition,related])=>({short,full,ko,definition,related}))
const normalize = (value:string) => value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
export function searchTerms(query:string) {
  const terms=query.trim().split(/\s+/).map(normalize).filter(Boolean)
  if(!terms.length) return []
  const exact=normalize(query)
  return glossary.map(term=>{
    const names=[term.short,term.full,term.ko].map(normalize)
    const definition=normalize(term.definition)
    const matches=terms.every(word=>names.some(name=>name.includes(word)) || definition.includes(word))
    const rank=names[0]===exact?0:names.includes(exact)?1:names.some(name=>name.startsWith(exact))?2:3
    return {term,matches,rank}
  }).filter(result=>result.matches).sort((a,b)=>a.rank-b.rank).map(result=>result.term)
}

export type GlossaryOrder = 'ko' | 'en'
const initials = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const collators = {
  ko: new Intl.Collator('ko', { numeric: true }),
  en: new Intl.Collator('en', { numeric: true }),
}

export function termIndex(term: typeof glossary[number], order: GlossaryOrder) {
  const first = (order === 'ko' ? term.ko : term.short || term.full).normalize('NFC').trim()[0] ?? ''
  const code = first.charCodeAt(0)
  if (order === 'ko' && code >= 0xac00 && code <= 0xd7a3) {
    return initials[Math.floor((code - 0xac00) / 588)]
  }
  if (/^[0-9]$/.test(first)) return '0–9'
  return /^[a-z]$/i.test(first) ? first.toUpperCase() : '기타'
}

export function glossarySections(terms: typeof glossary, order: GlossaryOrder) {
  const collator = collators[order]
  const name = (term: typeof glossary[number]) => order === 'ko' ? term.ko : term.short || term.full
  const sorted = [...terms].sort((a, b) => collator.compare(name(a), name(b)) || collator.compare(a.full, b.full))
  const groups = new Map<string, typeof glossary>()
  for (const term of sorted) {
    const label = termIndex(term, order)
    const entries = groups.get(label)
    if (entries) entries.push(term)
    else groups.set(label, [term])
  }
  const keys = order === 'ko' ? [...initials, ...latin, '0–9', '기타'] : ['0–9', ...latin, '기타']
  return keys.flatMap(label => {
    const entries = groups.get(label)
    return entries ? [{ label, entries }] : []
  })
}
