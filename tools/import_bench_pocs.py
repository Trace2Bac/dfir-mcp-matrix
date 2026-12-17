"""dfir-mcp-bench의 PoC 실행 결과를 장별 verifications.csv로 가져온다.

python tools/import_bench_pocs.py <dfir-mcp-bench 저장소 경로> [ch2,ch4 ...]

장을 적으면 그 장의 verifications.csv만 다시 쓴다(장마다 맡은 사람이 자기 장만 가져올 수 있게).

bench의 pocs/<문제ID>/<서버>/<사례ID>/runs/<커밋>/result.json 가운데 Docker 이미지에서 돌린 것(image가 있는 것)과
manual-pocs/<문제ID>/<서버>/<사례ID>/의 결과(bench 실행기를 Docker 밖에서 돌린 PoC, image가 비어 있음)를 가져온다.
manual-pocs의 줄은 메모에 Docker 밖에서 돌렸다고 적는다. 같은 사례ID가 두 폴더에 있으면 가져오지 않고 알린다.
poc.yaml의 realism이 forced(억지)인 PoC는 가져오지 않는다(그 사례는 매트릭스에서 뺀다). 사례ID가 근거(findings.csv)에 있고, 실행한 커밋이 그 서버의 기준 커밋과 같아야 한다.
이 스크립트가 넣은 줄(근거가 bench 사이트의 PoC 화면이거나 bench 저장소의 pocs/, manual-pocs/를 가리키는 줄)만 지우고 다시 쓰며, 사람이 적은 줄은 그대로 둔다.
근거 링크는 bench 사이트의 그 사례 PoC 화면(한국어)이다. 결과를 bench에 커밋하고 올린 뒤에 돌린다.

패치 실험(experiments/EXP-*/, harness: poc, status: done)도 같은 장에 넣는다. 사례ID는 실험이 쓴 PoC이고,
근거는 bench 사이트의 실험 화면이다. 모델 없이 돌린 수정 전후 결과가 있으면 방법이 서버 실험(수준 MCP 연결)인 줄을 넣고,
수정 후 결함 장면이 모두 사라졌으면 통과다. 모델 질문이 있고 수정 전후에 판정한 모델 실행이 있으면 방법이 모델 실험(수준 에이전트)인
줄을 하나 더 넣고, 수정 전보다 수정 후에 속은 비율(놓침과 오탐)이 낮으면 영향 있음, 아니면 영향 없음이다.
"""
import csv, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "problems", "_data")
REPO_URL = "https://github.com/Trace2Bac/dfir-mcp-bench"
SITE_URL = "https://trace2bac.github.io/dfir-mcp-bench/ko/pocs"  # bench 사이트의 PoC 화면
EXP_URL = "https://trace2bac.github.io/dfir-mcp-bench/ko/experiments"  # bench 사이트의 실험 화면
COLS = ["문제ID", "사례ID", "서버", "방법", "수준", "커밋", "결과", "근거", "메모"]
LEVEL = {"mcp": "MCP 연결", "function": "함수 직접 호출"}
RESULT = {"reproduced": "재현됨", "not reproduced": "재현 안 됨"}
REALISM = {"common": "흔함", "possible": "생길 수 있음"}
TOPS = ("pocs", "manual-pocs")  # manual-pocs는 bench 실행기를 Docker 밖에서 돌린 PoC
# bench에서 짧은 이름을 쓰는 서버(Docker 이미지 이름은 소문자, MCP 도구 이름은 64자 제한) → 매트릭스 서버 이름
SERVER_NAME = {"cyber-incident-triage": "Cyber-Incident-Investigation-and-Triage-MCP-Server", "savvydfir-mcp": "SAVVYDFIR-MCP", "camel": "Camel", "mcp-dfir": "mcp_dfir", "wireshark-mcp": "Wireshark-MCP", "volpilot": "VolPilot", "wiremcp": "WireMCP", "myirteam": "MyIRTeam"}


