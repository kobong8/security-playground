# Phase 0–1 구현 기록

## 구현

- 기존 저장소의 기본 브랜치와 작업 트리를 확인했다. 초기 저장소에는 개발 문서만 있었다.
- React 19, TypeScript strict, Vite 8, HashRouter로 일곱 메뉴와 상세 화면을 연결했다. 실제 base 경로는 `/security-playground/`다.
- Kobong 공개 홈페이지의 한국어 브랜드·탐색 구조를 확인했다. 이 템플릿에는 `UIUX.md`의 MD3 계열 파스텔 계층과 공통 토큰을 적용했다.
- C06 학습, L03 블록 모형과 Web Crypto 검증, M02 합성 로그 조사, I01 가상 사고 예시, T01 UTF-8 Base64, IndexedDB 진도·가져오기·내보내기·삭제를 구현했다. XP는 완료 ID에서 계산한다.
- 콘텐츠는 5개 대표 항목을 타입 검증된 정적 레지스트리로 관리한다. 콘텐츠를 확장할 때 Markdown front matter와 JSON 로더로 옮길 수 있다. Phase 1 화면과 실행 엔진에는 원시 HTML이나 외부 API가 없다.
- 의존성 선택은 UI·라우팅(React/React Router), 런타임 스키마(Zod), IndexedDB(idb), 빌드·테스트(Vite/Vitest/Playwright) 기준이다. 버전은 `package-lock.json`에 고정했다. 빌드 HTML에는 정적 호스팅용 CSP를 삽입했다.

## 확인 경로

| 화면 | 해시 경로 |
| --- | --- |
| 둘러보기 | `#/` |
| CBC 학습 | `#/academy/c06` |
| 블록 암호 실험 | `#/playground/l03` |
| 수상한 로그인 | `#/missions/m02` |
| 사고 분석 예시 | `#/incidents/i01` |
| Base64 | `#/toolkit/t01` |
| 내 진도 | `#/progress` |

`npm ci` 후 `npm run dev`로 실행한다. 로컬 실행과 Windows 명령은 README에 있다. 빌드 검증은 `npm run build` 후 `npm run test:e2e`로 재현할 수 있다. Chromium 바이너리가 별도 설치된 환경에서는 `CHROMIUM_PATH`로 지정할 수 있다.

## 검토 범위

Phase 2 이후 콘텐츠, 실제 사고 자료, GitHub Pages 배포 검증, Firefox·WebKit과 Windows 실환경 검증은 후속 범위다. 본문 가독성과 키보드 경로를 확인했으며 화면 낭독기를 포함한 전체 접근성 감사는 후속 검증에 포함된다.

## 실행 결과

| 검사 | 결과 |
| --- | --- |
| `npm ci`, lint, typecheck, 콘텐츠 검증, build | 통과. 공개 레지스트리 5개, JS gzip 115.35 kB, CSS gzip 3.08 kB |
| Vitest | 5개 통과. 블록 연결, NIST CBC 벡터와 GCM 인증 실패, Base64, 콘텐츠 참조, XP와 저장 스키마 |
| Chromium 156 / Playwright | 3개 통과. 7개 메뉴, 검색, 상세 새로고침, 학습·실험·미션·진도, 재시도 XP, Base64 복사와 입력 비저장 |
| 1440 / 768 / 360px | 수평 넘침 검사 통과. Overview 캡처와 태블릿·모바일 메뉴 Enter/Escape 확인 |
| 대표 색 대비 | 본문 11.56:1, 주 버튼 6.77:1, 대표 카드 본문과 보조 텍스트 5.00–6.38:1 |

스크린샷은 E2E 실행 후 `test-results/` 아래 `overview-1440.png`, `overview-768.png`, `overview-360.png`에 생성된다. Node.js 24.22.3과 npm 11.19.1에서 검증했다. 의존성 설치 시 npm이 esbuild 설치 스크립트 설정 경고를 출력했으며 설치와 빌드는 완료됐다.

작업 트리 변경은 기존 README 수정과 신규 22개 파일로 구성된다. 구현은 `src/`, 검증은 `tests/`와 `scripts/`, 실행 및 정적 빌드 설정은 프로젝트 루트에 있다. 템플릿 검토 후 Phase 2 범위를 진행한다.

## Phase 2 · 암호학과 네트워크

