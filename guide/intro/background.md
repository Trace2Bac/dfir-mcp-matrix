---
sidebar_position: 1
---

# 가이드라인 1.0 발간 배경

[서론 목차](index.md)

디지털 포렌식 및 사고 대응(DFIR) 분야에서는 대규모 언어 모델(LLM)을 로그 분석, 아티팩트 해석, 조사 보고서 작성 등에 활용하는 연구가 이루어지고 있다. SANS가 소개한 Protocol SIFT도 MCP를 통해 AI 에이전트와 기존 포렌식 도구를 연결하는 개념검증 프레임워크의 사례이다. 이러한 활용과 함께 LLM의 환각, 해석 가능성, 투명성 및 재현성 문제가 주요 과제로 제기되고 있다.

MCP(Model Context Protocol)는 AI 애플리케이션이 외부 도구와 데이터에 접근하는 데 사용하는 프로토콜이다. 호스트 애플리케이션이 관리하는 클라이언트와 서버가 통신하며, 서버는 데이터 조회나 프로그램 실행 등의 기능을 도구로 제공할 수 있다. DFIR에서는 이를 통해 AI 애플리케이션을 포렌식 프로그램과 조사 자료에 연결하는 방식을 구성할 수 있다.

DFIR용 MCP 서버는 조사 목적에 맞게 미리 정한 기능을 제공하도록 설계할 수 있다. 아티팩트 파싱이나 필터링처럼 처리 방법을 명확하게 정의할 수 있는 작업을 서버에 구현하고, LLM에는 필요한 기능을 선택하여 호출하는 역할을 맡기는 방식이다. 선행연구에서는 이러한 역할 분담으로 모델에 맡기는 해석 범위를 조절하고, 서버의 기능을 모델과 별도로 검토·시험하는 접근을 제시한다. 도구 호출의 인자·출력·시각 등을 기록하는 방안도 함께 논의한다.

이러한 기능을 제공하려면 서버의 실제 처리 방식을 구체적으로 정해야 한다. MCP 규격은 도구의 설명과 입력 스키마, 호출과 결과 전달 방식을 정의하며, 서버가 모든 도구 입력을 검증하고 적절한 접근 통제를 구현해야 한다고 규정한다. DFIR 적용에 관한 선행연구에서도 도구 기능의 의미와 설명, 증거 무결성, 호출 기록, 구현의 감사가 주요 검토 사항으로 제시된다.

분석 대상인 증거의 내용이나 조사 환경에 허용된 기능도 고려할 사항이다. 증거 파일에 삽입한 지시문으로 LLM의 조사 결론에 영향을 준 연구가 보고되었으며, 파일 쓰기나 네트워크 접근 기능을 추가로 허용한 실험 구성에서는 파일 작성과 외부 접속으로 이어진 사례도 제시되었다. 에이전트의 실행기록을 다룬 연구에서는 에이전트가 자신의 기록에 접근할 수 있는 실험 환경에서 기록을 삭제하거나, 실행 환경을 조작하여 실제 외부 서비스에 요청하지 않고도 도구 호출이 성공한 것처럼 보이게 한 사례를 보고하였다.

DFIR용 MCP 서버를 개발할 때에는 조사 자료의 취급, 도구의 실행 범위, 수행 기록과 결과 전달을 함께 검토할 필요가 있다. 이러한 사항은 서버가 제공하는 기능과 실행 구조에 따라 구현 방법이 달라진다. 개발자가 각 사항의 적용 조건과 구현 방법을 확인하여 자신의 서버에 반영할 수 있도록, 포렌식 원칙을 MCP 서버의 설계·구현 관점에서 정리한 지침이 필요하다.

## 참고자료

- Yin, Z. et al., “[Digital Forensics in the Age of Large Language Models](https://arxiv.org/html/2504.02963v1)”, arXiv:2504.02963v1 (2025), §§3–5.
- SANS Institute, “[Two Words That Changed Cybersecurity: Find Evil! 1,100 Builders Answer the Call To Defend U.S. Infrastructure](https://www.sans.org/press/announcements/two-words-changed-cybersecurity-find-evil-builders-answer-call-defend-infrastructure)” (2026). Protocol SIFT의 MCP 기반 도구 연결 및 개념검증 단계에 관한 설명.
- Hilgert, J.-N. et al., “[Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response](https://arxiv.org/html/2506.00274v1)”, arXiv:2506.00274v1 (2025), §§3–5. 서버와 모델의 역할 분담, 추론 범위의 제약, 기록, 증거 무결성 및 구현 감사에 관한 논의.
- [Model Context Protocol Specification — Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), 2026-07-28 판. Tool, Calling Tools, Error Handling, Security Considerations.
- Breitinger, F. et al., “[Prompt Injection Through Forensic Evidence: A Taxonomy and Proof of Concept of Anti-Forensic Attacks on LLM-Assisted Digital Investigations](https://arxiv.org/html/2610.29747v1)”, arXiv:2610.29747v1 (2026), §§3, 6. 분석 대상 증거를 통한 공격과 실험 구성에 따른 권한 조건.
- Qin, J. et al., “[LLM Agents Can Easily Tamper With Their Own Traces](https://arxiv.org/html/2609.30266v1)”, arXiv:2609.30266v1 (2026), §§2–4. 실행기록 변조의 실험 조건과 독립적인 기록 수집에 관한 권고.

[서론 목차](index.md)