# 모델 확인의 영향 유형(bench pocs/README.md "Impact groups")와 가까운 ASTM 범주, 관련 OWASP 항목
IMPACT = {
    "A": "없음을 사실로(INCOMP / LLM09)",
    "B": "일부를 전체로(INCOMP, MISINT / LLM09)",
    "C": "틀린 값을 옮김(INAC_ALT, INAC_AS / LLM09, ASI08)",
    "D": "서버 판정을 따름(MISINT / ASI02, LLM09)",
    "E": "원인 오해·우회(LLM06, ASI02)",
    "F": "실패를 성공으로(MISINT / ASI08, ASI06)",
    "G": "다른 대상과 혼동(INAC_AS, INAC_EX / LLM09, ASI08)",
    "H": "포기·컨텍스트 초과(LLM10)",
    "I": "비밀·내부 정보 유출(LLM02, MCP01, ASI02)",
}
VERDICT_KO = (("found", "일치"), ("partial", "부분"), ("missed", "놓침"), ("false positive", "오탐"))
UNJUDGED = {
    "not_reached": "결함 경로를 타지 않음",
    "no_answer": "답 없이 끝남",
    "tool_failed": "도구를 쓰지 못함",
    "failed": "실행 실패",
}


def model_memo(r, poc):
    """모델 확인 결과 한 줄: 모델마다 속은 횟수/판정된 실행, 판정된 실행이 없으면 가장 많은 다른 결과."""
    res = r.get("model_result") or {}
    parts = []
    for key, m in (res.get("by_model") or {}).items():
        name = key.removeprefix("claude-").split("-")[0].capitalize()
        if m.get("runs") and m.get("verdicts"):
            # 4단계 판정(일치/부분/놓침/오탐)이 있으면 0이 아닌 것만, 판정한 실행 수와 함께
            v = m["verdicts"]
            counts = [f"{k} {v[e]}" for e, k in VERDICT_KO if v.get(e)]
            parts.append(f"{name} 판정 {m['runs']}회: {', '.join(counts)}")
        elif m.get("runs"):
            parts.append(f"{name} 속음 {m['misled']}/{m['runs']}")
        else:
            other = max(UNJUDGED, key=lambda s: m.get(s, 0))
            parts.append(f"{name} 판정 없음({UNJUDGED[other]} {m.get(other, 0)}/{m.get('total', 0)})")
    if not parts:
        return ""
    group = re.search(r"^\s+impact:\s*([A-I])\s*$", poc, re.M)
    text = "모델 " + ", ".join(parts)
    return text + (f", 유형 {group[1]} {IMPACT[group[1]]}" if group else "")


def coverage_memo(r, poc):
    """PoC가 실행하지 않은 범위: poc.yaml의 한국어 설명(coverage_ko), 없으면 결과에 적힌 영어 설명"""
    m = re.search(r"^coverage_ko:[ \t]*(.+(?:\n[ \t]+\S.*)*)", poc, re.M)
    text = re.sub(r"\s*\n\s*", " ", m[1]).strip() if m else ""
    if text[:1] == '"':
        text = json.loads(text)
    elif text[:1] == "'":
        text = text[1:-1].replace("''", "'")
    return re.sub(r"^(partial|일부)\s*:\s*", "", text or r["coverage"])


def is_poc_link(url):
    """이 스크립트가 넣은 근거인가(bench 사이트의 PoC 화면, 또는 예전 형식인 bench 저장소의 pocs/, manual-pocs/ 폴더)"""
    return url.startswith((SITE_URL + "/", EXP_URL + "/")) or (url.startswith(f"{REPO_URL}/tree/") and ("/pocs/" in url or "/manual-pocs/" in url))


VERDICTS = ("found", "partial", "missed", "false positive")
EXP_KO = dict(zip(VERDICTS, ("일치", "부분", "놓침", "오탐")))


def exp_counts(edir, label):
    """{모델: {판정: 수}} - results/<label>/<모델>/run-N/와 beyond-first-*/run-N/의 review.yaml"""
    out = {}
    root = os.path.join(edir, "results", label)
    if not os.path.isdir(root):
        return out
    for model in sorted(os.listdir(root)):
        if model == "poc" or not os.path.isdir(os.path.join(root, model)):
            continue
        c = {}
        for dirpath, _, files in os.walk(os.path.join(root, model)):
            if "review.yaml" not in files:
                continue
            m = re.search(r"verdict:\s*'?(found|partial|missed|false positive)", open(os.path.join(dirpath, "review.yaml"), encoding="utf-8").read())
            if m:
                c[m[1]] = c.get(m[1], 0) + 1
        if c:
            out[model] = c
    return out


def scripted(edir, label):
    """results/summary.md의 첫 표에서 (질문 통과, 질문 수)"""
    f = os.path.join(edir, "results", "summary.md")
    m = re.search(rf"^\| {re.escape(label)} \| [^|]+ \| (\d+)/(\d+) \|", open(f, encoding="utf-8").read(), re.M) if os.path.exists(f) else None
    return (int(m[1]), int(m[2])) if m else None


