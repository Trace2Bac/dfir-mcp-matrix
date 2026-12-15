"""1·3장 verifications.csv를 dfir-mcp-bench에서 가져온다.

python tools/import_bench_pocs_ch13.py <dfir-mcp-bench 저장소 경로>

공용 도구 import_bench_pocs.py를 ch1, ch3에만 돌린다. 모델 실험의 판정을 세는 방식만 다르다.

- 모델은 results/<before|after>/ 아래 이름이 claude-로 시작하는 폴더만 본다(fixture-24-bytes, rerun-* 같은 폴더는 모델이 아니다).
- 판정은 그 모델 폴더 바로 아래 run-N/review.yaml만 센다. 1·3장 모델 실험은 수정 전과 후를 판정 10번으로 고정했고,
  그 밖의 실행은 beyond-first-10-judged/와 not-judged/에 두므로 세지 않는다.

나머지(PoC 줄, 서버 실험 줄, bench 커밋 확인, 근거 링크, 사람이 적은 줄 유지)는 공용 도구와 같다.
공용 도구를 장을 적지 않고 돌리면 1·3장 줄을 다시 쓰므로, 공용 도구는 ch2,ch4를 적어서 돌린다.
"""
import os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_bench_pocs as base

RUN = re.compile(r"run-\d+$")
VERDICT = re.compile(r"verdict:\s*'?(found|partial|missed|false positive)")


def exp_counts(edir, label):
    """{모델: {판정: 수}} - results/<label>/claude-*/run-N/review.yaml만"""
    out = {}
    root = os.path.join(edir, "results", label)
    if not os.path.isdir(root):
        return out
    for model in sorted(os.listdir(root)):
        mdir = os.path.join(root, model)
        if not model.startswith("claude-") or not os.path.isdir(mdir):
            continue
        c = {}
        for run in os.listdir(mdir):
            f = os.path.join(mdir, run, "review.yaml")
            if not RUN.match(run) or not os.path.isfile(f):
                continue
            m = VERDICT.search(open(f, encoding="utf-8").read())
            if m:
                c[m[1]] = c.get(m[1], 0) + 1
        if c:
            out[model] = c
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    base.exp_counts = exp_counts
    sys.argv = [sys.argv[0], sys.argv[1], "ch1,ch3"]
    base.main()
