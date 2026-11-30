# 코드리뷰 스킬 5개

각 스킬의 사용 목적과 설치 경로를 안내합니다. 개별 README에는 스킬 설명과 실제 프로젝트에 적용할 수 있는 요청 예시가 있습니다.

| 지금 하는 일 | 열어 볼 스킬 |
|---|---|
| PR을 올리기 전에 빠진 결정 확인 | [grill-me](grill-me/README.md) |
| 리뷰할 파일의 읽는 순서 잡기 | [review-walkthrough](review-walkthrough/README.md) |
| API를 기본값으로 호출할 때의 보안 점검 | [sharp-edges](sharp-edges/README.md) |
| 테스트가 경곗값 결함을 잡는지 확인 | [mutation-testing](mutation-testing/README.md) |
| 받은 리뷰 의견 검증과 회신 작성 | [receiving-code-review](receiving-code-review/README.md) |

## 설치

프로젝트 내에서 사용할 도구에 맞춰 **사용할 스킬 폴더 전체**를 복사한다. 기존 동명 스킬이 있으면 그 폴더를 유지하고 별도의 연습 프로젝트에서 이 버전을 시험한다.

| 도구 | 대상 프로젝트 안의 설치 경로 예 |
|---|---|
| Codex | `.agents/skills/grill-me/SKILL.md` |
| Claude Code | `.claude/skills/grill-me/SKILL.md` |

예를 들어 Codex에서 `sharp-edges`를 사용하려면 `sharp-edges` 폴더째로 대상 프로젝트의 `.agents/skills/`에 놓고 그 프로젝트에서 새 채팅을 연다. 검토할 PR, 브랜치 또는 커밋 범위를 지정한다. HTML 리뷰 안내서를 생성할 때는 Python 3가 필요하다.

[배포 전 검증 기록](검증.md)
