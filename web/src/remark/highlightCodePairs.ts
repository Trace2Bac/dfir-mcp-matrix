// 가이드 코드 사례에서 "권장하지 않는 코드 예시"와 바로 뒤 "권장 코드 예시"의 코드를 줄 단위로 비교해,
// 두 코드가 다른 줄에 색을 칠한다. 권장하지 않는 코드의 줄은 bad-line, 권장 코드의 줄은 good-line으로 표시한다.
// 표시는 Docusaurus의 magic comment로 넣고(docusaurus.config.ts의 prism.magicComments), 원고 파일은 바꾸지 않는다.

type Node = {type: string; value?: string; lang?: string; children?: Node[]};

const BAD_LABEL = '권장하지 않는 코드 예시';
const GOOD_LABEL = '권장 코드 예시';
const COMMENT: Record<string, string> = {py: '#', python: '#', sh: '#', bash: '#', js: '//', ts: '//'};

function label(node: Node): string | null {
  if (node.type !== 'paragraph' || node.children?.length !== 1) return null;
  const strong = node.children[0];
  if (strong.type !== 'strong') return null;
  return (strong.children ?? []).map((c) => c.value ?? '').join('').trim();
}

// 공백만 다른 줄은 같은 줄로 본다. 빈 줄은 비교에서 빼고 칠하지 않는다.
const key = (line: string) => line.trim().replace(/\s+/g, ' ');

// 두 줄 목록의 최장 공통 부분열에 들어가지 않는 줄 번호를 돌려준다
function changed(a: string[], b: string[]): [Set<number>, Set<number>] {
  const n = a.length, m = b.length;
  const dp = Array.from({length: n + 1}, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = key(a[i]) === key(b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ka = new Set<number>(), kb = new Set<number>();
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (key(a[i]) === key(b[j])) { ka.add(i++); kb.add(j++); }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const da = new Set<number>(), db = new Set<number>();
  a.forEach((l, k) => { if (!ka.has(k) && l.trim()) da.add(k); });
  b.forEach((l, k) => { if (!kb.has(k) && l.trim()) db.add(k); });
  return [da, db];
}

function mark(code: Node, lines: string[], marks: Set<number>, magic: string): void {
  const c = COMMENT[code.lang ?? ''];
  if (!c || marks.size === 0) return;
  const out: string[] = [];
  lines.forEach((l, k) => {
    if (marks.has(k)) out.push(`${l.match(/^\s*/)![0]}${c} ${magic}`);
    out.push(l);
  });
  code.value = out.join('\n');
}

function walk(node: Node): void {
  const kids = node.children;
  if (!kids) return;
  for (let i = 0; i < kids.length; i++) {
    if (label(kids[i]) !== BAD_LABEL) continue;
    const bad = kids[i + 1];
    const goodLabelAt = kids.findIndex((k, j) => j > i + 1 && label(k) !== null);
    if (bad?.type !== 'code' || goodLabelAt < 0 || label(kids[goodLabelAt]) !== GOOD_LABEL) continue;
    const good = kids[goodLabelAt + 1];
    if (good?.type !== 'code') continue;
    const a = (bad.value ?? '').split('\n'), b = (good.value ?? '').split('\n');
    const [da, db] = changed(a, b);
    mark(bad, a, da, 'bad-line');
    mark(good, b, db, 'good-line');
  }
  kids.forEach(walk);
}

export default function highlightCodePairs() {
  return (tree: Node) => walk(tree);
}