C01–C10, N01–N06 학습 화면과 L01–L08 실험 경로를 연결했다. C06/L03은 기존 대표 실험을 유지한다. 나머지는 한 개의 핵심 확인 질문과 간결한 상태 실험을 제공한다. L02는 Feistel 라운드, L04는 SHA-256, L06은 DNS TTL, L08은 작업 큐 동작을 다룬다. SPN 비교, HMAC 실행, ARP 매핑과 정책 우선순위의 상세 시각화는 남아 있다. lint, typecheck, 레지스트리 27개 검증, 빌드, 단위 7개, Chromium E2E 3개 통과.

## Phase 3 · 방어 중심 웹 보안과 가상 미션

F01–F03, W01–W07과 인증 로그 학습을 추가했다. 사고 예시가 이미 I01을 사용하므로 인증 로그 학습에는 I02를 배정했다. L09–L10은 합성 텍스트 정책과 가상의 객체 인가를 비교한다. M01–M10은 합성 증거와 방어 조치·재검증 선택을 제공한다. M02는 기존 4단계 시나리오를 유지하며, 나머지 미션은 두 단계 결정형 템플릿을 사용한다. lint, typecheck, 공개 레지스트리 49개 검증, 빌드, 단위 7개, Chromium 시나리오 4개 통과.

## Phase 4 · 실무 도구와 사례

D01–D03 학습, T01–T08 로컬 도구, 공식 기관 및 벤더 자료 기반 사례 5개를 추가했다. CVSS는 v3.1 기본 점수만 계산한다. 헤더는 이름 중심 체크리스트, 로그는 정렬 중심, STRIDE는 텍스트 검토표와 복사를 제공한다. 참고 링크 검사에서 대부분 HTTP 200 응답을 확인했으며 SolarWinds CISA 지침은 이 환경에서 403으로 본문 접근을 확인하지 못했다. lint, typecheck, 레지스트리 64개 검증, 빌드, 단위 11개, Chromium E2E 4개 통과.

## Phase 5 · 게시 준비

PR과 main 푸시에 검증 CI가 실행되도록 설정했다. Pages 워크플로는 수동 실행 전용이며 main 빌드가 전체 검사를 통과한 경우에 배포 작업을 수행한다. 작업별 권한과 GitHub Actions 커밋 고정을 적용했다. Pages 설정과 실제 게시 동작은 검증 범위에 포함하지 않았다. `npm ci`, lint, typecheck, 콘텐츠 검증, 단위 11개, 빌드와 Chromium E2E 4개가 통과했다. npm 전체·런타임 감사 결과 알려진 취약점 0건이며, 설치된 런타임 패키지의 라이선스는 MIT 또는 ISC로 확인했다.

## Phase 6 · 선택 확장

시스템 권한, 클라우드 책임, AI 도구 신뢰 경계, 포렌식 기록, 개인정보 관리 입문 단원 5개를 추가했다. 법령 단원은 공식 현행본 확인 경로와 가상의 정책 질문을 제공한다. 일부 공식 출처는 실행 환경에서 일시 오류 또는 시간 초과가 발생했다. 로컬 실습을 확장할 때는 합성 입력, 오프라인 처리, 가상 정책 상태, 초기화와 검증 기준을 그대로 적용한다. 컨테이너·원격 실행기는 포함하지 않았다. 린트, 타입 검사, 공개 레지스트리 69개 검증, 단위 11개, 빌드, Chromium E2E 4개 통과.

## 명세 대조 후 보강

| 범위 | 변경 |
| --- | --- |
| 콘텐츠 관리 | `content/academy` 36개 Markdown, `content/incidents` 5개 Markdown, `content/missions` 10개 JSON을 빌드 전에 읽는다. 스키마, 중복 ID, 공개 참조, 선수 단원 유형과 정답 범위를 검증한다. Markdown은 원시 HTML과 이미지 로드를 허용하지 않는다. M02와 가상 사고 I01은 전용 화면을 사용한다. C06은 Markdown 본문에서 기존 Web Crypto 실험으로 연결된다. |
| 학습 UI | 학습 목표, 선수 단원, 단원 이동, 3문항 퀴즈, 분야·난이도·태그 필터를 연결했다. 브라우저 진도에 북마크와 분야별 집계를 추가했고 기존 저장본은 기본값으로 읽는다. |
| 실험 | XOR 입력과 마스크, Feistel/SPN 비교, Web Crypto HMAC, TCP 응답 유실, DNS TTL과 합성 ARP, 방화벽 정책 순서, 쿠키·출처, 역할·객체 인가를 추가했다. 순수 상태 모형과 고정 표준 연산을 사용한다. |
| 미션 | M02 합성 증거를 보강했다. M03에 제한된 감사 정책 편집과 인가 재검증을 제공한다. 다른 정책 미션에서도 독립된 조건을 조정하고 고정된 정상·보호 시나리오 결과를 비교해야 XP를 얻는다. |
| 도구 | 입력한 쿠키 속성을 검토하고, 합성 로그 시간순 검색·정렬을 제공하며, STRIDE 검토표를 사용자가 선택한 경우 텍스트 파일로 내보낸다. |
| 품질 | CSP 호환 스키마 검증, 렌더링 오류 화면, 지연 로드, 대표 7개 화면 Axe 검사, Chromium/Firefox/WebKit 및 Windows용 CI 구성을 추가했다. |