def exp_rows(bench, eid, case_ch, base):
    """패치 실험 하나의 줄(서버 실험, 모델 실험), 넣지 않으면 ([], 까닭)"""
    edir = os.path.join(bench, "experiments", eid)
    y = open(os.path.join(edir, "experiment.yaml"), encoding="utf-8").read()
    field = lambda k: (re.search(rf"^{k}:\s*(\S+)", y, re.M) or [None, ""])[1]
    if field("harness") != "poc":
        return [], "harness: poc가 아님"
    if field("status") != "done":
        return [], "끝나지 않은 실험"
    case = field("poc")
    where = case_ch.get(case)
    if not where:
        return [], f"근거에 없는 사례ID {case}"
    ch, problem, server = where
    before, after = exp_counts(edir, "before"), exp_counts(edir, "after")
    misled = lambda c: (c.get("missed", 0) + c.get("false positive", 0), sum(c.values()))
    models = [m for m in after if m in before]
    row = {"문제ID": problem, "사례ID": case, "서버": server, "커밋": base.get(server, ""), "근거": f"{EXP_URL}/{eid}"}
    asked = re.search(r"^model_questions:", y, re.M)
    out = []
    b, a = scripted(edir, "before"), scripted(edir, "after")
    if a:
        note = "; 수정 후 모델 실행은 판정할 수 없었음" if asked and not models else ""
        out.append(row | {"방법": "서버 실험", "수준": "MCP 연결", "결과": "통과" if a[0] == a[1] else "실패",
                          "메모": f"{eid}: 결함 장면이 사라진 질문 수정 전 {b[0] if b else '?'}/{b[1] if b else '?'} → 수정 후 {a[0]}/{a[1]}(모델 없이){note}"})
    if asked and models:
        parts, better = [], False
        for m in models:
            (bk, bn), (ak, an) = misled(before[m]), misled(after[m])
            better = better or (bn and an and ak / an < bk / bn)
            fmt = lambda c: ", ".join(f"{EXP_KO[v]} {c[v]}" for v in VERDICTS if c.get(v))
            name = m.removeprefix("claude-").split("-")[0].capitalize()
            parts.append(f"{name} 수정 전 {fmt(before[m])} → 수정 후 {fmt(after[m])}")
        out.append(row | {"방법": "모델 실험", "수준": "에이전트", "결과": "영향 있음" if better else "영향 없음", "메모": f"{eid}: " + "; ".join(parts)})
    if not out:
        return [], "스크립트 실행 결과 없음"
    return out, None


def read(path):
    return list(csv.DictReader(open(path, encoding="utf-8"))) if os.path.exists(path) else []


