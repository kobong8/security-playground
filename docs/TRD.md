# TRD — 정적 웹 아키텍처

## 1. 기술 선택
React + TypeScript(strict) + Vite, React Router HashRouter, MD3 디자인 토큰 기반 CSS, Zod 또는 동급 런타임 스키마, Vitest, Playwright, ESLint. SVG 중심 시각화; 복잡한 그래프는 필요 시 React Flow를 검토. 상태는 초기 React context/reducer, 복잡도 증가 시 Zustand 검토. IndexedDB는 진도용; localStorage는 비민감 UI 설정에 한정. 패키지 실제 버전은 구현 시 호환성·라이선스 확인 후 lockfile 고정. Node 지원 LTS 및 npm 버전 명시.

## 2. 구조
```text
src/
  app/             # router, shell, error boundary
  components/      # 공통 UI, 접근성
  features/        # academy, playground, missions, incidents, toolkit, progress
  engines/         # 순수 simulation, grading, progress
  content/         # build-time typed manifest, loader
  storage/         # IndexedDB adapter + migrations
  security/        # validation, input limits
  styles/          # tokens, layout, theme
content/
  academy/         # Markdown + front matter
  missions/        # JSON
  incidents/       # Markdown
  quizzes/         # JSON
  fixtures/        # 합성 로그, 가상 데이터
schemas/
scripts/           # validate-content, build-search-index
public/            # 자체 호스팅 자산
tests/            # unit/integration/e2e (실제 경로에는 앞 공백 없음)
.github/workflows/ # CI 및 수동 배포
```

계층: UI → feature controller → pure engine / content registry / storage adapter. 엔진은 DOM, 네트워크, 저장소와 분리. 입력과 상태를 명시적으로 전달. 시뮬레이터는 registry에서 검증된 ID로 정적 import하고 콘텐츠 파일의 문자열을 코드로 실행하지 않는다.

## 3. 콘텐츠 계약
```ts
type Source = { title: string; url: string; version?: string; accessed: string };
type Lesson = { id: string; title: string; category: string; level: 'intro'|'basic'|'advanced'; summary: string; tags: string[]; prerequisites: string[]; labIds: string[]; missionIds: string[]; sources: Source[]; status: 'draft'|'published'; updatedAt: string };
type Mission = { id: string; title: string; role: string; level: string; lessonIds: string[]; fixtureId: string; objectives: string[]; steps: { id: string; kind: 'choice'|'evidence'|'order'|'policy'; prompt: string; options: {id:string; text:string}[]; expected: string[]; explanation:string }[]; hints:string[]; xp:number; sources:Source[]; status:'draft'|'published' };
type Progress = { schemaVersion: 1; completedLessonIds: string[]; completedLabIds: string[]; completedMissionIds: string[]; awardedMissionIds: string[]; bookmarks: string[]; updatedAt: string };
```
실제 스키마는 ID 유일성, 날짜, 참조 무결성, 필수 출처, 평가 답안 존재 여부, 입력 길이, enum을 검증한다. 잘못된 공개 콘텐츠는 빌드 실패. draft는 공개 인덱스/점수 계산 제외. Markdown raw HTML 비활성화, 임의 MDX/JS 표현식 사용 금지. 외부 링크는 HTTPS 허용 및 안전한 rel 설정. 내부 링크는 router 기반.

XP는 완료 ID 기반으로 파생 계산하거나 동일 트랜잭션에서 지급 원장 업데이트. 반복 풀이 XP 미지급. 로컬 진도는 조작 가능하므로 인증/공식 자격/공정 경쟁용으로 사용하지 않는다. 저장 실패 시 메모리 모드 안내, 데이터 자동 삭제 금지. 가져오기는 스키마·크기 검사 및 미리보기 후 사용자 선택으로 교체/병합. 입력 로그·토큰·암호문은 내보내지 않음.

