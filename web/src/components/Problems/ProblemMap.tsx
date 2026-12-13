import React, { useMemo, useRef, useState } from 'react';
import useIsBrowser from '@docusaurus/useIsBrowser';
import Link from '@docusaurus/Link';
import styles from './ProblemMap.module.css';
import { useProblemQuery, type ProblemsData, type State } from './ProblemDetails';
import { ProblemDrawer, useProblemsData } from './ProblemMatrix';
import Insights from './Insights';

// 장마다 한 가지 색. 관찰된 칸, 장 띠, 문제별 막대에 같이 쓴다.
// 값은 custom.css의 --chapter-N(밝은·어두운 화면마다 색약 검사를 통과한 색)이다
export const CHAPTER_COLOR: Record<string, string> = { '1': 'var(--chapter-1)', '2': 'var(--chapter-2)', '3': 'var(--chapter-3)', '4': 'var(--chapter-4)' };
// 장 색 위에 쓰는 글자색(custom.css --chapter-N-ink)
export const CHAPTER_INK: Record<string, string> = { '1': 'var(--chapter-1-ink)', '2': 'var(--chapter-2-ink)', '3': 'var(--chapter-3-ink)', '4': 'var(--chapter-4-ink)' };

// 지도 배치(SVG 좌표). 칸 하나가 문제 하나 × 서버 하나다
const CELL = 8; // 칸 너비
const STEP = 9; // 칸 너비와 간격
const CELL_H = 14; // 칸 높이(서버 이름을 읽을 수 있게 줄을 넉넉히 둔다)
const ROW = 17; // 줄 높이와 간격
const CELL_GAP = 6; // 항목 사이
const CHAPTER_GAP = 14; // 장 사이
const LABEL_W = 214; // 서버 이름
const BAND_H = 26; // 장 띠
const ID_H = 22; // 항목 번호
const BAR_H = 56; // 문제별 관찰 서버 수 막대
const TOTAL_W = 120; // 서버별 합계 막대
const DEN_W = 52; // 서버별 구현한 문제 수
const RATE_W = 110; // 서버별 관찰 비율(관찰 / 구현) 막대

type Col = {
  id: string;
  name: string;
  cell: string;
  cellName: string;
  head: string;
  axis: string;
  obs: Set<string>;
  den: number;
  obsOnly?: boolean; // 2·4장: 관찰된 사례만 있고 기능 유무를 따지지 않는다
  st: Record<string, State>;
  x: number;
};

// chapter: 그 장만 크게 보인다. colDir: 항목 안의 문제를 관찰된 서버 수로 정렬(-1 많은 순, 1 적은 순, 0 목차 순)
function layout(data: ProblemsData, chapter: string | null = null, colDir: -1 | 0 | 1 = 0) {
  const k = chapter ? 2 : 1;
  const cw = CELL * k, step = STEP * k;
  const cols: Col[] = [];
  const groups: { cell: string; name: string; axis: string; x0: number; x1: number }[] = [];
  const chapters: { axis: string; x0: number; x1: number }[] = [];
  let x = 0;
  let prevAxis: string | null = null;
  for (const c of data.cells.filter(c => !chapter || c.axis === chapter)) {
    if (prevAxis !== null) x += c.axis === prevAxis ? CELL_GAP : CHAPTER_GAP;
    if (c.axis !== prevAxis) chapters.push({ axis: c.axis, x0: x, x1: x });
    prevAxis = c.axis;
    const x0 = x;
    const items = c.heads.flatMap(h => h.problems.map(p => ({ h, p })));
    if (colDir) items.sort((a, b) => (a.p.obs.length - b.p.obs.length) * colDir || a.p.id.localeCompare(b.p.id));
    for (const { h, p } of items) {
        cols.push({
          id: p.id,
          name: p.name,
          cell: c.id,
          cellName: c.name,
          head: `${h.id} ${h.name}`,
          axis: c.axis,
          obs: new Set(p.obs),
          den: p.den,
          obsOnly: p.obsOnly,
          st: p.states,
          x,
        });
        x += step;
      }
    groups.push({ cell: c.id, name: c.name, axis: c.axis, x0, x1: x - (step - cw) });
    chapters[chapters.length - 1].x1 = x - (step - cw);
  }
  return { cols, groups, chapters, width: x, cw, step };
}