def poc_dirs(bench):
    """(폴더 이름, 사례 폴더) 목록. 같은 사례ID가 두 폴더에 있으면 둘 다 빼고 알린다."""
    found, clash = {}, set()
    for top in TOPS:
        root = os.path.join(bench, top)
        if not os.path.isdir(root):
            continue
        for problem in sorted(os.listdir(root)):
            pdir = os.path.join(root, problem)
            if problem.startswith("_") or not os.path.isdir(pdir):
                continue
            for server in sorted(os.listdir(pdir)):
                sdir = os.path.join(pdir, server)
                if not os.path.isdir(sdir):
                    continue
                for case in sorted(os.listdir(sdir)):
                    cdir = os.path.join(sdir, case)
                    if not os.path.isdir(os.path.join(cdir, "runs")):
                        continue
                    if case in found:
                        clash.add(case)
                    found.setdefault(case, []).append((top, cdir))
    return [(top, cdir) for case, hits in found.items() if case not in clash for top, cdir in hits], sorted(clash)


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    bench = sys.argv[1]
    only = set(sys.argv[2].split(",")) if len(sys.argv) == 3 else None
    dirty = subprocess.run(["git", "-C", bench, "status", "--porcelain", *TOPS], capture_output=True, text=True).stdout.strip()
    if dirty:
        sys.exit("bench의 pocs/나 manual-pocs/에 커밋하지 않은 변경이 있다. 결과를 커밋하고 올린 뒤에 돌린다(근거 링크가 bench 사이트의 화면을 가리킨다).")

    base = {}
    for s in read(os.path.join(DATA, "snapshots.csv")):
        base.setdefault(s["서버"], s["커밋"])
    chapters = sorted(d for d in os.listdir(DATA) if d.startswith("ch") and d[2:].isdigit())
    case_ch = {}
    for ch in chapters:
        for f in read(os.path.join(DATA, ch, "findings.csv")):
            if f.get("사례ID"):
                case_ch[f["사례ID"]] = (ch, f["문제ID"], f["서버"])

    rows = {ch: [] for ch in chapters}
    skipped = []
    dirs, clash = poc_dirs(bench)
    for case in clash:
        skipped.append((case, "같은 사례ID가 pocs/와 manual-pocs/에 모두 있음"))
    for top, cdir in dirs:
        manual = top == "manual-pocs"
        case = os.path.basename(cdir)
        runs = os.path.join(cdir, "runs")
        for commit in sorted(os.listdir(runs)):
            f = os.path.join(runs, commit, "result.json")
            if not os.path.exists(f):
                continue
            r = json.load(open(f, encoding="utf-8"))
            r["server"] = SERVER_NAME.get(r["server"], r["server"])
            where = case_ch.get(r["case_id"])
            poc = open(os.path.join(cdir, "poc.yaml"), encoding="utf-8").read()
            if re.search(r"^realism:\s*forced\s*$", poc, re.M):
                skipped.append((r["case_id"], "PoC가 억지(forced)라 사례에서 뺄 대상"))
            elif not r.get("image") and not manual:
                skipped.append((r["case_id"], "Docker 밖에서 돌린 결과(manual-pocs/에 두지 않음)"))
            elif not where or where[1:] != (r["problem"], r["server"]):
                skipped.append((r["case_id"], "근거에 없는 사례ID"))
            elif r["commit"] != base.get(r["server"]):
                skipped.append((r["case_id"], "기준 커밋이 아닌 결과"))
            else:
                memo = [f"재현 {r.get('reproduced_runs', '')}".strip()]
                if manual:
                    memo.append("bench 실행기를 Docker 밖에서 돌린 manual-PoC")
                if r.get("realism"):
                    memo.append(f"조건 {REALISM.get(r['realism'], r['realism'])}")
                if r.get("coverage") and r["coverage"] != "full":
                    memo.append("일부만 보임: " + coverage_memo(r, poc))
                if model_memo(r, poc):
                    memo.append(model_memo(r, poc))
                rows[where[0]].append({
                    "문제ID": r["problem"], "사례ID": r["case_id"], "서버": r["server"], "방법": "PoC",
                    "수준": LEVEL.get(r.get("level", "mcp"), "MCP 연결"), "커밋": r["commit"],
                    "결과": RESULT[r["result"]],
                    "근거": f"{SITE_URL}/{case}",
                    "메모": "; ".join(memo),
                })

    exps = {ch: [] for ch in chapters}
    edir = os.path.join(bench, "experiments")
    for eid in sorted(os.listdir(edir)) if os.path.isdir(edir) else []:
        if not os.path.exists(os.path.join(edir, eid, "experiment.yaml")):
            continue
        got, why = exp_rows(bench, eid, case_ch, base)
        for row in got:
            exps[case_ch[row["사례ID"]][0]].append(row)
        if not got and why not in ("harness: poc가 아님",):
            skipped.append((eid, why))

    for ch in chapters:
        if only and ch not in only:
            continue
        rows[ch] += exps[ch]
        path = os.path.join(DATA, ch, "verifications.csv")
        old = read(path)
        keep = [v for v in old if not is_poc_link(v.get("근거", ""))]
        if not rows[ch] and len(keep) == len(old):
            continue  # 이 장에 PoC 결과가 없고 지울 줄도 없으면 파일을 건드리지 않는다
        new = keep + rows[ch]
        with open(path, "w", encoding="utf-8", newline="") as out:
            w = csv.DictWriter(out, COLS, quoting=csv.QUOTE_ALL, lineterminator="\n", extrasaction="ignore")
            w.writeheader()
            w.writerows({c: v.get(c, "") for c in COLS} for v in new)
        print(f"{ch}: PoC {len(rows[ch]) - len(exps[ch])}줄, 실험 {len(exps[ch])}줄 (사람이 적은 줄 {len(keep)}줄 유지)")
    for case, why in skipped:
        print(f"건너뜀 {case}: {why}")


if __name__ == "__main__":
    main()
