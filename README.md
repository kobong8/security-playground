# Security Playground 개발 문서 패키지

**Learn Security by Doing.** 직접 경험하며 배우는 정보보안.

이 패키지는 구현 코드가 아닌 Codex용 요구사항·설계·작업지침이다. 기존 저장소가 있다면 파일 충돌을 확인한 뒤 복사한다. 현재 저장소 생성, 실제 사이트 연동, 빌드 및 배포는 수행하지 않았다.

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

## 시작
1. 로컬 `security-playground` 폴더 또는 기존 저장소에 문서를 배치한다.
2. Codex에서 해당 폴더를 연다.
3. `docs/CODEX_PROMPTS.md`의 최초 프롬프트를 전달한다.
4. Phase 1 템플릿을 직접 확인하고 이후 단계별로 승인한다.

예상 배포: `https://kobong8.github.io/security-playground/`. GitHub Pages는 정적 호스팅이므로 실습은 브라우저 모델로 구현한다. 실제 취약 서버는 별도 로컬 실습 프로젝트의 후속 범위이다.
