# review-walkthrough

여러 파일에 걸친 PR을 처음 읽는 리뷰어를 위해 오프라인 HTML 안내서를 만듭니다. 변경된 파일을 실행 흐름이나 의존 관계에 따라 묶고, 각 단계에 실제 diff 발췌와 그 줄에서 확인할 질문을 붙입니다.

비교할 브랜치나 두 커밋을 지정하면 됩니다. 데이터 형식이 바뀐 PR에서는 기존 형식과 호환 처리를 먼저 보여주고, 새 타입이 생긴 PR에서는 타입 정의를 사용하는 코드보다 앞에 둡니다. Python 3 렌더러가 지정한 새 파일에 안내서를 저장합니다.

## 사용 예시

> main과 현재 브랜치를 비교해 요청이 핸들러에서 저장소까지 가는 순서로 HTML 리뷰 안내서를 만들어줘.

> 이 스키마 전환 PR을 구버전 호환성 중심으로 묶어줘. 구형 데이터를 읽는 단계와 새 형식을 쓰는 단계에서 확인할 질문을 각각 넣어줘.

> 두 릴리스 커밋 사이에서 오류 전파 방식이 달라진 경로만 골라 error-review.html로 정리해줘. 확인하지 못한 호출부도 표시해줘.

[설치 안내](../README.md#설치) · [스킬 지침](SKILL.md)

## 출처

[Trail of Bits 원본 지침](https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/review-walkthrough/skills/review-walkthrough/SKILL.md)
