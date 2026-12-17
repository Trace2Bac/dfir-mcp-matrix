---
sidebar_position: 9
---

# 참고문헌

[전체 목차](index.md)

서론과 각 절의 최종 원고 하단 참고자료를 동일한 내용으로 모아 열람할 수 있도록 정리했다. 절마다 실제 활용 범위가 다르므로 문헌이 여러 절에 등장할 수 있다. 문헌은 해당 문제의 원칙 또는 구현 참고자료이며, 특정 프로젝트 구현을 외부 표준의 필수 요구사항으로 확대 해석하지 않는다. 기존 ISO·TTA 등 전문 및 일부 조항의 독립 확인은 미완료이며, 문헌 전체의 접근성이나 실행 환경 호환성을 보증하지 않는다. 공식 발행처·표준 목록·버전별 저장소 및 CWE 식별자에 대응하는 링크를 보완했다. 링크 추가는 인용 조항의 전문 확인이나 개별 URL 전체의 접근성 검증 완료를 의미하지 않는다.

## 절별 참고자료 목차

- [0.1 가이드라인 1.0 발간 배경](#references-0-1)
- [1.1 증거 및 사건 관리](#references-1-1)
- [1.2 분석 도구 관리](#references-1-2)
- [1.3 조사 절차와 진행 관리](#references-1-3)
- [1.4 증거 형식 확인과 분석 입력 준비](#references-1-4)
- [1.5 증거 무결성 관리](#references-1-5)
- [2.1 도구 설명](#references-2-1)
- [2.2 도구 입력 검사](#references-2-2)
- [3.1 도구 호출 기록](#references-3-1)
- [3.2 파생물 관리](#references-3-2)
- [4.1 실행 결과 상태 구분](#references-4-1)
- [4.2 결과 해석 정보와 증거 텍스트의 구분](#references-4-2)
- [4.3 응답 크기와 시간 관리](#references-4-3)
- [4.4 민감 정보 관리](#references-4-4)

<a id="references-0-1"></a>

## 0.1 가이드라인 1.0 발간 배경

[해당 절 원문](0/0.1.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- Yin, Z. et al., “[Digital Forensics in the Age of Large Language Models](https://arxiv.org/html/2504.02963v1)”, arXiv:2504.02963v1 (2025), §§3–5.
- SANS Institute, “[Two Words That Changed Cybersecurity: Find Evil! 1,100 Builders Answer the Call To Defend U.S. Infrastructure](https://www.sans.org/press/announcements/two-words-changed-cybersecurity-find-evil-builders-answer-call-defend-infrastructure)” (2026). Protocol SIFT의 MCP 기반 도구 연결 및 개념검증 단계에 관한 설명.
- Hilgert, J.-N. et al., “[Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response](https://arxiv.org/html/2506.00274v1)”, arXiv:2506.00274v1 (2025), §§3–5. 서버와 모델의 역할 분담, 추론 범위의 제약, 기록, 증거 무결성 및 구현 감사에 관한 논의.
- [Model Context Protocol Specification — Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), 2026-07-28 판. Tool, Calling Tools, Error Handling, Security Considerations.
- Breitinger, F. et al., “[Prompt Injection Through Forensic Evidence: A Taxonomy and Proof of Concept of Anti-Forensic Attacks on LLM-Assisted Digital Investigations](https://arxiv.org/html/2610.29747v1)”, arXiv:2610.29747v1 (2026), §§3, 6. 분석 대상 증거를 통한 공격과 실험 구성에 따른 권한 조건.
- Qin, J. et al., “[LLM Agents Can Easily Tamper With Their Own Traces](https://arxiv.org/html/2609.30266v1)”, arXiv:2609.30266v1 (2026), §§2–4. 실행기록 변조의 실험 조건과 독립적인 기록 수집에 관한 권고.

<a id="references-1-1"></a>

## 1.1 증거 및 사건 관리

[해당 절 원문](1/1.1.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Basic > Statelessness](<https://modelcontextprotocol.io/specification/2026-07-28/basic/index#statelessness>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `MCPServer`와 도구 등록](<https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0>).
- [SWGDE, Model Standard Operation Procedures for Computer Forensics, Version 3.0 (2012-09-13), 2.3.1 Equipment Preparation, Lab Module 1 Exam Preparation: Workstation](<https://www.swgde.org/documents/published-complete-listing/12-f-001-swgde-model-standard-operation-procedures-for-computer-forensics/>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 19.2.9(a), 19.2.10, 29.2.9](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).
- [Python 3.13 Documentation, uuid](<https://docs.python.org/3.13/library/uuid.html>).
- [OWASP, Authorization Cheat Sheet](<https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>).
- [Python 3.13 Documentation, pathlib](<https://docs.python.org/3.13/library/pathlib.html>).
- [util-linux, findmnt(8)](<https://man7.org/linux/man-pages/man8/findmnt.8.html>).

<a id="references-1-2"></a>

## 1.2 분석 도구 관리

[해당 절 원문](1/1.2.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Server > Tools > Security Considerations](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools#security-considerations>).
- [Model Context Protocol, Specification 2026-07-28, schema.ts `CallToolResult.isError`](<https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.ts>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `MCPServer`와 도구 등록](<https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0>).
- [OWASP GenAI Security Project, A Practical Guide for Secure MCP Server Development v1.0 (2026-02), Current Vulnerability Landscape > Code Injection & Unsafe Execution](<https://genai.owasp.org/resource/a-practical-guide-for-secure-mcp-server-development/>).
- [ENFSI, Best Practice Manual for the Forensic Examination of Digital Technology, ENFSI-BPM-FIT-01 vs.01 (2015-11), Appendix B.1 Custom Software Development](<https://enfsi.eu/wp-content/uploads/2016/09/enfsi-bpm-fit-01_2.pdf>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 27.1.5, 28.1.5, 19.2.3](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).
- [Python 3.13 Documentation, subprocess > Popen Constructor](<https://docs.python.org/3.13/library/subprocess.html#popen-constructor>).
- [ISO/IEC 27041:2015, 5.11.1 Tool choice](<https://www.iso.org/standard/44405.html>).
- [NIST SP 800-86 (2006), 3.1.2 Acquiring the Data](<https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-86.pdf>).
- [NIST CFTT, Digital Data Acquisition Tool Test Assertions and Test Plan, Draft 1 of Version 1.0 (2005-11-10), DA-AO-23](<https://www.nist.gov/document/cftt-di-digital-data-acquisition-tool-test-assertions-and-test-plan-draft-1-version-10-nov>).
- [한국정보통신기술협회(TTA), TTAK.KO-12.0081 (2008-12-19), 5. 일반적 요구사항(동일성), 6.1 표 6-1 GR_07](<https://committee.tta.or.kr/summary/standard_view.jsp?by=asc&nowPage=9&nowSu=258&order=standard_no&pk_num=TTAK.KO-12.0081&publish_year=2008&section=0>).
- [NIST SP 800-83 Rev. 1 (2013-07), 3.4.1 Antivirus Software](<https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-83r1.pdf>).
- [MITRE ATT&CK, Resources > Version History](<https://attack.mitre.org/resources/versions/>).
- [Python 3.13 Documentation, sqlite3, Connection.set_authorizer()](<https://docs.python.org/3.13/library/sqlite3.html#sqlite3.Connection.set_authorizer>).
- [Volatility 3 v2.28.0, CLI Manual (전역 옵션과 플러그인 옵션의 배치; 실제 예제 실행 버전 미확인)](<https://volatility3.readthedocs.io/en/v2.28.0/vol-cli.html>).
- [libewf, ewfverify(1)](<https://man.archlinux.org/man/ewfverify.1.en>).
- [YARA, Using YARA from Python](<https://yara.readthedocs.io/en/stable/yarapython.html>).

<a id="references-1-3"></a>

## 1.3 조사 절차와 진행 관리

[해당 절 원문](1/1.3.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Server > Tools > Error Handling](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools#error-handling>).
- [Model Context Protocol, Specification 2026-07-28, Basic > Statelessness](<https://modelcontextprotocol.io/specification/2026-07-28/basic/index#statelessness>).
- [Model Context Protocol, Specification 2026-07-28, schema.ts, CallToolResult.isError](<https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.ts>).
- [한국정보통신기술협회(TTA), TTAK.KO-12.0081 컴퓨터 포렌식을 위한 디지털 증거 분석도구 요구사항 (2008), 6.1 표 6-1 GR_07](<https://committee.tta.or.kr/summary/standard_view.jsp?by=asc&nowPage=9&nowSu=258&order=standard_no&pk_num=TTAK.KO-12.0081&publish_year=2008&section=0>).
- [ENFSI, Best Practice Manual for the Forensic Examination of Digital Technology, ENFSI-BPM-FIT-01, vs.01 (2015-11), 9.3, Appendix G.1](<https://enfsi.eu/wp-content/uploads/2016/09/enfsi-bpm-fit-01_2.pdf>).
- [Hilgert et al., Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response, arXiv:2506.00274v1 (ICDF2C 2025), p. 14](<https://arxiv.org/abs/2506.00274v1>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 19.2.3, 19.2.10](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).

<a id="references-1-4"></a>

## 1.4 증거 형식 확인과 분석 입력 준비

[해당 절 원문](1/1.4.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [NIST SP 800-86 (2006), 4.3.2 Extracting the Data, 4.5 Recommendations](<https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-86.pdf>).
- [한국정보통신기술협회(TTA), TTAK.KO-12.0081 (2008-12-19), 5. 일반적 요구사항(권고 특성 건전도 검사), 6.2 (2) 데이터 숨김 분석](<https://committee.tta.or.kr/summary/standard_view.jsp?by=asc&nowPage=9&nowSu=258&order=standard_no&pk_num=TTAK.KO-12.0081&publish_year=2008&section=0>).
- [Model Context Protocol, Specification 2026-07-28, Server > Tools > Security Considerations](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools#security-considerations>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `MCPServer`와 도구 등록](<https://github.com/modelcontextprotocol/python-sdk/tree/v2.3.0>).
- [SQLite, Write-Ahead Logging, 4. The WAL File; 5. Read-Only Databases](<https://www.sqlite.org/wal.html>).
- [NIST CFTT, Windows Registry Forensic Tool Specification v1.0 Draft 2 (2018-06, 의견 수렴용 초안), 5.4 Transaction Log](<https://www.nist.gov/system/files/documents/2018/06/28/wrt-spec-v1.0-public-draft-2.pdf>).
- [Maxim Suhanov, Windows registry file format specification (2018-10-27, 커밋 88e878d), Base block; Dirty state of a hive](<https://github.com/msuhanov/regf/blob/88e878de51bae393143b0ac8daae6c2dfc256bf7/Windows%20registry%20file%20format%20specification.md#dirty-state-of-a-hive>).
- [OWASP, Input Validation Cheat Sheet](<https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html>).
- [IETF, PCAP Capture File Format, Internet-Draft draft-ietf-opsawg-pcap-09, File Header](<https://datatracker.ietf.org/doc/html/draft-ietf-opsawg-pcap-09>).
- [SQLite, How To Corrupt An SQLite Database File, 1.2, 1.4](<https://www.sqlite.org/howtocorrupt.html>).
- [SQLite, File Locking And Concurrency In SQLite Version 3, 4.1](<https://www.sqlite.org/lockingv3.html>).
- [SQLite, Result and Error Codes, SQLITE_READONLY_ROLLBACK](<https://www.sqlite.org/rescode.html#readonly_rollback>).

<a id="references-1-5"></a>

## 1.5 증거 무결성 관리

[해당 절 원문](1/1.5.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [한국정보통신기술협회(TTA), TTAK.KO-12.0081 컴퓨터 포렌식을 위한 디지털 증거 분석도구 요구사항 (2008), 6.1 표 6-1 GR_02, GR_07](<https://committee.tta.or.kr/summary/standard_view.jsp?by=asc&nowPage=9&nowSu=258&order=standard_no&pk_num=TTAK.KO-12.0081&publish_year=2008&section=0>).
- [Hilgert et al., Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response, arXiv:2506.00274v1 (ICDF2C 2025), p. 14 Ensuring Forensic Soundness and Data Integrity](<https://arxiv.org/abs/2506.00274v1>).
- [SQLite, Write-Ahead Logging, 5. Read-Only Databases](<https://www.sqlite.org/wal.html>).
- [NIST, SP 800-86 Guide to Integrating Forensic Techniques into Incident Response (2006), 4.2.2 Data File Integrity](<https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-86.pdf>).
- [ISO/IEC 27037:2012, Guidelines for identification, collection, acquisition and preservation of digital evidence, 7.1.4 Preservation](<https://www.iso.org/standard/44381.html>).
- [OWASP, A Practical Guide for Secure MCP Server Development v1.0, 7. Governance > Audit Logs and Trails](<https://genai.owasp.org/resource/a-practical-guide-for-secure-mcp-server-development/>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 29.2.3, 29.2.5, 29.2.8](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).

<a id="references-2-1"></a>

## 2.1 도구 설명

[해당 절 원문](2/2.1.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Tools. 도구 목록과 도구 정의, 동작 표시](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).
- [Model Context Protocol, Specification 2026-07-28, Schema Reference, `Tool`과 `ToolAnnotations`. 힌트의 뜻과 기본값](<https://modelcontextprotocol.io/specification/2026-07-28/schema#tool>) · [추가 출처 1](<https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations>).
- [Model Context Protocol Python SDK, Tools, Names, titles, and annotations. 예제 기준 버전 `mcp` 2.3.0](<https://py.sdk.modelcontextprotocol.io/servers/tools/#names-titles-and-annotations>).
- [Anthropic, Define tools, Best practices for tool definitions](<https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#best-practices-for-tool-definitions>).
- [MITRE, CWE-684, Incorrect Provision of Specified Functionality](<https://cwe.mitre.org/data/definitions/684.html>).
- [MITRE, CWE-440, Expected Behavior Violation](<https://cwe.mitre.org/data/definitions/440.html>).
- [MITRE, CWE-451, User Interface (UI) Misrepresentation of Critical Information](<https://cwe.mitre.org/data/definitions/451.html>).
- [JSON Schema, Boolean JSON Schema combination, oneOf](<https://json-schema.org/understanding-json-schema/reference/combining>).

<a id="references-2-2"></a>

## 2.2 도구 입력 검사

[해당 절 원문](2/2.2.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Tools, Security Considerations와 Error Handling. 서버의 도구 입력 검사, 입력 검사 오류를 도구 실행 오류(`isError`)로 보고하는 구분](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).
- [OWASP, Input Validation Cheat Sheet. 구문 검사와 의미 검사, allowlist 검사, 검사 시점](<https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html>).
- [ISO/IEC 27041:2015, Guidance on assuring suitability and adequacy of incident investigative method, 5.5.1 General principles of requirements, 5.9.1 General principles of validation](<https://www.iso.org/standard/44405.html>).
- [Python 3.12 Documentation, pathlib. `Path.resolve()`, `PurePath.is_relative_to()`, `Path.walk()`, 절대 경로를 이어 붙일 때의 동작](<https://docs.python.org/3.12/library/pathlib.html>).
- [Python 3.12 Documentation, subprocess. `subprocess.run()`, Security Considerations](<https://docs.python.org/3.12/library/subprocess.html>).
- [Python 3.12 Documentation, shlex. `shlex.quote()`](<https://docs.python.org/3.12/library/shlex.html#shlex.quote>).
- [Pydantic Documentation, Models(`extra='forbid'`, `model_validate()`)와 JSON Schema(`model_json_schema()`)](<https://pydantic.dev/docs/validation/latest/concepts/models/>) · [추가 출처 1](<https://pydantic.dev/docs/validation/latest/concepts/json_schema/>).
- [GNU Grep 3.12 Manual, Matching Control(`-e`), Other Options(`--`), Exit Status](<https://www.gnu.org/s/grep/manual/grep.html>).
- [MITRE, CWE-236, Improper Handling of Undefined Parameters](<https://cwe.mitre.org/data/definitions/236.html>).
- [MITRE, CWE-1286, Improper Validation of Syntactic Correctness of Input](<https://cwe.mitre.org/data/definitions/1286.html>).
- [MITRE, CWE-1284, Improper Validation of Specified Quantity in Input](<https://cwe.mitre.org/data/definitions/1284.html>).
- [MITRE, CWE-1288, Improper Validation of Consistency within Input](<https://cwe.mitre.org/data/definitions/1288.html>).
- [MITRE, CWE-636, Not Failing Securely](<https://cwe.mitre.org/data/definitions/636.html>).
- [MITRE, CWE-392, Missing Report of Error Condition](<https://cwe.mitre.org/data/definitions/392.html>).
- [MITRE, CWE-390, Detection of Error Condition Without Action](<https://cwe.mitre.org/data/definitions/390.html>).
- [MITRE, CWE-424, Improper Protection of Alternate Path](<https://cwe.mitre.org/data/definitions/424.html>).
- [MITRE, CWE-696, Incorrect Behavior Order](<https://cwe.mitre.org/data/definitions/696.html>).
- [MITRE, CWE-909, Missing Initialization of Resource](<https://cwe.mitre.org/data/definitions/909.html>).
- [MITRE, CWE-22, Improper Limitation of a Pathname to a Restricted Directory ('Path Traversal')](<https://cwe.mitre.org/data/definitions/22.html>).
- [MITRE, CWE-59, Improper Link Resolution Before File Access ('Link Following')](<https://cwe.mitre.org/data/definitions/59.html>).
- [MITRE, CWE-88, Improper Neutralization of Argument Delimiters in a Command ('Argument Injection')](<https://cwe.mitre.org/data/definitions/88.html>).
- [MITRE, CWE-155, Improper Neutralization of Wildcards or Matching Symbols](<https://cwe.mitre.org/data/definitions/155.html>).
- [MITRE, CWE-150, Improper Neutralization of Escape, Meta, or Control Sequences](<https://cwe.mitre.org/data/definitions/150.html>).
- [MITRE, CWE-78, Improper Neutralization of Special Elements used in an OS Command ('OS Command Injection')](<https://cwe.mitre.org/data/definitions/78.html>).
- [Model Context Protocol, Specification 2026-07-28, Basic > Statelessness](<https://modelcontextprotocol.io/specification/2026-07-28/basic/index#statelessness>).

<a id="references-3-1"></a>

## 3.1 도구 호출 기록

[해당 절 원문](3/3.1.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [ACPO, Good Practice Guide for Digital Evidence, Version 5 (2011-10), 2.1.3 Principle 3](<https://library.college.police.uk/docs/acpo/digital-evidence-2012.pdf>).
- [Hilgert et al., Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response, arXiv:2506.00274v1 (ICDF2C 2025), p. 13 "Enhancing Transparency in LLM-Driven Analysis", p. 14](<https://arxiv.org/abs/2506.00274v1>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `MCPServer`의 `middleware`와 `ServerMiddleware`](<https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/server.py>) · [추가 출처 1](<https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/context.py>).
- [OWASP, Logging Cheat Sheet](<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 19.2.7–19.2.10](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).
- [Python 3.13 Documentation, contextvars (참고 문서 버전; 실행 환경 미검증)](<https://docs.python.org/3.13/library/contextvars.html>).
- [Python 3.13 Documentation, os.fsync (참고 문서 버전; 실행 환경 미검증)](<https://docs.python.org/3.13/library/os.html#os.fsync>).

<a id="references-3-2"></a>

## 3.2 파생물 관리

[해당 절 원문](3/3.2.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Hilgert et al., "Chances and Challenges of the Model Context Protocol in Digital Forensics and Incident Response", arXiv:2506.00274v1 (ICDF2C 2025), p. 14](<https://arxiv.org/pdf/2506.00274v1>).
- [ISO/IEC 17025:2017, General requirements for the competence of testing and calibration laboratories, 7.5 Technical records, 7.5.2](<https://www.iso.org/standard/17025>).
- [SWGDE 18-F-001, Best Practices for Computer Forensic Examinations, v2.0 (2025-07-28), 4.2.3 Sanitization](<https://swgde.org/wp-content/uploads/2025/09/2025-07-28-Best-Practices-for-Computer-Forensic-Examinations-18-F-001-2.0.pdf>).
- [SWGDE 19-F-003, Best Practices for Archiving Digital and Multimedia Evidence, v1.0 (2020-09-17), 5.1.7 Fixity Checking](<https://www.swgde.org/documents/published-complete-listing/19-f-003-swgde-best-practices-for-archiving-digital-and-multimedia-evidence/>).
- [Levine, Liberatore, "DEX: Digital Evidence Provenance Supporting Reproducibility and Comparison", Digital Investigation 6 (DFRWS 2009) S48-S56, Abstract, 1 Introduction, 3.1 The Details of DEX, 3.2 Three Layers of Wrapped Tools (doi:10.1016/j.diin.2009.06.011)](<http://forensics.umass.edu/pubs/levine.dfrws.2009.pdf>).
- [Garfinkel, "Digital forensics XML and the DFXML toolset", Digital Investigation 8 (2012) 161-174, 3.8 Provenance](<https://simson.net/clips/academic/2012.DI.dfxml.pdf>).
- [W3C, PROV-DM, W3C Recommendation 2013-04-30, 5.1.3 Generation, 5.1.4 Usage, 5.1.8 Invalidation, 5.2.1 Derivation, 5.2.2 Revision](<https://www.w3.org/TR/2013/REC-prov-dm-20130430/>).
- [Model Context Protocol Specification 2026-07-28, Server Features > Tools, Error Handling과 상태 handle에 관한 비규범 지침](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).
- MITRE, Common Weakness Enumeration: [CWE-22](<https://cwe.mitre.org/data/definitions/22.html>) Improper Limitation of a Pathname to a Restricted Directory ('Path Traversal'), [CWE-390](<https://cwe.mitre.org/data/definitions/390.html>) Detection of Error Condition Without Action, [CWE-459](<https://cwe.mitre.org/data/definitions/459.html>) Incomplete Cleanup, [CWE-694](<https://cwe.mitre.org/data/definitions/694.html>) Use of Multiple Resources with Duplicate Identifier, [CWE-696](<https://cwe.mitre.org/data/definitions/696.html>) Incorrect Behavior Order, [CWE-754](<https://cwe.mitre.org/data/definitions/754.html>) Improper Check for Unusual or Exceptional Conditions, [CWE-820](<https://cwe.mitre.org/data/definitions/820.html>) Missing Synchronization, [CWE-909](<https://cwe.mitre.org/data/definitions/909.html>) Missing Initialization of Resource.

<a id="references-4-1"></a>

## 4.1 실행 결과 상태 구분

[해당 절 원문](4/4.1.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [Model Context Protocol, Specification 2026-07-28, Tools (Error Handling)](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).
- [Model Context Protocol, Specification 2026-07-28, Schema Reference (CallToolResult)](<https://modelcontextprotocol.io/specification/2026-07-28/schema#calltoolresult>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `mcp.server.mcpserver.exceptions` (`ToolError`, `UnexpectedToolError`)](<https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/exceptions.py>).
- [GNU Project, GNU Grep Manual, Exit Status](<https://www.gnu.org/software/grep/manual/html_node/Exit-Status.html>).
- [MITRE, CWE-252 Unchecked Return Value](<https://cwe.mitre.org/data/definitions/252.html>).
- [MITRE, CWE-754 Improper Check for Unusual or Exceptional Conditions](<https://cwe.mitre.org/data/definitions/754.html>).
- [MITRE, CWE-392 Missing Report of Error Condition](<https://cwe.mitre.org/data/definitions/392.html>).
- [MITRE, CWE-393 Return of Wrong Status Code](<https://cwe.mitre.org/data/definitions/393.html>).
- [MITRE, CWE-209 Generation of Error Message Containing Sensitive Information](<https://cwe.mitre.org/data/definitions/209.html>).
- [Python 3.13 Documentation, subprocess, run(), CompletedProcess.returncode, TimeoutExpired](<https://docs.python.org/3.13/library/subprocess.html>).

<a id="references-4-2"></a>

## 4.2 결과 해석 정보와 증거 텍스트의 구분

[해당 절 원문](4/4.2.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [NIST, NIST SP 800-86 Guide to Integrating Forensic Techniques into Incident Response, 2006, §3.4 Reporting, 3-6쪽](<https://doi.org/10.6028/NIST.SP.800-86>).
- [Model Context Protocol, MCP Python SDK v2.3.0, `mcp.server.mcpserver.exceptions` (`ToolError`)](<https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/src/mcp/server/mcpserver/exceptions.py>).
- [F. Breitinger, J. Gruber, C. Hargreaves, J.-N. Hilgert, G. Michelet, M. Scanlon, Prompt Injection Through Forensic Evidence: A Taxonomy and Proof of Concept of Anti-Forensic Attacks on LLM-Assisted Digital Investigations, arXiv:2610.29747, 2026, §2.2, §6, §7.2](<https://arxiv.org/abs/2610.29747>).
- [MITRE, CWE-223 Omission of Security-relevant Information](<https://cwe.mitre.org/data/definitions/223.html>).
- [MITRE, CWE-451 User Interface (UI) Misrepresentation of Critical Information](<https://cwe.mitre.org/data/definitions/451.html>).
- [MITRE, CWE-115 Misinterpretation of Input](<https://cwe.mitre.org/data/definitions/115.html>).
- [MITRE, CWE-392 Missing Report of Error Condition](<https://cwe.mitre.org/data/definitions/392.html>).
- [MITRE, CWE-1025 Comparison Using Wrong Factors](<https://cwe.mitre.org/data/definitions/1025.html>).
- [MITRE, CWE-1023 Incomplete Comparison with Missing Factors](<https://cwe.mitre.org/data/definitions/1023.html>).
- [MITRE, CWE-140 Improper Neutralization of Delimiters](<https://cwe.mitre.org/data/definitions/140.html>).
- [MITRE, CWE-1427 Improper Neutralization of Input Used for LLM Prompting](<https://cwe.mitre.org/data/definitions/1427.html>).
- [MITRE, CWE-221 Information Loss or Omission](<https://cwe.mitre.org/data/definitions/221.html>).
- [MITRE, CWE-176 Improper Handling of Unicode Encoding](<https://cwe.mitre.org/data/definitions/176.html>).
- [IETF, RFC 3339, Date and Time on the Internet: Timestamps](<https://www.rfc-editor.org/rfc/rfc3339.html>).
- [Python 3.13 Documentation, datetime, fromtimestamp(), fromisoformat(), isoformat()](<https://docs.python.org/3.13/library/datetime.html>).
- [UK Forensic Science Regulator, Code of Practice, Version 2 (2025-05), 19.2.3 (작업·해석 추적성)](<https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2/forensic-science-activities-statutory-code-of-practice-version-2-accessible>).
- [Model Context Protocol, Specification 2026-07-28, Server > Tools (Structured Content, Output Schema)](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).

<a id="references-4-3"></a>

## 4.3 응답 크기와 시간 관리

[해당 절 원문](4/4.3.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [한국정보통신기술협회(TTA), TTAK.KO-12.0081 컴퓨터 포렌식을 위한 디지털 증거 분석도구 요구사항, 2008, §5(본문 8쪽)](<https://committee.tta.or.kr/summary/standard_view.jsp?by=asc&nowPage=9&nowSu=258&order=standard_no&pk_num=TTAK.KO-12.0081&publish_year=2008&section=0>).
- [ISO/IEC, ISO/IEC 27042:2015 Guidelines for the analysis and interpretation of digital evidence, 2015](<https://www.iso.org/standard/44406.html>).
- [Model Context Protocol, Specification 2026-07-28, Pagination](<https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination>).
- [Model Context Protocol, Specification 2026-07-28, Tools(Structured Content, Output Schema, Resource Links, Security Considerations)](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>).
- [MITRE, CWE-770 Allocation of Resources Without Limits or Throttling](<https://cwe.mitre.org/data/definitions/770.html>).
- [MITRE, CWE-1088 Synchronous Access of Remote Resource without Timeout](<https://cwe.mitre.org/data/definitions/1088.html>).
- [MITRE, CWE-222 Truncation of Security-relevant Information](<https://cwe.mitre.org/data/definitions/222.html>).
- [MITRE, CWE-223 Omission of Security-relevant Information](<https://cwe.mitre.org/data/definitions/223.html>).
- [MITRE, CWE-393 Return of Wrong Status Code](<https://cwe.mitre.org/data/definitions/393.html>).
- [MITRE, CWE-135 Incorrect Calculation of Multi-Byte String Length](<https://cwe.mitre.org/data/definitions/135.html>).
- [MITRE, CWE-684 Incorrect Provision of Specified Functionality](<https://cwe.mitre.org/data/definitions/684.html>).
- [OWASP, API4:2023 Unrestricted Resource Consumption. Is the API Vulnerable?, How To Prevent](<https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/>).

<a id="references-4-4"></a>

## 4.4 민감 정보 관리

[해당 절 원문](4/4.4.md#%EC%B0%B8%EA%B3%A0%EC%9E%90%EB%A3%8C)

- [OWASP, Logging Cheat Sheet, OWASP Cheat Sheet Series, Data to exclude](<https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude>).
- [MITRE, CWE-522 Insufficiently Protected Credentials](<https://cwe.mitre.org/data/definitions/522.html>).
- [MITRE, CWE-319 Cleartext Transmission of Sensitive Information](<https://cwe.mitre.org/data/definitions/319.html>).
- [MITRE, CWE-295 Improper Certificate Validation](<https://cwe.mitre.org/data/definitions/295.html>).
- [MITRE, CWE-201 Insertion of Sensitive Information Into Sent Data](<https://cwe.mitre.org/data/definitions/201.html>).
- [MITRE, CWE-1188 Initialization of a Resource with an Insecure Default](<https://cwe.mitre.org/data/definitions/1188.html>).
- [MITRE, CWE-918 Server-Side Request Forgery (SSRF)](<https://cwe.mitre.org/data/definitions/918.html>).
- [OWASP, Server-Side Request Forgery Prevention Cheat Sheet](<https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html>).
- [OWASP, Secrets Management Cheat Sheet, 2.3 Access Control, 2.8 TLS Everywhere](<https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>).
- [HTTPX, SSL](<https://www.python-httpx.org/advanced/ssl/>).
- [Python 3.13 Documentation, ipaddress, ip_network()](<https://docs.python.org/3.13/library/ipaddress.html>).
- [Volatility 3 v2.28.0, CLI Manual, --offline](<https://volatility3.readthedocs.io/en/v2.28.0/vol-cli.html>).
- [Model Context Protocol, Specification 2026-07-28, Server > Tools > Security Considerations (클라이언트 권고와 서버의 별도 전송 통제 구분)](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools#security-considerations>).

[전체 목차](index.md)
