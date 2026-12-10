# 전체 학습 커리큘럼 및 콘텐츠 작성 기준

## 전체 범위 (장기 백로그)
| 영역 | 세부 단원 |
|---|---|
| 정보보안 개론 | CIA, 인증/인가/부인방지, 자산/위협/취약점/위험, 보안 모델, 최소 권한, 심층 방어, Zero Trust |
| 암호학 | 샤넌과 OTP, XOR, 대칭/비대칭, Feistel/SPN, DES/3DES, AES, ECB/CBC/CFB/OFB/CTR/GCM, IV/nonce, 해시/Salt/KDF, HMAC, RSA/ECC, DH, 전자서명, PKI, TLS, 키 관리, 양자내성 개론 |
| 네트워크 | OSI/TCP-IP, IPv4/IPv6, 서브넷, ARP, DNS, DHCP, TCP/UDP, ICMP, HTTP, FTP, NAT, 라우팅, 패킷 분석 |
| 네트워크 보안 | 스니핑/스푸핑/MITM 개념, DoS/DDoS/DRDoS, Smurf, 단편화 이슈, 방화벽, IDS/IPS, WAF, VPN, 세그먼트 |
| 시스템 | Linux/Windows 권한, 프로세스, 서비스, 파일시스템, 메모리 보호, 패치, 감사 로그, 하드닝 |
| 웹/API | HTTP/Cookie/Session, SOP/CORS/CSP, XSS, SQLi, CSRF, SSRF, 경로 검증, 파일 업로드, 인증/인가, IDOR/BOLA, OAuth/OIDC, JWT, API rate limit |
| 데이터/개인정보 | DB 권한, 쿼리 안전성, 저장/전송 암호화, 마스킹, 보존/파기, 백업, 개인정보 최소 수집 |
| 악성코드 | 바이러스/웜/트로이목마/랜섬웨어 개념, 행위 탐지, 격리, 안전한 분석 절차 (실행 가능한 샘플 미제공) |
| 클라우드 | IAM, 공유 책임, 네트워크 격리, Secret, 객체 저장소 정책, 감사 로그, 비용/자원 통제 |
| 컨테이너 | 이미지/레지스트리, Dockerfile, root/non-root, capabilities, Kubernetes RBAC, NetworkPolicy, Secret, admission policy |
| DevSecOps | 위협 모델, 보안 요구사항, SAST/DAST/SCA, CVE/CWE/CVSS, SBOM, 공급망, 빌드 서명/증명, CI 권한, 오탐 분석 |
| AI/LLM | Prompt Injection, 데이터 유출, 도구 권한, 신뢰 경계, 승인, 모델/의존성 공급망, 안전한 평가 |
| 포렌식 | 로그/타임라인, 파일 해시, 패킷 메타데이터, 증거 보존, 메모리 분석 개념 |
| 사고 대응 | 준비, 탐지/분석, 격리, 제거, 복구, 교훈, 사고 보고, 모의 훈련 |
| 관리/법규 | 위험 평가, 정책, ISMS-P, 개인정보보호법, 업무 연속성, 감사 (한국 공식 자료 및 시행일 확인 필수) |

## 현재 권장 학습 순서

Academy 목록과 상세 단원의 이전·다음 이동은 같은 순서를 사용한다. 각 과정 안에서는 선수 개념을 먼저 읽는다.

1. 보안의 첫걸음. CIA의 세 목표를 차례로 익힌 뒤 인증·인가, 위협 모델링과 보안 검증으로 이어 간다.
2. 암호학 입문. 인코딩·암호화·해시, XOR와 일회용 패드, AES, ECB/CBC, AES-GCM, 비밀번호 보관과 메시지 인증 순서로 읽는다.
3. 네트워크와 통신 보호. 계층, 주소, 전송과 이름을 배운 뒤 TLS, 서비스 가용성, 방화벽을 다룬다.
4. 웹과 API 보호. HTTP·세션부터 브라우저의 신뢰 정책, 입력과 출력 처리, 객체 권한 및 토큰으로 이어 간다.
5. 운영과 사고 대응. 시스템, 클라우드, 개인정보, 개발 과정, 조사와 포렌식을 연결한다.
6. 블록 암호의 내부 구조. Feistel과 SPN, DES와 3DES를 심화 과정에서 비교한다.

## MVP 단원과 실험 연결
| ID | 제목 | 실험/미션 연결 |
|---|---|---|
| F01 | CIA와 보안 위험 | M01 |
| F02 | 인증과 인가, 최소 권한 | M03 |
| F03 | 위협 모델과 심층 방어 | M10 |
| C01 | 인코딩·암호화·해시 | L01/T01 |
| C02 | XOR, 샤넌, OTP | L01 |
| C03 | Feistel과 SPN | L02 |
| C04 | DES와 3DES | L02 |
| C05 | AES와 블록 암호 | L03 |
| C06 | ECB와 CBC | L03/M04 |
| C07 | AES-GCM과 인증 암호화 | L03/M04 |
| C08 | 해시와 Salt/KDF | L04 |
| C09 | MAC·전자서명·공개키 | L04 |
| C10 | PKI 및 TLS | L07 |
| N01 | OSI와 TCP/IP | L05 |
| N02 | IP/CIDR/NAT | T04 |
| N03 | TCP/UDP/ICMP | L05 |
| N04 | DNS와 ARP | L06 |
| N05 | DoS/DDoS와 자원 고갈 | L08 |
| N06 | Firewall/IDS/IPS/WAF | L08/M05 |
| W01 | HTTP/Cookie/Session | L09/T05 |
| W02 | SOP/CORS/CSP | L09/M06 |
| W03 | XSS 원리와 출력 처리 | L09/M06 |
| W04 | SQL Injection과 매개변수화 | M07 |
| W05 | CSRF와 요청 보호 | L09 |
| W06 | API 접근제어/IDOR | L10/M03 |
| W07 | JWT/OAuth/OIDC 개론 | T03 |
| D01 | SAST/DAST/SCA와 판정 | M04 |
| D02 | CVE/CWE/CVSS/SBOM | T06/M08 |
| D03 | CI/CD와 공급망 | M08 |
| I01 | 인증 로그 및 사고 대응 | M02/M09 |

## 단원 공통 계약
제목·요약·난이도·선수 지식·학습 목표 2~4개·태그·학습 ID·관련 실험/미션·출처·업데이트 날짜를 front matter에 정의한다. 본문 WHY(문제) → WHAT(정의) → HOW(단계별 원리/도식) → LAB(실험과 관찰 질문) → PRACTICE(실제 적용·제약·검증) → CHECK(최소 3문제, 정답 이유 및 오답 이유) → REFERENCES 순서. 영문 용어 병기, 약어 첫 등장 풀어 쓰기. 자격증 기출 원문 무단 복제 금지; 자체 문제 작성. 공식 출제 기준을 확인하기 전 시험 전체 범위 충족 주장 금지.

## 사고 콘텐츠 초기 후보
WannaCry, Equifax, SolarWinds, Log4Shell, MOVEit. 사건별 공식 기관/벤더 자료를 확인한 뒤 게시. 발생일/인지일/공개일 구분, 확인된 영향만 기술. 사고가 아닌 취약점 공개는 별도 유형으로 분류. 미확인 추정은 분리하고 실제 개인 정보·악성코드·공격 실행 절차를 재현하지 않는다. 국내 사례는 KISA/개인정보보호위원회 공식 자료 기반으로 추가.