의존성 추가는 Markdown 렌더러(`react-markdown`), 빌드 시 front matter 파서(`yaml`), 브라우저 접근성 검사(`@axe-core/playwright`)에 한정한다. `npm ci`, lint, typecheck, 콘텐츠 70개 검증, 단위 테스트 15개 및 빌드를 실행했다. 브라우저 테스트는 빌드한 `/security-playground/`를 대상으로 수행한다.

Windows 실환경, 화면 낭독기를 포함한 수동 접근성 시험, 실제 GitHub Pages 게시·HTTPS 검증은 별도 실행이 필요하다. 장기 커리큘럼 전체, 별도 VM 및 원격 실행, 실행 가능한 취약 서비스는 이 정적 사이트의 보강 범위에 포함하지 않았다.

공식 링크 재확인에서 NIST 포렌식 자료는 HTTP 200으로 응답했다. CISA SolarWinds 지침과 국가법령정보센터 링크의 본문은 이 환경에서 각각 HTTP 403과 503으로 확인하지 못했다.

최종 프로덕션 빌드에서 Chromium, Firefox, Linux WebKit 각각 E2E 7개 통과. Firefox와 WebKit은 현재 클라우드의 프로세스 제한 때문에 테스트 실행에만 엔진별 샌드박스 예외를 사용했다. 앱의 CSP 정책은 유지했다. Axe 자동 WCAG A/AA 검사는 대표 7개 경로에서 위반을 보고하지 않았다. 기본 JS gzip 146.50 kB, 지연 Markdown 청크 gzip 36.39 kB. `npm audit` 결과 알려진 취약점 0건. Windows 검증은 CI 구성만 추가했다.

기존 파일은 앱, 테스트, 실행 설정과 문서를 수정했고, 새 파일은 `content/`의 Markdown 41개와 JSON 10개, 콘텐츠 생성 스크립트, 앱 오류 경계, 미션 정책과 화면 컴포넌트다. `npm ci && npm run dev` 후 `/security-playground/#/`에서 직접 확인할 수 있다.

## 초보자 학습과 화면 개선

- 학습 36개에 주제별 가상 사례, 관찰 순서, 실무에서 혼동하기 쉬운 점을 추가했다. 실험의 예는 고정 합성 입력과 관련 화면의 안전한 모델을 사용한다.
- CBC·ECB의 블록 진행 상태, 가상 작업 큐의 처리·대기·제한 막대, TCP 연결 단계, 인증 로그 타임라인, 미션 진행 단계를 시각화했다. 인증 타임라인은 시간별 이벤트를 선택할 수 있으며 원래 로그 표도 남겼다.
- 공통 헤더에서 콘텐츠와 보안 용어 64개를 함께 검색할 수 있다. 약자, 영문 이름, 한국어 이름과 의미를 검색하고 관련 콘텐츠를 연다. 전체 사전 경로는 `#/glossary`다.
- 라이트·다크·시스템 테마를 적용했다. 화면 설정만 로컬에 저장되고 검색어와 실험 입력은 기록하지 않는다.
- 콘텐츠 70개 검증, 린트, 타입 검사, 단위 테스트 17개, 빌드를 통과했다. Chromium E2E 8개, 다크 모드 모바일 360px, 키보드로 타임라인 선택, 라이트·다크 화면 자동 접근성 검사를 확인했다.

동일 빌드에서 Firefox와 Linux WebKit도 각각 E2E 8개를 통과했다. 로컬 실행에는 앞서 기록한 브라우저 환경 설정을 동일하게 사용했다.

### 암호학 교재형 개편

- C03~C05를 구조, 손계산 예제, 실험, 실무 판단을 순서대로 읽는 단원으로 확장했다. C06에는 ECB와 CBC 흐름 비교도를 추가했다.
- 본문에서 등록된 도표를 참조하면 HTML 흐름도와 표를 표시한다. DES와 3DES 흐름, AES 라운드 및 ShiftRows 전후 배열을 포함한다.
- 콘텐츠 70개 검증, 린트, 타입 검사, 단위 테스트 17개, 빌드, Chromium E2E 9개를 통과했다. Chromium은 `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e`로 실행했다. 새 테스트는 360px 화면에서 DES와 AES 도표, ShiftRows 값, 페이지 폭을 확인한다.
- `npm run dev` 후 `/security-playground/#/academy/c04`와 `/security-playground/#/academy/c05`에서 읽을 수 있다. 다른 분야의 본문은 후속 개편 범위다.