## 4. GitHub Pages 배포
- Vite `base: '/security-playground/'` (실제 repo 이름 변경 시 구성 동기화), HashRouter는 별도 basename 없이 `#/academy/...` 사용. 자산은 import 또는 `import.meta.env.BASE_URL` 기준. `/assets` 같은 절대 루트 경로 금지.
- 예상 주소 `https://kobong8.github.io/security-playground/#/academy`.
- `npm ci`, `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm run test`, `npm run build`, `npm run preview`, `npm run test:e2e` 스크립트를 제공. 테스트용 base 경로도 검증.
- Windows용 `install.ps1`과 `start.ps1`은 전역 실행 정책 변경/관리자 권한 요구 없이 npm 실행 및 오류 안내. WSL/macOS는 README 명령 지원.
- CI는 PR/push 검증만. 배포는 초기에는 `workflow_dispatch`만 사용하고 검증 성공 이후 Pages artifact 배포. 공식 Vite/GitHub 예제에서 실제 지원되는 action 버전 확인, 가능하면 검증된 commit SHA 고정. 기본 권한 contents:read, deploy job에만 pages:write/id-token:write. github-pages environment 및 동시성 제한. 사용자 승인 없이는 workflow 실행/원격 변경 금지.
- Pages Settings > Build and deployment > GitHub Actions 선택은 사용자 직접 수행 또는 명시 승인 후 수행. 승인 전 자동 배포 전환 금지. 배포 URL/자산/직접 링크/새로고침 검증. 배포 장애 시 이전 검증된 commit을 사용자 승인 후 재배포.

## 5. 보안 및 개인정보
| 위협 | 통제 |
|---|---|
| 사용자 입력 XSS | text rendering, raw HTML 금지, eval/new Function 금지, 테스트용 악성 문자열도 비실행 |
| 실습 탈출 | 순수 상태 모델만 사용. 실제 취약 서버, iframe 임의 스크립트, 실제 쉘 미제공 |
| 토큰/로그 노출 | 입력 메모리 처리, 저장·URL·콘솔·분석 SDK·외부 통신 금지, 지우기 버튼 |
| 동일 origin 공유 | GitHub Pages의 여러 경로가 origin을 공유할 수 있음. 저장 키 prefix로 충돌 방지하되 보안 격리가 아님. 민감 데이터 사용 금지 안내 |
| 공급망 | lockfile, npm ci, 의존성 최소화, 감사 결과 검토, 외부 CDN 금지, Actions 최소 권한 |
| 자원 고갈 | 텍스트 입력 기본 256 KiB, 가져오기 1 MiB, 반복/단계 수 상한, 필요 시 Worker 및 취소 |
| 위조된 진도 | 로컬 교육용 점수로만 사용, 인증 주장 금지 |

정적 호스팅은 서버 보안 헤더 자유 설정에 제약이 있다. 가능한 CSP meta를 문서 초기에 적용하고 실제 빌드와 테스트로 확인한다. 시작 정책 예: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; connect-src 'self'; form-action 'none'. 스타일/이미지/worker 정책은 실제 필요에 맞춰 최소 범위로 설정하고 예외 기록. frame-ancestors 등 헤더 전용 지시어를 meta로 설정해 보호되는 것처럼 표시하지 않는다. SAST/DAST 결과는 자동 안전 판정이 아님. HTTPS 전제.

## 6. 암호학 구현 원칙
Web Crypto API의 지원 범위와 HTTPS 요구 준수. AES-GCM 실제 연산은 암호학적 난수, 동일 키 nonce 재사용 방지, 기본 96비트 IV, 인증 실패 시 평문 미출력. CBC 교육 예제는 인증 없는 암호화의 제한 설명; 예측 불가능 IV, 별도 키 MAC 및 인증 선검증 개념 설명. ECB/DES/3DES/Feistel 내부 연산은 교육 모델로 표시하고 실제 사용 권장 금지. 암호화와 인코딩 분리. 테스트 벡터 검증 및 장난감 모델의 비호환성 명시.

## 7. 검증 및 품질
단위 테스트: 상태 전이, 비트 연산, 테스트 벡터, grading, XP, 스키마. 통합: 링크, 진도 저장/복원, 오류 상태. E2E: 전체 메뉴, 주요 실습, 키보드, 작은 화면, base path, 새로고침, 초기화, 민감 입력 네트워크 전송 없음(브라우저 요청 감시). Chromium 우선, Firefox/WebKit 가능 환경에서 확인. 실행하지 못한 환경 기록. 초기 번들 gzip 350 KiB 이하 목표(시뮬레이터/에디터 lazy load); 실제 측정 기록. 접근성 WCAG 2.2 AA 목표이며 자동 검사만으로 준수 선언하지 않는다.
