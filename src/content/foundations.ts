export const foundationEntries = [
  {
    id: 'L12', title: '보안관제 콘솔 · 방어 훈련',
    summary: '합성 로그에서 증거를 찾아 의심 작업을 격리하고 정상 업무가 유지되는지 확인합니다.',
    section: 'playground', category: '사고 대응', tags: ['방어 훈련', '가상 콘솔'],
    sources: [{ title: 'NIST SP 800-61 Rev. 3 · Incident Response Recommendations', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', version: '2025', accessed: '2026-12-13' }],
    related: ['I02', 'E02', 'I01'], status: 'published',
  },

  {
    id: 'L11', title: 'DES·3DES와 ATM 호환성',
    summary: '키를 바꾸며 EDE의 상쇄를 관찰하고 가상 은행의 기존 ATM과 교체된 ATM을 비교합니다.',
    section: 'playground', tags: ['암호학', '교육 모형', '레거시 호환성'],
    sources: [
      { title: 'NIST FIPS 46-3 · 폐지된 역사 자료', url: 'https://csrc.nist.gov/pubs/fips/46-3/final', version: '1999', accessed: '2026-12-10' },
      { title: 'NIST SP 800-67 Rev. 2 · 철회된 역사 자료', url: 'https://csrc.nist.gov/pubs/sp/800/67/r2/final', version: '2017', accessed: '2026-12-10' },
    ],
    related: ['C04', 'L02'], status: 'published',
  },

  {
    "id": "L01",
    "title": "XOR 왕복",
    "summary": "비트 스위치로 원하는 결과를 만든 뒤 같은 마스크로 복원합니다.",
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
    "summary": "두 시작값을 고르고 세 라운드를 진행하거나 되감아 왼쪽과 오른쪽 값을 추적합니다.",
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
    "summary": "두 문장의 SHA-256 또는 HMAC-SHA-256을 계산해 달라진 자리를 나란히 비교합니다.",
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
    "summary": "가상 DNS 서버 주소를 바꾸고 캐시 만료 전후에 반환되는 주소를 비교합니다.",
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
    "summary": "네 장의 가상 인증서를 조사하고 발급자, 접속 이름, 만료일을 근거로 판정합니다.",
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