### 전체 콘텐츠 교재형 개편

- 공개 Academy 36개에 개념 설명, 가상 예제, HTML 도표, 확인 과제를 제공한다. 비암호학 주제에는 네트워크 흐름, 웹 요청과 권한 판정, 클라우드 책임, 개인정보 생명주기, 포렌식과 공급망 조사 등이 포함된다.
- Playground 10개, Cyber Mission 10개, Toolkit 8개 및 가상 사고 사례에 관찰 절차와 예제를 펼쳐 볼 수 있는 안내를 추가했다. 공식 자료를 다루는 사고 사례 5개는 기존 사건 기록에 조사 도식과 가상 적용 예제를 추가했다.
- 콘텐츠 70개 검증, 린트, 타입 검사, 단위 테스트 17개, 빌드, Chromium E2E 10개가 통과했다. 별도 브라우저 점검으로 공개 상세 페이지 70개의 본문 도표 또는 활동 안내와 360px 화면의 페이지 폭을 확인했다.
- `npm run dev` 실행 후 Academy의 `/security-playground/#/academy/n02`, `/security-playground/#/academy/w06` 또는 미션의 `/security-playground/#/missions/m02`에서 확인할 수 있다.

### 보안 입문 과정과 암호 실습 개편

- 홈 학습 시작, Academy 그룹 목록, 단원 사이 이동을 CIA부터 시작하는 공통 순서로 맞췄다. Feistel/SPN과 DES/3DES는 심화 과정에 배치했다.
- AI 입력과 도구 신뢰 경계 단원을 삭제했다. 기존 진도나 내보내기 파일에 해당 ID가 있으면 그 항목만 제거하고 다른 진도와 북마크는 복원한다.
- CIA의 세 목표를 분리해서 설명하고 인증·인가, 데이터 표현, 네트워크 계층, HTTP 세션의 입문 설명을 확장했다.
- XOR의 자리별 입력과 계산, 일회용 패드의 역사와 완전 비밀성, ECB의 블록 윤곽 노출, GCM의 암호문·태그·AAD 검증을 단원에 추가했다.
- 브라우저에서 `npm run dev` 후 `/security-playground/#/academy/f01`로 시작한다. 암호 예제는 `#/academy/c02`, `#/academy/c06`, `#/academy/c07`에서 확인한다.

### 용어 사전 색인

- 주 메뉴의 용어 사전에서 한글 초성 또는 영문 A–Z·숫자 색인을 선택할 수 있다. 영문은 약자가 있으면 약자를 기준으로 묶으며, 약자가 없는 경우 풀네임을 사용한다.
- 색인과 개별 용어 주소는 새로고침과 직접 접근을 지원한다. 기존 약자·풀네임·한국어 이름·뜻 검색과 관련 학습 링크도 제공한다.
- `npm run dev` 후 `/security-playground/#/glossary`에서 확인할 수 있다.

### 실험과 실무 도구 가이드 확장

- Cyber Mission 메뉴, 상세 화면, 정책 채점 및 XP를 삭제했다. 저장된 미션 ID는 진도와 북마크를 읽을 때 제외하며 학습·실험 기록은 계속 읽을 수 있다.
- TCP 실험에는 패킷 보내기, 응답 유실과 재전송, 합성 패킷의 필드 조회를 추가했다. 가용성 실험에는 구간별 누적 대기열, 처리 한도 조정, 포화와 복구 이력을 추가했다.
- Security Toolkit에서 실무 도구 가이드와 브라우저 도구를 구분한다. Fortify, Trivy, Wireshark, GitHub Secret Scanning 카드가 각 안내 페이지를 열며, Wireshark 안내에서 합성 캡처의 표시 필터를 조작할 수 있다.
- 사고 기록에 Colonial Pipeline, CrowdStrike Falcon 업데이트 장애, Volt Typhoon 공동 권고, Codecov Bash Uploader를 추가했다. 공개 자료로 확인한 내용과 학습용 적용 예제를 구분했다.
- `npm run dev` 후 `#/playground/l05`, `#/playground/l08`, `#/toolkit`, `#/incidents`에서 확인할 수 있다.
