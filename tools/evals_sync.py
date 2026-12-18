"""보안평가 안내서(L1) 원고를 evals/로 옮긴다.

python tools/evals_sync.py <dfir-mcp-standard-docs/L1 경로> [저장소 루트]

원고는 dfir-mcp-standard-docs 저장소의 L1/에서 쓴다. 이 스크립트는 그 파일을 옮기고,
화면에 필요한 것만 바꾼다(가이드 탭의 tools/guide_sync.py와 같은 방식).
- 폴더·파일 이름을 짧은 영문으로 바꾼다: 안내사항 → notice/1.md…, 제3장 제4절 → 3/3.4.md,
  부록 → appendix.md, 참고문헌 → references.md, 장 README → 장 목차 index.md
- 전체 목차(README.md)는 사이드바가 대신하므로 옮기지 않고 그 링크를 지운다
- 구판 보존 문서(부록_기존_검토_기록.md)는 옮기지 않고, 그 링크는 원고 저장소 주소로 바꾼다
- 원고 사이의 링크(Markdown 링크와 <a href>)를 바뀐 이름에 맞춘다
- "L1"이라는 이름은 화면에서 뺀다
- 안내사항은 가이드 탭처럼 한 쪽(notice.md)으로 합치고, 미정 항목(제·개정 이력, 버전)을 빼고 라이선스·오류 제보를 링크로 바꾼다
- 제목 앞에 앵커만 있으면 제목을 맨 앞으로 옮겨 사이드바·쪽 제목에 쓰이게 한다
"""
import json, os, re, shutil, sys
from urllib.parse import unquote

SRC = os.path.abspath(sys.argv[1])
ROOT = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(ROOT, "evals")
REPO = "https://github.com/Trace2Bac/dfir-mcp-standard-docs/blob/main/L1/"
TOP = {"부록.md": ("appendix.md", 10), "참고문헌.md": ("references.md", 11)}
# 옮기지 않고 링크도 지운다. 제·개정 이력은 "아직 확정되지 않았다"는 내용뿐이라 화면에서 뺀다
DROP_FILES = {"README.md", "00_안내사항/02_제·개정_이력.md"}
NOTICE = {1: "info", 3: "review", 4: "license"}
EXTERNAL_FILES = {"부록_기존_검토_기록.md"}    # 옮기지 않고 링크는 원고 저장소로
DROP = "@@drop@@"
MD_LINK = re.compile(r"\]\(([^)\s#]+)(#[^)\s]*)?\)")
HTML_LINK = re.compile(r'<a href="([^"#]+?\.md)(#[^"]*)?">(.*?)</a>', re.S)


def chapter(dirname):
    m = re.match(r"제(\d+)장", dirname)
    return int(m.group(1)) if m else 0


def target(rel):
    """원고 경로(L1 기준) → evals/ 안의 경로와 사이드바 순서"""
    parts = rel.split("/")
    if len(parts) == 1:
        return TOP[parts[0]]
    if parts[0] == "00_안내사항":
        if parts[1] == "README.md":
            return "notice/index.md", 0
        n = int(parts[1][:2])
        return f"notice/{NOTICE[n]}.md", n
    ch = chapter(parts[0])
    if parts[1] == "README.md":
        return f"{ch}/index.md", 0
    sec = int(re.match(r"제(\d+)절", parts[1]).group(1))
    return f"{ch}/{ch}.{sec}.md", sec


files = {}
for dirpath, _, names in os.walk(SRC):
    for name in names:
        if not name.endswith(".md"):
            continue
        rel = os.path.relpath(os.path.join(dirpath, name), SRC).replace(os.sep, "/")
        if rel in DROP_FILES or rel in EXTERNAL_FILES:
            continue
        files[rel] = target(rel)


def resolve(url, here, new_here):
    """원고 안 상대 링크 → 새 링크(없으면 None, 지울 링크면 DROP)"""
    src = os.path.normpath(os.path.join(here, unquote(url))).replace(os.sep, "/")
    if src in DROP_FILES:
        return DROP
    if src in EXTERNAL_FILES:
        return REPO + src
    if src in files:
        return os.path.relpath(files[src][0], new_here or ".").replace(os.sep, "/")
    if src.startswith("../"):
        return "https://github.com/Trace2Bac/dfir-mcp-standard-docs/blob/main/" + src[3:]
    return None


def fix_links(text, rel):
    here, new_here = os.path.dirname(rel), os.path.dirname(files[rel][0])

    def md(m):
        url, frag = m.group(1), m.group(2) or ""
        if re.match(r"[a-z]+:", url):
            return m.group(0)
        new = resolve(url, here, new_here)
        return m.group(0) if new is None else "](" + new + ("" if new == DROP else frag) + ")"

    def html(m):
        # 원고 안 <a href="...md">는 Docusaurus가 고치지 않으므로 Markdown 링크로 바꾼다
        url, frag, body = m.group(1), m.group(2) or "", m.group(3)
        if re.match(r"[a-z]+:", url):
            return m.group(0)
        new = resolve(url, here, new_here)
        if new is None:
            return m.group(0)
        return body if new == DROP else f"[{body}]({new}{frag})"

    text = HTML_LINK.sub(html, MD_LINK.sub(md, text))
    text = re.sub(r"\s*·\s*\[[^\]]*\]\(" + DROP + r"\)", "", text)
    text = re.sub(r"\[[^\]]*\]\(" + DROP + r"\)\s*·\s*", "", text)
    text = re.sub(r"^\[[^\]]*\]\(" + DROP + r"\)\s*\n", "", text, flags=re.M)
    return re.sub(r"\[([^\]]*)\]\(" + DROP + r"\)", r"\1", text)


