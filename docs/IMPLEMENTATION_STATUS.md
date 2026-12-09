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
