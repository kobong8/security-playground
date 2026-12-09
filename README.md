# Security Playground 개발 문서 패키지

**Learn Security by Doing.** 직접 경험하며 배우는 정보보안.

한국어 정보보안 학습 사이트의 Phase 1 템플릿입니다. CBC 학습·실험, 가상 인증 로그 미션, Base64 도구와 브라우저 로컬 진도를 확인할 수 있습니다.

## 로컬 실행

Node.js 22.13+ (22 LTS) 또는 24 LTS와 npm 10 이상을 사용합니다. WSL, Linux, macOS에서는 저장소에서 다음 명령을 실행합니다.

```sh
npm ci
npm run dev
```

Windows PowerShell에서는 `npm.cmd ci`, `npm.cmd run dev` 또는 `install.ps1`, `start.ps1`을 사용합니다. 실행 정책을 변경할 필요가 있으면 대신 `npm.cmd` 명령을 사용하세요.

Vite가 표시한 루프백 주소에서 `/security-playground/#/`를 엽니다. 실험은 `#/playground/l03`, 미션은 `#/missions/m02`에서 직접 열 수 있습니다.

```sh
npm run lint
npm run typecheck
npm run validate:content
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

빌드 미리보기는 `npm run preview`로 실행합니다. 테스트는 같은 base 경로의 빌드 결과를 대상으로 실행됩니다.

## 문서 순서

| 파일 | 목적 |
|---|---|
| AGENTS.md | Codex 상시 작업 규칙 및 승인 정책 |
| docs/PRD.md | 서비스 요구사항 및 MVP |
| docs/TRD.md | 기술 구조, GitHub Pages, 보안 및 검증 |
| docs/UIUX.md | MD3 기반 공통 디자인 및 화면별 템플릿 |
| docs/CURRICULUM.md | 전체 학습 목차, 콘텐츠 작성 기준 |
| docs/LABS_MISSIONS.md | 시뮬레이터·게임·도구 상세 명세 |
| docs/ROADMAP.md | 단계별 개발, 인수 기준 및 테스트 |
| docs/CODEX_PROMPTS.md | 복사하여 사용하는 단계별 작업 프롬프트 |
| docs/SOURCES.md | 공식 표준 및 참고 문헌 |

예상 배포: `https://kobong8.github.io/security-playground/`. GitHub Pages는 정적 호스팅이므로 실습은 브라우저 모델로 구현한다. 실제 취약 서버는 별도 로컬 실습 프로젝트의 후속 범위이다.

[Phase 0–1 구현 및 검증 기록](docs/IMPLEMENTATION_STATUS.md)

## GitHub Pages 게시 절차

사용자가 게시를 승인하면 GitHub의 **Settings → Pages → Build and deployment**에서 **GitHub Actions**를 선택하고, **Actions → Publish Pages manually → Run workflow**에서 `main`을 실행합니다. 워크플로는 검사와 Chromium 테스트를 통과한 `dist/`를 게시합니다. 완료 후 `/security-playground/#/academy/c06`을 직접 열고 새로고침해 자산과 상세 경로를 확인합니다.

## 학습 콘텐츠 추가

- `content/academy/`와 `content/incidents/`에 YAML front matter가 포함된 Markdown을 추가합니다. 예시는 `content/academy/f04.md`와 `content/incidents/i03.md`입니다.
- `content/missions/`에 JSON 미션을 추가합니다. 문서형 미션은 학습 목표, 합성 브리핑, 3개 이상의 구조화된 검증 질문, XP를 정의합니다. 정책 시뮬레이터는 코드에 등록된 미션 ID에 연결합니다.
- `npm run validate:content`는 중복 ID, 출처, 공개·초안 상태, 내부 참조와 답안 범위를 검사합니다. 유효한 공개 문서는 개발 서버 시작과 빌드 시 목록·검색에 반영됩니다. Markdown의 원시 HTML과 이미지 로드는 제한됩니다.
- Chromium E2E에 더해 `PLAYWRIGHT_BROWSER=firefox` 또는 `PLAYWRIGHT_BROWSER=webkit`으로 같은 시나리오를 실행할 수 있습니다. 먼저 해당 브라우저와 운영체제 의존성을 Playwright로 준비합니다.

## 용어 검색과 화면 테마

어느 화면에서든 상단 검색창에서 약자(`CBC`), 영문 이름(`Cipher Block Chaining`), 한국어 이름이나 뜻을 검색할 수 있습니다. 키보드에서 Ctrl+K 또는 ⌘K를 눌러 검색창을 열 수 있고, 전체 사전은 `#/glossary`에 있습니다. 상단 테마 메뉴에서 **시스템**, **라이트**, **다크** 중 하나를 고르면 다음 방문에도 적용됩니다.