type Hover = { col: number; row: number | null; x: number; y: number } | null; // x, y: viewport position

// 첫 화면의 지도: 줄은 서버, 열은 문제(장 → 항목 → 소제목 차례)다. 칸은 그 서버의 마지막 판정이다
export function ProblemMapView({ data }: { data: ProblemsData }) {
  const { openCell, openProblem, openServer, open } = useProblemQuery();
  const [hover, setHover] = useState<Hover>(null);
  const [chapter, setChapter] = useState<string | null>(null);
  // 서버 줄의 순서: '서버'(이름), '관찰된 문제'(수), '구현'(수), '비율' 머리를 누르면 그 기준으로, 다시 누르면 거꾸로
  type SrvKey = 'name' | 'obs' | 'den' | 'rate';
  const [srvSort, setSrvSort] = useState<{ k: SrvKey; dir: 1 | -1 }>({ k: 'name', dir: 1 });
  const sortBy = (k: SrvKey) => setSrvSort(o => (o.k === k ? { k, dir: o.dir === 1 ? -1 : 1 } : { k, dir: k === 'name' ? 1 : -1 }));
  const arrow = (k: SrvKey) => (srvSort.k === k ? (srvSort.dir === 1 ? ' ↑' : ' ↓') : ' ↕');
  // 문제 열의 순서: '관찰된 서버' 머리를 누를 때마다 많은 순 → 적은 순 → 목차 순
  const [colDir, setColDir] = useState<-1 | 0 | 1>(0);
  const [pinned, setPinned] = useState<Set<string>>(new Set());
  const [q, setQ] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const { cols, groups, chapters, width, cw, step } = useMemo(() => layout(data, chapter, colDir), [data, chapter, colDir]);
  // 검색: 서버 이름이나 문제 번호·이름. 맞는 줄과 열만 진하게 남긴다
  const ql = q.trim().toLowerCase();
  const colHit = (c: Col) => !ql || `${c.id} ${c.name}`.toLowerCase().includes(ql);
  const anyColHit = !!ql && cols.some(c => `${c.id} ${c.name}`.toLowerCase().includes(ql));
  const rowHit = (s: string) => !ql || s.toLowerCase().includes(ql);
  const anyRowHit = !!ql && data.servers.some(s => s.toLowerCase().includes(ql));
  const colOn = (c: Col) => !anyColHit || colHit(c);
  const rowOn = (s: string) => (pinned.size ? pinned.has(s) : true) && (!anyRowHit || rowHit(s));
  const togglePin = (s: string) =>
    setPinned(old => {
      const n = new Set(old);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });
  const servers = useMemo(
    () =>
      data.servers
        // 구현: 그 서버에 판정이 있는 문제(미구현이 아닌 칸). 기능이 많은 서버일수록 관찰 수가 커지므로 비율을 함께 둔다
        .map(s => {
          const n = cols.filter(c => c.obs.has(s)).length;
          const den = cols.filter(c => c.st[s]).length;
          return { name: s, n, den, rate: den ? n / den : 0 };
        })
        .sort((a, b) => {
          const val = (r: typeof a) => (srvSort.k === 'den' ? r.den : srvSort.k === 'rate' ? r.rate : r.n);
          const byName = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
          return srvSort.k === 'name' ? byName * srvSort.dir : (val(a) - val(b)) * srvSort.dir || byName;
        }),
    [data, cols, srvSort],
  );
  const maxObs = Math.max(...cols.map(c => c.obs.size), 1);
  const maxServer = Math.max(...servers.map(s => s.n), 1);

  const top = BAND_H + ID_H + BAR_H + 10;
  const mapX = LABEL_W;
  const W = mapX + width + 16 + TOTAL_W + DEN_W + RATE_W;
  const H = top + servers.length * ROW + 4;
  const dim = (_axis: string) => false; // 장을 고르면 그 장만 그린다

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const ci = cols.findIndex(c => p.x >= mapX + c.x - 0.5 && p.x < mapX + c.x + step - 0.5);
    if (ci < 0 || p.y < BAND_H + ID_H) return setHover(null);
    const ri = p.y >= top ? Math.floor((p.y - top) / ROW) : null;
    setHover({ col: ci, row: ri !== null && ri < servers.length ? ri : null, x: e.clientX, y: e.clientY });
  };
  const onClick = () => {
    if (!hover) return;
    const c = cols[hover.col];
    const s = hover.row !== null ? servers[hover.row].name : null;
    open(c.cell, c.id, s && c.obs.has(s) ? s : null);
  };

  const hc = hover ? cols[hover.col] : null;
  const hs = hover && hover.row !== null ? servers[hover.row] : null;
  // 위쪽 숫자는 장을 골라도 전체 기준이다
  const allCols = useMemo(() => layout(data).cols, [data]);
  const pairs = allCols.reduce((k, c) => k + c.obs.size, 0);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h1 className={styles.title}>DFIR MCP 문제 지도</h1>
          <p className={styles.lead}>
            공개 DFIR MCP 서버 {data.servers.length}개에서 어떤 문제가 관찰됐는지 정리한 지도입니다. 칸을 누르면 사례가 열립니다.
          </p>
        </div>
        <div className={styles.kpis}>
          <Kpi n={data.cells.length} label="항목" />
          <Kpi n={data.cells.reduce((k, c) => k + c.heads.length, 0)} label="소제목" />
          <Kpi n={allCols.length} label="문제" />
          <Kpi n={data.servers.length} label="서버" />
          <Kpi n={pairs} label="관찰됨" />
        </div>
      </header>

      <div className={styles.filters}>
        <button type="button" className={`${styles.filter} ${chapter === null ? styles.filterOn : ''}`} onClick={() => setChapter(null)}>
          전체
        </button>
        {Object.entries(data.chapters).map(([ax, name]) => (
          <button
            key={ax}
            type="button"
            className={`${styles.filter} ${chapter === ax ? styles.filterOn : ''}`}
            onClick={() => setChapter(chapter === ax ? null : ax)}
            title={name}
          >
            <i style={{ background: CHAPTER_COLOR[ax] }} />
            {ax}장
          </button>
        ))}
        <span className={styles.sep} />
        {pinned.size > 0 && (
          <button type="button" className={styles.filter} onClick={() => setPinned(new Set())}>
            고정 풀기 ({pinned.size})
          </button>
        )}
        <input type="search" className={styles.search} placeholder="찾기" aria-label="서버나 문제 찾기" value={q} onChange={e => setQ(e.target.value)} />
        <span className={styles.legend}>
          <i className={styles.lgObs} /> 관찰됨
          <i className={styles.lgScope} /> 관찰되지 않음
          <i className={styles.lgNone} /> 미구현
        </span>
      </div>

      <div className={styles.mapWrap} ref={wrapRef} onMouseLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={styles.map}
          // 장 하나만 볼 때는 화면 폭에 맞춰 키우지 않는다(글자와 줄 높이는 그대로, 칸만 커진다)
          role="img"
          aria-label="서버 × 문제 지도"
          onMouseMove={onMove}
          onClick={onClick}
          style={{ cursor: hover ? 'pointer' : 'default', ...(chapter ? { width: W, minWidth: 0, maxWidth: '100%' } : {}) }}
        >
          {/* 장 띠 */}
          {chapters.map(ch => (
            <g key={ch.axis} opacity={dim(ch.axis) ? 0.25 : 1}>
              <rect x={mapX + ch.x0} y={0} width={ch.x1 - ch.x0} height={BAND_H - 6} rx={4} fill={CHAPTER_COLOR[ch.axis]} />
              {(() => {
                // 띠가 좁으면 글자를 줄이고(9.5px까지), 그래도 넘치면 띠 폭에 맞춰 좁힌다. 이름은 늘 보인다
                const label = `${ch.axis} ${data.chapters[ch.axis]}`;
                const em = [...label].reduce((n, c) => n + (/[\u3131-\uD79D]/.test(c) ? 1 : 0.55), 0);
                const room = ch.x1 - ch.x0 - 16;
                const size = Math.max(9.5, Math.min(12, room / em));
                return (
                  <text x={mapX + ch.x0 + 8} y={BAND_H - 10} className={styles.bandText}
                    style={{ fill: CHAPTER_INK[ch.axis], fontSize: size }}
                    {...(size * em > room ? { textLength: room, lengthAdjust: 'spacingAndGlyphs' } : {})}>
                    {label}
                    <title>{label}</title>
                  </text>
                );
              })()}
            </g>
          ))}
          {/* 항목 번호 */}
          {groups.map(g => (
            <g key={g.cell} opacity={dim(g.axis) ? 0.25 : 1}>
              <line x1={mapX + g.x0} x2={mapX + g.x1} y1={BAND_H + ID_H - 3} y2={BAND_H + ID_H - 3} stroke={CHAPTER_COLOR[g.axis]} strokeWidth={1.5} />
              <text x={mapX + (g.x0 + g.x1) / 2} y={BAND_H + ID_H - 7} textAnchor="middle" className={styles.idText}>
                {g.cell}
              </text>
            </g>
          ))}
          {/* 문제별 관찰 서버 수 */}
          {cols.map((c, i) => {
            const h = (c.obs.size / maxObs) * BAR_H;
            return (
              <rect
                key={c.id}
                x={mapX + c.x}
                y={BAND_H + ID_H + BAR_H + 4 - h}
                width={cw}
                height={Math.max(h, 1)}
                rx={1}
                fill={CHAPTER_COLOR[c.axis]}
                opacity={!colOn(c) ? 0.12 : hover && hover.col !== i ? 0.55 : 1}
              />
            );
          })}
          {/* 가리킨 줄과 열 */}
          {hover && (
            <rect x={mapX + cols[hover.col].x - 1} y={BAND_H + ID_H} width={cw + 2} height={H - BAND_H - ID_H} rx={2} className={styles.crossCol} />
          )}
          {hover && hover.row !== null && (
            <rect x={0} y={top + hover.row * ROW - 1.5} width={W} height={ROW} rx={3} className={styles.crossRow} />
          )}
          {/* 서버 줄 */}
          {servers.map((s, r) => {
            const y = top + r * ROW;
            const active = (hover && hover.row === r) || openServer === s.name;
            return (
              <g key={s.name} opacity={rowOn(s.name) ? 1 : 0.22}>
                {pinned.has(s.name) && <rect x={0} y={y - 1.5} width={W} height={ROW} rx={3} className={styles.pinRow} />}
                <text
                  x={LABEL_W - 12}
                  y={y + CELL_H - 3}
                  textAnchor="end"
                  className={`${styles.srvText} ${styles.srvPick} ${active || pinned.has(s.name) ? styles.srvActive : ''}`}
                  onClick={e => {
                    e.stopPropagation();
                    togglePin(s.name);
                  }}
                >
                  {pinned.has(s.name) ? '● ' : ''}
                  {s.name.length > 28 ? `${s.name.slice(0, 27)}…` : s.name}
                  <title>{`${s.name} · 눌러서 고정(비교)`}</title>
                </text>
                {cols.map(c => {
                  const st = c.st[s.name];
                  const op = colOn(c) ? 1 : 0.15;
                  const cls = !st ? styles.cNone : st.s === 'ok' ? styles.cScope : undefined;
                  return (
                    <rect key={c.id} x={mapX + c.x} y={y} width={cw} height={CELL_H} rx={1.5} className={cls}
                      fill={st?.s === 'obs' ? CHAPTER_COLOR[c.axis] : undefined} opacity={op} />
                  );
                })}
                <rect x={mapX + width + 16} y={y + 2} width={(s.n / maxServer) * (TOTAL_W - 34)} height={CELL_H - 4} rx={2} className={styles.totalBar} />
                <text x={mapX + width + 16 + (s.n / maxServer) * (TOTAL_W - 34) + 5} y={y + CELL_H - 3} className={styles.totalText}>
                  {s.n}
                </text>
                <text x={mapX + width + 16 + TOTAL_W + DEN_W - 14} y={y + CELL_H - 3} textAnchor="end" className={styles.totalText}>
                  {s.den}
                </text>
                <rect x={mapX + width + 16 + TOTAL_W + DEN_W} y={y + 2} width={s.rate * (RATE_W - 40)} height={CELL_H - 4} rx={2} className={styles.totalBar} />
                <text x={mapX + width + 16 + TOTAL_W + DEN_W + s.rate * (RATE_W - 40) + 5} y={y + CELL_H - 3} className={styles.totalText}>
                  {Math.round(s.rate * 100)}%
                  <title>{`${s.name}: 구현한 문제 ${s.den}개 중 ${s.n}개 관찰`}</title>
                </text>
              </g>
            );
          })}
          {/* 패널에 연 문제 */}
          {openProblem &&
            cols.map(c =>
              c.id === openProblem ? (
                <rect key="open" x={mapX + c.x - 1.5} y={BAND_H + ID_H} width={cw + 3} height={H - BAND_H - ID_H} rx={2} className={styles.openCol} />
              ) : null,
            )}
          {/* 열 머리: 누르면 항목 안의 문제 열을 관찰된 서버 수로 정렬한다 */}
          <text x={LABEL_W - 12} y={BAND_H + ID_H + BAR_H / 2 + 4} textAnchor="end"
            className={`${styles.totalHead} ${styles.sortHead} ${colDir ? styles.sortOn : ''}`}
            onClick={e => { e.stopPropagation(); setColDir(d => (d === 0 ? -1 : d === -1 ? 1 : 0)); }}>
            관찰된 서버{colDir === -1 ? ' ↓' : colDir === 1 ? ' ↑' : ' ↕'}
            <title>항목 안의 문제를 관찰된 서버 수로 정렬 (많은 순 → 적은 순 → 목차 순)</title>
          </text>
          {/* 줄 머리: 누르면 서버 줄을 그 기준으로 정렬한다 */}
          <text x={LABEL_W - 12} y={top - 6} textAnchor="end"
            className={`${styles.totalHead} ${styles.sortHead} ${srvSort.k === 'name' ? styles.sortOn : ''}`}
            onClick={e => { e.stopPropagation(); sortBy('name'); }}>
            서버{arrow('name')}
            <title>서버 이름 순으로 정렬</title>
          </text>
          <text x={mapX + width + 16} y={top - 6}
            className={`${styles.totalHead} ${styles.sortHead} ${srvSort.k === 'obs' ? styles.sortOn : ''}`}
            onClick={e => { e.stopPropagation(); sortBy('obs'); }}>
            관찰된 문제{arrow('obs')}
            <title>관찰된 문제 수로 정렬</title>
          </text>
          <text x={mapX + width + 16 + TOTAL_W + DEN_W - 14} y={top - 6} textAnchor="end"
            className={`${styles.totalHead} ${styles.sortHead} ${srvSort.k === 'den' ? styles.sortOn : ''}`}
            onClick={e => { e.stopPropagation(); sortBy('den'); }}>
            구현{arrow('den')}
            <title>그 서버가 구현한 문제 수(미구현이 아닌 칸)로 정렬</title>
          </text>
          <text x={mapX + width + 16 + TOTAL_W + DEN_W} y={top - 6}
            className={`${styles.totalHead} ${styles.sortHead} ${srvSort.k === 'rate' ? styles.sortOn : ''}`}
            onClick={e => { e.stopPropagation(); sortBy('rate'); }}>
            비율{arrow('rate')}
            <title>구현한 문제 중 관찰된 비율로 정렬</title>
          </text>
        </svg>

        {hc && (
          <div
            className={styles.tip}
            // Fixed to the viewport so the map's scroll box does not clip it; in the
            // lower half of the window it opens above the pointer.
            style={{
              left: Math.max(8, Math.min(hover!.x + 14, window.innerWidth - 330)),
              ...(hover!.y > window.innerHeight / 2
                ? { bottom: window.innerHeight - hover!.y + 12 }
                : { top: hover!.y + 16 }),
            }}
          >
            <div className={styles.tipHead}>
              <span className={styles.tipId} style={{ background: CHAPTER_COLOR[hc.axis], color: CHAPTER_INK[hc.axis] }}>
                {hc.id}
              </span>
              <span className={styles.tipCell}>
                {hc.cell} {hc.cellName}
              </span>
            </div>
            <div className={styles.tipName}>{hc.name}</div>
            <div className={styles.tipMeta}>소제목 {hc.head}</div>
            <div className={styles.tipMeta}>
              관찰됨 {hc.obs.size}{hc.obsOnly ? '' : ` / 구현 ${hc.den}`}
            </div>
            {hs && (
              <div className={styles.tipServer}>
                <b>{hs.name}</b>:{' '}
                {(() => {
                  const st = hc.st[hs.name];
                  if (!st) return '미구현';
                  const name = st.s === 'obs' ? '관찰됨' : '관찰되지 않음';
                  return `${name} · ${st.commit} (${st.date})`;
                })()}
              </div>
            )}
          </div>
        )}
      </div>
      <p className={styles.note}>
        서버 이름을 누르면 고정해 비교합니다. 관찰되지 않음은 문제가 없다는 증명이 아니며, 판정은 서버마다 표시된 커밋 기준입니다.
      </p>

      <Insights data={data} open={open} />

      <section className={styles.below}>
        <div className={styles.panel}>
          <h2 className={styles.h2}>항목별 문제</h2>
          <div className={styles.cellList}>
            {data.cells.map(c => {
              const ps = c.heads.flatMap(h => h.problems);
              const srv = new Set(ps.flatMap(p => p.obs)).size;
              return (
                <button key={c.id} type="button" className={styles.cellRow} onClick={() => open(c.id)}>
                  <span className={styles.cellId} style={{ borderColor: CHAPTER_COLOR[c.axis], color: CHAPTER_COLOR[c.axis] }}>
                    {c.id}
                  </span>
                  <span className={styles.cellName}>{c.name}</span>
                  <span className={styles.cellDots}>
                    {ps.map(p => (
                      <i key={p.id} style={{ background: CHAPTER_COLOR[c.axis], opacity: 0.25 + 0.75 * (p.obs.length / maxObs) }} />
                    ))}
                  </span>
                  <span className={styles.cellMeta}>
                    문제 {ps.length} · 서버 {srv}
                  </span>
                </button>
              );
            })}
          </div>
          <Link to="/problems/" className={styles.more}>
            항목·소제목 구조로 보기 →
          </Link>
        </div>
      </section>

      {openCell && (
        <ProblemDrawer data={data} cellId={openCell} openProblem={openProblem} openServer={openServer} open={open} onClose={() => open(null)} />
      )}
    </div>
  );
}

function Kpi({ n, label }: { n: number; label: string }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiN}>{n}</span>
      <span className={styles.kpiL}>{label}</span>
    </div>
  );
}

export default function ProblemMap() {
  const isBrowser = useIsBrowser();
  const data = useProblemsData();
  if (!isBrowser || !data) return <div className={styles.loading}>데이터를 불러오는 중입니다...</div>;
  return <ProblemMapView data={data} />;
}
