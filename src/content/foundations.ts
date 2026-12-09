export const miniLabs = [
  ['L01','XOR 왕복','8비트 값에 같은 마스크를 두 번 적용하면 원래 값으로 돌아옵니다.', '두 번 적용한다', '한 번만 적용한다'],
  ['L02','Feistel 라운드','교육용 4비트 절반 블록을 라운드에 통과시켜 좌우가 어떻게 달라지는지 확인합니다.', '라운드 함수를 결합한다', '입력을 그대로 둔다'],
  ['L04','SHA-256 확인','고정 예제의 SHA-256을 표준 API로 계산합니다. 해시는 역변환을 제공하지 않습니다.', '해시를 계산한다', '해시 복호화를 선택한다'],
  ['L05','TCP 연결 상태','가상 연결에서 SYN → SYN-ACK → ACK 순서를 확인합니다. 실제 패킷은 전송하지 않습니다.', '정상 순서를 선택한다', 'SYN 다음에 즉시 ACK를 선택한다'],
  ['L06','DNS 캐시 만료','가상 레코드는 TTL이 남아 있을 때 재사용하고 만료 후에는 새로 확인합니다.', '만료 여부를 확인한다', '항상 캐시를 재사용한다'],
  ['L07','인증서 판단','가상 인증서의 신뢰, 호스트, 만료 상태를 각각 확인합니다.', '모든 조건을 확인한다', '호스트 비교를 생략한다'],
  ['L08','정상 요청 보호','고정된 가상 서비스의 대기열에 한도를 두고 기본 거부 정책을 확인합니다.', '큐 한도와 정책을 적용한다', '대기열과 접근을 제한하지 않는다'],
] as const
export const foundationEntries = [
  {
    "id": "L01",
    "title": "XOR 왕복",
    "summary": "8비트 값에 같은 마스크를 두 번 적용하면 원래 값으로 돌아옵니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "RFC 4648 §4",
        "url": "https://www.rfc-editor.org/rfc/rfc4648.html",
        "version": "2006",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "C01",
      "C02"
    ],
    "status": "published"
  },
  {
    "id": "L02",
    "title": "Feistel 라운드",
    "summary": "교육용 4비트 절반 블록을 라운드에 통과시켜 좌우가 어떻게 달라지는지 확인합니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "Handbook of Applied Cryptography §7.3",
        "url": "https://cacr.uwaterloo.ca/hac/about/chap7.pdf",
        "version": "1996",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "C03",
      "C04"
    ],
    "status": "published"
  },
  {
    "id": "L04",
    "title": "SHA-256 확인",
    "summary": "고정 예제의 SHA-256을 표준 API로 계산합니다. 해시는 역변환을 제공하지 않습니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "NIST FIPS 180-4",
        "url": "https://csrc.nist.gov/pubs/fips/180-4/upd1/final",
        "version": "2015",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "C08",
      "C09"
    ],
    "status": "published"
  },
  {
    "id": "L05",
    "title": "TCP 연결 상태",
    "summary": "가상 연결에서 SYN → SYN-ACK → ACK 순서를 확인합니다. 실제 패킷은 전송하지 않습니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "RFC 9293 §3",
        "url": "https://www.rfc-editor.org/rfc/rfc9293.html",
        "version": "2022",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "N01",
      "N03"
    ],
    "status": "published"
  },
  {
    "id": "L06",
    "title": "DNS 캐시 만료",
    "summary": "가상 레코드는 TTL이 남아 있을 때 재사용하고 만료 후에는 새로 확인합니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "RFC 4632",
        "url": "https://www.rfc-editor.org/rfc/rfc4632.html",
        "version": "2006",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "N02",
      "N04"
    ],
    "status": "published"
  },
  {
    "id": "L07",
    "title": "인증서 판단",
    "summary": "가상 인증서의 신뢰, 호스트, 만료 상태를 각각 확인합니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "RFC 9525",
        "url": "https://www.rfc-editor.org/rfc/rfc9525.html",
        "version": "2023",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "C10"
    ],
    "status": "published"
  },
  {
    "id": "L08",
    "title": "정상 요청 보호",
    "summary": "고정된 가상 서비스의 대기열에 한도를 두고 기본 거부 정책을 확인합니다.",
    "section": "playground",
    "tags": [
      "교육 모형"
    ],
    "sources": [
      {
        "title": "NIST SP 800-53 Rev. 5 · SC-5",
        "url": "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final",
        "version": "2020",
        "accessed": "2026-12-09"
      }
    ],
    "related": [
      "N05",
      "N06"
    ],
    "status": "published"
  }
]
