# AGENTS.md

이 문서는 이 저장소에서 작업하는 LLM 에이전트(Claude Code, Codex, Cursor 등)를 위한 지침이다.
작업 순서는 사람 기여자와 같다. 먼저 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽는다. 데이터 형식은 [problems/_data/README.md](problems/_data/README.md)에 있다.

## 지켜야 할 것

- **원본 데이터만 고친다.** 원본은 `problems/_data/*.csv`와 장별 폴더(`problems/_data/ch1/`~`ch4/`)의 CSV다. 자기 장 폴더만 고치고, 공용 파일은 고치기 전에 알린다(`CONTRIBUTING.md`). 판정은 `findings.csv`에 관찰됨이나 관찰되지 않음만 적고(장별 폴더는 판단 불가도 적는다), 그 커밋의 분석 회차를 `snapshots.csv`에 둔다(`problems/_data/README.md`). `problems/**.mdx`, `problems/_data/problems.json`, `web/static/data/`, `web/build/`는 생성물이므로 고치지 않는다.
- **CSV를 고친 뒤에는 `python tools/problems_build.py`를 실행해 오류가 없는지 확인한다.** 생성된 페이지는 커밋하지 않는다(배포할 때 CI가 만든다).
- **근거는 실제 코드에서 확인한 것만 쓴다.** 근거에는 서버, 커밋, 코드 위치를 적는다. 있을 법한 문제를 지어내지 않는다. 사람이 더한 근거는 `출처`를 비운다.
- **글은 글말로 쓴다.** 구어 대신 글말로 쓰고, 문장은 "~다"로 끝낸다.
- **코드가 지은 개념 이름을 우리말로 옮기지 않는다.** 코드 이름을 백틱으로 그대로 쓰고, 처음 나오는 곳에서만 뜻을 쉬운 우리말로 설명한다.
- **장·항목·소제목의 구조를 바꾸면 커밋 메시지에 무엇을 왜 바꿨는지 남긴다.** 문제 하나의 문구 수정도 커밋 메시지에 남긴다.
- **문제ID(`P1001`, 첫 자리가 장 번호)는 바꾸거나 다시 매기지 않는다.** 문제를 같은 장의 다른 소제목으로 옮길 때는 `problems.csv`의 소제목ID만 고친다. 지운 번호는 다시 쓰지 않는다. 2·4장 사례ID(`P2049-001`)도 바꾸지 않는다.
- **커밋과 푸시는 사람이 요청할 때만 한다.**

## 보고할 때

보고에는 다음을 적는다.

- 고친 파일과 무엇을 바꿨는지
- `problems_build.py`의 출력(문제·서버·셀 수)과 `web/`의 `npm run build` 결과
- 판단이 필요해 비워 두었거나 가정한 것
