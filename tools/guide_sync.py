"""구현 가이드라인(L2) 원고를 guide/로 옮긴다.

python tools/guide_sync.py <dfir-mcp-standard-docs/L2 경로> [저장소 루트]

원고는 dfir-mcp-standard-docs 저장소의 L2/에서 쓴다. 이 스크립트는 그 파일을 옮기고,
화면에 필요한 것만 바꾼다. 원고를 고칠 때는 L2/에서 고친 뒤 이 스크립트를 다시 돌린다.
- 폴더·파일 이름을 문제 매트릭스와 같은 꼴로 바꾼다: 제1장 → 1/, 제1장 제2절 → 1/1.2.md
  (안내사항 → notice.md, 용어표 → glossary.md, 참고문헌 → references.md, 장 README → 장 목차 index.md)
- L2 전체 목차(README.md)는 사이드바가, 통합 참고문헌(참고문헌.md)은 절마다 있는 참고자료가 대신하므로
  옮기지 않고 그 파일을 가리키는 링크를 지운다
- "L2"라는 이름, "가이드라인 1.0"의 판 번호와 다른 안내서(L1)와의 관계를 말하는 문장은 화면에서 뺀다
- 제0장은 번호 없이 "서론"으로 부르고(intro/, 절 번호 0.1·0.2를 빼고), 용어표는 "용어사전"으로 부른다
- 바뀐 이름에 맞춰 원고 사이의 링크를 고친다. L2 밖(저장소 README, LICENSE) 링크는 원고 저장소 주소로 바꾼다
- 사이드바 순서(sidebar_position)를 머리말에 넣고, 장 폴더에 _category_.json(한글 이름, 순서)을 둔다
"""
import json, os, re, shutil, sys
from urllib.parse import unquote

SRC = os.path.abspath(sys.argv[1])
ROOT = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(ROOT, "guide")
REPO = "https://github.com/Trace2Bac/dfir-mcp-standard-docs/blob/main/"
TOP = {"00_안내사항.md": ("notice.md", 1),
       "용어표.md": ("glossary.md", 8)}
SKIP = {"README.md", "참고문헌.md"}
INTRO = ["background", "purpose"]   # 서론 제1절, 제2절
LINK = re.compile(r"\]\(([^)\s#]+)(#[^)\s]*)?\)")
DROP = "@@drop@@"


def chapter(dirname):
    return int(re.match(r"제(\d+)장", dirname).group(1))


def target(rel):
    """원고 경로(L2 기준) → guide/ 안의 경로와 사이드바 순서"""
    parts = rel.split("/")
    if len(parts) == 1:
        return TOP[parts[0]]
    ch = chapter(parts[0])
    folder = "intro" if ch == 0 else str(ch)
    if parts[1] == "README.md":
        return f"{folder}/index.md", 0
    sec = int(re.match(r"제(\d+)절", parts[1]).group(1))
    if ch == 0:
        return f"intro/{INTRO[sec - 1]}.md", sec
    return f"{ch}/{ch}.{sec}.md", sec


# 원고 파일을 모두 모아 새 경로를 정한다
files = {}
for dirpath, _, names in os.walk(SRC):
    for name in names:
        if name.endswith(".md") and not (dirpath == SRC and name in SKIP):
            rel = os.path.relpath(os.path.join(dirpath, name), SRC).replace(os.sep, "/")
            files[rel] = target(rel)


def fix_links(text, rel):
    here = os.path.dirname(rel)
    new_here = os.path.dirname(files[rel][0])

    def sub(m):
        url, frag = m.group(1), m.group(2) or ""
        if re.match(r"[a-z]+:", url):
            return m.group(0)
        src = os.path.normpath(os.path.join(here, unquote(url))).replace(os.sep, "/")
        if src in SKIP:
            return "](" + DROP + ")"
        if src in files:
            return "](" + os.path.relpath(files[src][0], new_here or ".").replace(os.sep, "/") + frag + ")"
        if src.startswith("../"):
            return "](" + REPO + src[3:] + frag + ")"
        return m.group(0)

    text = LINK.sub(sub, text)
    # 지운 목차 링크와 그 앞뒤 구분자(·)를 없애고, 링크만 있던 줄은 지운다
    text = re.sub(r"\s*·\s*\[[^\]]*\]\(" + DROP + r"\)", "", text)
    text = re.sub(r"\[[^\]]*\]\(" + DROP + r"\)\s*·\s*", "", text)
    text = re.sub(r"^\[[^\]]*\]\(" + DROP + r"\)\s*\n", "", text, flags=re.M)
    text = re.sub(r"\[([^\]]*)\]\(" + DROP + r"\)", r"\1", text)   # 문장 안의 링크는 글자만 남긴다
    return text


def rename(text):
    """제0장을 서론으로, 용어표를 용어사전으로 부른다"""
    text = text.replace("# 제0장 서론", "# 서론").replace("[제0장 목차]", "[서론 목차]")
    text = re.sub(r"(^# |\[)0\.\d+ ", r"\1", text, flags=re.M)   # 서론 절 번호(0.1, 0.2)
    text = text.replace("각 절의 참고자료와 참고문헌을 확인한다", "각 절의 참고자료를 확인한다")
    for a, b in [("DFIR MCP 서버 구현 가이드라인(L2)은", "DFIR MCP 서버 구현 가이드라인은"),
                 (" 다른 안내서의 평가 판정과 별도로 사용한다.", ""),
                 (" L2의 변경은 L2 경로에 한정하고, 다른 안내서의 문항이나 판정 기준을 자동 변경하지 않는다.", ""),
                 ("L2의 기술 용어와 표기를", "가이드라인의 기술 용어와 표기를"),
                 ("| L2 표기 |", "| 표기 |"),
                 ("가이드라인 1.0", "가이드라인")]:
        text = text.replace(a, b)
    return re.sub(r"^# (L2 )?용어표", "# 용어사전", text, flags=re.M)


if os.path.isdir(DST):
    shutil.rmtree(DST)
for rel, (out, pos) in files.items():
    path = os.path.join(DST, out)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(os.path.join(SRC, rel), encoding="utf-8") as f:
        text = rename(fix_links(f.read(), rel))
    with open(path, "w", encoding="utf-8") as f:
        # 안내사항을 guide/ 첫 화면으로 둔다
        slug = "slug: /\n" if out == "notice.md" else ""
        f.write(f"---\nsidebar_position: {pos}\n{slug}---\n\n{text}")
    if out.endswith("/index.md"):
        label = "서론" if chapter(os.path.dirname(rel)) == 0 else os.path.dirname(rel).replace("_", " ")
        with open(os.path.join(os.path.dirname(path), "_category_.json"), "w", encoding="utf-8") as f:
            json.dump({"label": label, "position": chapter(os.path.dirname(rel)) + 2},
                      f, ensure_ascii=False, indent=2)
print("guide/ <-", SRC, f"({len(files)} files)")
