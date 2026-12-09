const nist = ['NIST FIPS 197', 'https://csrc.nist.gov/publications/detail/fips/197/final', '2023'] as const
const tcp = ['RFC 9293 §3', 'https://www.rfc-editor.org/rfc/rfc9293.html', '2022'] as const
export const foundations = [
  ['C01','인코딩·암호화·해시','인코딩은 표현을 바꾸고, 암호화는 키로 기밀성을 제공하며, 해시는 메시지의 요약값을 계산합니다.','문자열을 전송 형식으로 변환하려면?', '인코딩', '암호화', 'L01'],
  ['C02','XOR와 일회용 패드','같은 비트열을 XOR 두 번 하면 원래 입력이 돌아옵니다. 일회용 패드는 메시지 길이만큼 균일하게 무작위인 비밀 키를 한 번만 사용합니다.','일회용 패드의 키를 재사용해도 되나요?', '재사용하면 안 됩니다.', '같은 길이의 메시지에는 재사용합니다.', 'L01'],
  ['C03','Feistel과 SPN','Feistel 구조는 블록을 둘로 나누고 한쪽의 함수 출력을 다른 쪽과 XOR합니다. SPN은 치환과 순열 계층을 조합합니다.','Feistel 라운드에서 한쪽에 결합하는 연산은?', 'XOR', 'Base64', 'L02'],
  ['C04','DES와 3DES','DES와 3DES는 레거시 블록 암호입니다. 기존 시스템의 의존성을 조사하고 현대 표준으로 전환 계획을 세웁니다.','신규 암호 시스템을 설계할 때 적절한 접근은?', '현재 승인된 표준을 선택합니다.', '레거시 호환성을 이유로 DES를 기본값으로 정합니다.', 'L02'],
  ['C05','AES와 블록 암호','AES의 블록 길이는 128비트입니다. 키 길이는 128, 192 또는 256비트이며 운영 모드는 별도로 선택합니다.','AES의 블록 길이는?', '128비트', '키 길이와 항상 같다', 'L03'],
  ['C07','CFB·OFB·CTR·GCM','CFB·OFB·CTR은 블록 암호를 스트림처럼 사용합니다. GCM은 암호화와 인증을 결합하며 같은 키 아래 nonce 중복을 피해야 합니다.','GCM 복호화 중 인증이 실패하면?', '평문을 내보내지 않습니다.', '경고만 표시하고 평문을 사용합니다.', 'L03'],
  ['C08','해시와 Salt·KDF','비밀번호 보관에는 고유 salt와 적절한 비용 설정을 가진 비밀번호 KDF를 사용합니다. 빠른 범용 해시 한 번으로 대체하지 않습니다.','여러 계정에 같은 비밀번호가 있더라도 저장값을 다르게 만드는 입력은?', '계정별 고유 salt', '고정된 사이트 이름', 'L04'],
  ['C09','MAC과 전자서명','MAC은 공유 비밀로 무결성과 출처를 확인합니다. 전자서명은 개인키로 생성하고 공개키로 검증할 수 있습니다.','검증자가 서명 생성 비밀을 공유할 필요가 없는 방식은?', '전자서명', '공유 키 MAC', 'L04'],
  ['C10','PKI와 TLS','TLS 서버 인증에는 인증서 체인, 유효 기간, 접속 호스트와 인증서 식별자의 일치 확인이 필요합니다.','신뢰 체인이 맞지만 접속 호스트가 다르면?', '서버 인증에 실패합니다.', '체인이 맞으므로 연결을 승인합니다.', 'L07'],
  ['N01','OSI와 TCP/IP','네트워크 계층은 주소와 경로를 처리하고, 전송 계층은 애플리케이션 간 통신의 특성을 정의합니다.','TCP 연결 상태를 다루는 계층은?', '전송 계층', '물리 계층', 'L05'],
  ['N02','IP·CIDR·NAT','CIDR 접두사 길이는 주소 중 네트워크를 나타내는 앞쪽 비트 수입니다. NAT는 주소를 변환하며 접근제어 정책과 역할이 다릅니다.','/24가 뜻하는 것은?', '접두사 24비트', '호스트 주소 24개', 'L06'],
  ['N03','TCP·UDP·ICMP','TCP는 연결 상태와 바이트 스트림을 제공하고, UDP는 데이터그램을 전달합니다. ICMP는 상태 및 오류 정보 전달에 쓰입니다.','연결 수립 단계가 있는 프로토콜은?', 'TCP', 'UDP', 'L05'],
  ['N04','DNS와 ARP','DNS는 도메인과 레코드를, ARP는 로컬 링크의 IPv4 주소와 링크 계층 주소를 연결합니다.','DNS 캐시의 TTL이 만료되면?', '기존 값을 재사용하기 전에 새로 조회합니다.', '기존 값을 무기한 사용합니다.', 'L06'],
  ['N05','서비스 가용성과 자원 고갈','서비스가 처리할 수 있는 양보다 작업이 많이 들어오면 대기 시간이 늘어납니다. 큐와 처리 예산을 제한하고 정상 작업의 가용성을 검증합니다.','대기열이 계속 늘어날 때 우선 검토할 것은?', '큐 제한과 정상 작업 처리량', '대기열을 무제한으로 늘리기', 'L08'],
  ['N06','방화벽·IDS·IPS·WAF','방화벽은 정책으로 통신을 허용하거나 거부합니다. IDS는 탐지, IPS는 차단, WAF는 웹 요청에 특화된 보호에 초점을 둡니다.','명시적 허용 규칙이 없는 요청의 기본 정책은?', '기본 거부', '항상 허용', 'L08'],
] as const
export const miniLabs = [
  ['L01','XOR 왕복','8비트 값에 같은 마스크를 두 번 적용하면 원래 값으로 돌아옵니다.', '두 번 적용한다', '한 번만 적용한다'],
  ['L02','Feistel 라운드','교육용 4비트 절반 블록을 라운드에 통과시켜 좌우가 어떻게 달라지는지 확인합니다.', '라운드 함수를 결합한다', '입력을 그대로 둔다'],
  ['L04','SHA-256 확인','고정 예제의 SHA-256을 표준 API로 계산합니다. 해시는 역변환을 제공하지 않습니다.', '해시를 계산한다', '해시 복호화를 선택한다'],
  ['L05','TCP 연결 상태','가상 연결에서 SYN → SYN-ACK → ACK 순서를 확인합니다. 실제 패킷은 전송하지 않습니다.', '정상 순서를 선택한다', 'SYN 다음에 즉시 ACK를 선택한다'],
  ['L06','DNS 캐시 만료','가상 레코드는 TTL이 남아 있을 때 재사용하고 만료 후에는 새로 확인합니다.', '만료 여부를 확인한다', '항상 캐시를 재사용한다'],
  ['L07','인증서 판단','가상 인증서의 신뢰, 호스트, 만료 상태를 각각 확인합니다.', '모든 조건을 확인한다', '호스트 비교를 생략한다'],
  ['L08','정상 요청 보호','고정된 가상 서비스의 대기열에 한도를 두고 기본 거부 정책을 확인합니다.', '큐 한도와 정책을 적용한다', '대기열과 접근을 제한하지 않는다'],
] as const
const references: Record<string, readonly [string,string,string]> = {
  C01:['RFC 4648 §4','https://www.rfc-editor.org/rfc/rfc4648.html','2006'],
  C02:['Handbook of Applied Cryptography §6.1','https://cacr.uwaterloo.ca/hac/about/chap6.pdf','1996'],
  C03:['Handbook of Applied Cryptography §7.3','https://cacr.uwaterloo.ca/hac/about/chap7.pdf','1996'],
  C04:['NIST SP 800-131A Rev. 2','https://csrc.nist.gov/pubs/sp/800/131/a/r2/final','2019'],
  C07:['NIST SP 800-38D','https://csrc.nist.gov/pubs/sp/800/38/d/final','2007'],
  C08:['NIST SP 800-63B-4','https://pages.nist.gov/800-63-4/sp800-63b.html','2025'],
  C09:['NIST FIPS 186-5','https://csrc.nist.gov/pubs/fips/186-5/final','2023'],
  C10:['RFC 9525','https://www.rfc-editor.org/rfc/rfc9525.html','2023'],
  N02:['RFC 4632','https://www.rfc-editor.org/rfc/rfc4632.html','2006'],
  N04:['RFC 1035','https://www.rfc-editor.org/rfc/rfc1035.html','1987'],
  N05:['NIST SP 800-53 Rev. 5 · SC-5','https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final','2020'],
  N06:['NIST SP 800-41 Rev. 1','https://csrc.nist.gov/pubs/sp/800/41/r1/final','2009'],
  L04:['NIST FIPS 180-4','https://csrc.nist.gov/pubs/fips/180-4/upd1/final','2015'],
}
function cite(id: string) {
  const [title,url,version] = references[id] ?? (id.startsWith('C') ? nist : tcp)
  return [{title,url,version,accessed:'2026-12-09'}]
}
export const foundationEntries = [
  ...foundations.map(([id,title,summary,,,,lab]) => ({
    id,title,summary,section:'academy',tags:[id.startsWith('C') ? '암호학' : '네트워크','기초'],
    sources:cite(id),related:[lab],status:'published',
  })),
  ...miniLabs.map(([id,title,summary]) => ({
    id,title,summary,section:'playground',tags:['교육 모형'],
    sources:cite(id === 'L04' ? id : foundations.find(item=>item[6]===id)?.[0] ?? id),
    related:foundations.filter(item=>item[6]===id).map(item=>item[0]),status:'published',
  })),
]