def title_first(text):
    """제목(# ...) 앞에 앵커(<a id>)만 있으면 제목을 맨 앞으로 옮긴다. Docusaurus는 맨 앞 제목만 쪽 제목으로 쓴다"""
    m = re.match(r"((?:\s*<a id=\"[^\"]+\"></a>\s*)+)(# [^\n]+\n)", text)
    return m.group(2) + "\n" + m.group(1).strip() + "\n" + text[m.end():] if m else text


def rename(text):
    for a, b in [("| L1 보안평가 안내서 |", "| 보안평가 안내서 |"),
                 ("DFIR MCP L1 평가항목", "DFIR MCP 평가항목")]:
        text = text.replace(a, b)
    return text


LICENSE = "https://creativecommons.org/licenses/by/4.0/deed.ko"
ISSUES = "https://github.com/Trace2Bac/dfir-mcp-standard-docs/issues"


def tidy_notice(text, rel):
    """안내사항: 번호(1. 2.)와 미정 항목을 빼고, 라이선스와 기여 안내를 링크로 바꾼다"""
    if not rel.startswith("00_안내사항/"):
        return text
    text = re.sub(r"^\|[^\n]*제·개정 이력[^\n]*\n", "", text, flags=re.M)   # 뺀 쪽의 목차 줄
    text = re.sub(r"^# \d+\. ", "# ", text, flags=re.M)
    text = re.sub(r"\[\d+\. ", "[", text)
    text = re.sub(r"^\| (문서 구분|버전) \|[^\n]*\n", "", text, flags=re.M)   # 문서명과 겹침, 버전 미정
    text = text.replace("# 안내서 재검토 기한", "# 개정 검토")
    text = text.replace("[안내서 재검토 기한]", "[개정 검토]")
    text = text.replace("| 재검토 기한 및 개정 검토 조건 |", "| 평가항목과 검사절차를 다시 검토하는 조건 |")
    text = text.replace("정기 재검토 기한은 아직 확정되지 않았습니다.\n\n", "")
    text = text.replace("| 이용 조건·인용·문의 및 기여 |", "| 이용 조건·인용·오류 제보 |")
    text = text.replace("CC BY 4.0(저작자표시 4.0 국제)", f"[CC BY 4.0(저작자표시 4.0 국제)]({LICENSE})")
    text = re.sub(r"## 문의 및 기여\n\n.*\n\nhttps://github\.com/Trace2Bac/dfir-mcp-standard-docs\s*$",
                  f"## 오류 제보와 개선 제안\n\n안내서의 오류, 개선 사항 및 추가 의견은 [GitHub Issues]({ISSUES})로 알려 주세요.\n",
                  text, flags=re.S)
    # 목차 표의 순서 번호를 다시 매긴다
    n = 0
    def renum(m):
        nonlocal n
        n += 1
        return f"| {n} | ["
    return re.sub(r"^\| \d+ \| \[", renum, text, flags=re.M)


if os.path.isdir(DST):
    shutil.rmtree(DST)
for rel, (out, pos) in files.items():
    path = os.path.join(DST, out)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(os.path.join(SRC, rel), encoding="utf-8") as f:
        text = title_first(tidy_notice(rename(fix_links(f.read(), rel)), rel))
    with open(path, "w", encoding="utf-8") as f:
        f.write(f"---\nsidebar_position: {pos}\n---\n\n{text}")
    if out.endswith("/index.md"):
        folder = os.path.dirname(rel)
        label = "안내사항" if folder == "00_안내사항" else folder.replace("_", " ")
        with open(os.path.join(os.path.dirname(path), "_category_.json"), "w", encoding="utf-8") as f:
            json.dump({"label": label, "position": 1 if folder == "00_안내사항" else chapter(folder) + 1},
                      f, ensure_ascii=False, indent=2)
# 안내사항은 가이드 탭처럼 한 쪽(notice.md)으로 합치고 evals/ 첫 화면으로 둔다
parts = []
for rel in sorted(r for r in files if r.startswith("00_안내사항/") and not r.endswith("README.md")):
    path = os.path.join(DST, files[rel][0])
    with open(path, encoding="utf-8") as f:
        body = f.read().split("---\n", 2)[2]
    body = re.sub(r"^\[안내사항 목차\]\([^)]*\)\s*\n", "", body, flags=re.M)
    body = re.sub(r"^## ", "### ", body, flags=re.M)
    body = re.sub(r"^# (.+)$", lambda m: f"## {len(parts) + 1}. {m.group(1)}", body, count=1, flags=re.M)
    parts.append(body.strip())
shutil.rmtree(os.path.join(DST, "notice"))
with open(os.path.join(DST, "notice.md"), "w", encoding="utf-8") as f:
    f.write("---\nsidebar_position: 1\nslug: /\n---\n\n# 안내사항\n\n" + "\n\n".join(parts) + "\n")
print("evals/ <-", SRC, f"({len(files)} files)")
