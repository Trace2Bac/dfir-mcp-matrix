import React, { useMemo, useRef, useState } from 'react';
import styles from './ProblemCharts.module.css';
import { ASTM_LABEL, type ProblemsData } from './ProblemDetails';
import { CHAPTER_COLOR } from './ProblemMap';
import type { Open, Prob } from './Insights';

// 첫 화면 차트: 문제의 우선순위(얼마나 퍼졌나 × 발생 가능성),
// 무엇이 훼손되나(목적), 어떤 잘못된 결과가 나오나(ASTM), 원인(CWE).
// 수는 사례가 아니라 관찰된 '문제 × 서버' 칸이다. 2·4장은 같은 꼴 사례를 아직 합치지 않아 사례 수로 세면 부풀기 때문이다.

const PURPOSES = ['결과 정확성', '추적성', '증거 무결성', '기밀성', '시스템 안전'];
const ASTMS = ['INCOMP', 'MISINT', 'INAC_AS', 'INAC_EX', 'INAC_COR', 'INAC_ALT'];
// 용어 뜻. 목적은 problems/_data/README.md의 '목적' 표, 결과 범주는 tools/problems_build.py의 ASTM 설명과 같다
const PURPOSE_DESC: Record<string, string> = {
  '결과 정확성': '도구 결과가 증거 내용을 빠짐없이 바르게 나타낸다.',
  '추적성': '무엇을 어떤 입력과 설정으로 실행해 어떤 결과를 얻었는지 기록으로 되짚을 수 있다.',
  '증거 무결성': '원본 증거, 증거 사본, 증거 기준값이 바뀌지 않고, 바뀌면 알아챈다.',
  '기밀성': '증거와 비밀 값이 허락되지 않은 곳으로 나가지 않는다.',
  '시스템 안전': '분석 시스템과 대상 시스템이 서버 동작으로 손상되거나 바뀌지 않는다.',
};
const ASTM_DESC: Record<string, string> = {
  INCOMP: '있어야 할 결과가 빠진다. (Incompleteness)',
  MISINT: '결과가 잘못 해석되게 표시된다. (Misinterpretation)',
  INAC_AS: '항목이 다른 출처나 대상과 연결된다. (Inaccuracy: Association)',
  INAC_EX: '증거에 없는 항목이 결과에 나온다. (Inaccuracy: Existence)',
  INAC_COR: '손상이나 변조를 잡아내지 못한다. (Inaccuracy: Corruption)',
  INAC_ALT: '결과 값이 원래 데이터와 달라진다. (Inaccuracy: Alteration)',
};
const fmt = (n: number) => n.toLocaleString('ko-KR');
const pct = (x: number) => `${Math.round(x * 100)}%`;

type Tip = { x: number; y: number; body: React.ReactNode } | null;

// 마우스 가까이에 뜨는 설명. 차트 상자 안의 좌표로 놓고 오른쪽 끝에서는 왼쪽으로 붙인다
function useTip(box: React.RefObject<HTMLDivElement | null>) {
  const [tip, setTip] = useState<Tip>(null);
  const show = (e: React.MouseEvent, body: React.ReactNode) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, body });
  };
  const node = tip && (
    <div
      className={styles.tip}
      style={{ left: tip.x, top: tip.y, transform: `translate(${tip.x > (box.current?.clientWidth ?? 0) - 260 ? 'calc(-100% - 14px)' : '14px'}, -50%)` }}
    >
      {tip.body}
    </div>
  );
  return { show, hide: () => setTip(null), node };
}

function Legend({ data, off, toggle }: { data: ProblemsData; off?: Set<string>; toggle?: (ch: string) => void }) {
  return (
    <div className={styles.legend}>
      {Object.entries(data.chapters).map(([ch, name]) => (
        <button
          key={ch}
          type="button"
          className={styles.legendItem}
          aria-pressed={toggle ? !off?.has(ch) : undefined}
          disabled={!toggle}
          onClick={() => toggle?.(ch)}
          title={toggle ? '눌러서 보이기·숨기기' : undefined}
        >
          <i style={{ background: CHAPTER_COLOR[ch] }} />
          {ch}장 {name}
        </button>
      ))}
    </div>
  );
}

// 1. 우선순위 지도: 가로는 구현한 서버 가운데 관찰된 비율, 세로는 관찰된 서버 가운데 PoC 발생 가능성이 높음(common)인 사례가 있는 서버의 비율.
// 오른쪽 위일수록 여러 서버에 퍼져 있고 실제 조사에서도 잘 생기는 문제다
function PriorityMap({ data, probs, open }: { data: ProblemsData; probs: Prob[]; open: Open }) {
  const [minDen, setMinDen] = useState(true);
  const [off, setOff] = useState<Set<string>>(new Set());
  const box = useRef<HTMLDivElement>(null);
  const { show, hide, node } = useTip(box);

  const pts = useMemo(
    () =>
      probs
        .filter(p => p.obs.length > 0 && p.den > 0 && (!minDen || p.den >= 5) && !off.has(p.axis))
        .map(p => ({ p, x: p.obs.length / p.den, y: p.commonServers.length / p.obs.length }))
        .sort((a, b) => b.p.obs.length - a.p.obs.length), // 큰 점을 먼저 그려 작은 점이 위에 보인다
    [probs, minDen, off],
  );
  // 제목의 분모: 숨긴 장을 뺀 모든 문제(첫 화면 위 숫자와 같은 기준). 점은 '구현한 서버 5곳 이상'으로 더 거를 수 있다
  const shown = probs.filter(p => p.obs.length > 0 && !off.has(p.axis));
  const maxObs = Math.max(1, ...probs.map(p => p.obs.length));
  const hot = pts.filter(d => d.x >= 0.5 && d.y >= 0.5);
  const W = 1000, H = 520, L = 56, R = 20, T = 18, B = 48;
  const sx = (v: number) => L + v * (W - L - R);
  const sy = (v: number) => T + (1 - v) * (H - T - B);
  const radius = (p: Prob) => 3.5 + 13 * Math.sqrt(p.obs.length / maxObs);

  // 이름표는 오른쪽 위에서 관찰된 서버가 많은 것부터 붙이되, 이미 붙인 이름표나 다른 점과 겹치면 자리를 바꾸거나 뺀다
  const labels = useMemo(() => {
    const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const out: Record<string, { x: number; y: number; anchor: 'start' | 'end' | 'middle' }> = {};
    const hits = (b: { x0: number; y0: number; x1: number; y1: number }) =>
      placed.some(q => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0) ||
      pts.some(({ p, x, y }) => {
        const r = radius(p), cx = sx(x), cy = sy(y);
        return cx + r > b.x0 && cx - r < b.x1 && cy + r > b.y0 && cy - r < b.y1;
      });
    for (const { p, x, y } of [...hot].sort((a, b) => b.p.obs.length - a.p.obs.length || b.y - a.y).slice(0, 8)) {
      const r = radius(p), cx = sx(x), cy = sy(y), w = p.id.length * 7.2 + 4, h = 14;
      const tries: [number, number, 'start' | 'end' | 'middle'][] = [
        [cx - r - 5, cy + 4, 'end'], [cx + r + 5, cy + 4, 'start'], [cx, cy - r - 6, 'middle'], [cx, cy + r + 14, 'middle'],
      ];
      for (const [tx, ty, anchor] of tries) {
        const x0 = anchor === 'end' ? tx - w : anchor === 'start' ? tx : tx - w / 2;
        const box = { x0, y0: ty - 11, x1: x0 + w, y1: ty - 11 + h };
        if (box.x0 < L || box.x1 > W - R || hits(box)) continue;
        placed.push(box);
        out[p.id] = { x: tx, y: ty, anchor };
        break;
      }
    }
    return out;
  }, [pts]);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>문제 {shown.length}개 중 {hot.length}개는 서버 절반 이상에서 나오고, 발생 가능성도 높습니다</h2>
      <div className={styles.controls}>
        <Legend data={data} off={off} toggle={ch => setOff(s => { const n = new Set(s); n.has(ch) ? n.delete(ch) : n.add(ch); return n; })} />
        <label className={styles.check}>
          <input type="checkbox" checked={minDen} onChange={e => setMinDen(e.target.checked)} /> 구현한 서버 5곳 이상
        </label>
      </div>
      <div className={styles.mapRow}>
      <div className={`${styles.chartBox} ${styles.wide}`} ref={box} onMouseLeave={hide}>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label="문제별 관찰 서버 비율과 발생 가능성이 높은 사례가 있는 서버 비율">
          <rect x={sx(0.5)} y={sy(1)} width={sx(1) - sx(0.5)} height={sy(0.5) - sy(1)} className={styles.hotZone} rx={6} />
          {ticks.map(t => (
            <g key={t}>
              <line x1={sx(t)} x2={sx(t)} y1={sy(0)} y2={sy(1)} className={t === 0.5 ? styles.mid : styles.grid} />
              <line x1={sx(0)} x2={sx(1)} y1={sy(t)} y2={sy(t)} className={t === 0.5 ? styles.mid : styles.grid} />
              <text x={sx(t)} y={sy(0) + 18} textAnchor="middle" className={styles.tick}>{pct(t)}</text>
              <text x={sx(0) - 8} y={sy(t) + 4} textAnchor="end" className={styles.tick}>{pct(t)}</text>
            </g>
          ))}
          <text x={(sx(0) + sx(1)) / 2} y={H - 6} textAnchor="middle" className={styles.axisLabel}>관찰된 서버 비율 (구현한 서버 중)</text>
          <text transform={`translate(14 ${(sy(0) + sy(1)) / 2}) rotate(-90)`} textAnchor="middle" className={styles.axisLabel}>발생 가능성이 높은 사례가 있는 서버 비율 (관찰된 서버 중)</text>
          {pts.map(({ p, x, y }) => {
            const r = radius(p);
            return (
              <g key={p.id} className={styles.dot} onClick={() => open(p.cell, p.id)}
                onMouseMove={e => show(e, (
                  <>
                    <div className={styles.tipHead}><i style={{ background: CHAPTER_COLOR[p.axis] }} />{p.id}</div>
                    <div className={styles.tipName}>{p.name}</div>
                    <div className={styles.tipRow}><span>관찰된 서버</span><b>{p.obs.length}/{p.den} ({pct(x)})</b></div>
                    <div className={styles.tipRow}><span>발생 가능성 높은 사례가 있는 서버</span><b>{p.commonServers.length}/{p.obs.length} ({pct(y)})</b></div>
                  </>
                ))}>
                <circle cx={sx(x)} cy={sy(y)} r={Math.max(r, 8)} className={styles.hit} />
                <circle cx={sx(x)} cy={sy(y)} r={r} fill={CHAPTER_COLOR[p.axis]} className={styles.mark} />
                {labels[p.id] && (
                  <text x={labels[p.id].x} y={labels[p.id].y} textAnchor={labels[p.id].anchor} className={styles.dotLabel}>{p.id}</text>
                )}
              </g>
            );
          })}
        </svg>
        {node}
      </div>
      <div className={styles.hotList}>
        <div className={styles.hotHead}>서버 절반 이상 · 발생 가능성 높은 문제 {hot.length}개</div>
        <ol>
          {[...hot].sort((a, b) => b.p.obs.length - a.p.obs.length || b.y - a.y).map(({ p, x, y }) => (
            <li key={p.id}>
              <button type="button" onClick={() => open(p.cell, p.id)} title={p.name}>
                <i style={{ background: CHAPTER_COLOR[p.axis] }} />
                <span className={styles.hotId}>{p.id}</span>
                <span className={styles.hotName}>{p.name}</span>
                <span className={styles.hotNum}>서버 {p.obs.length}/{p.den} · 발생 가능성 높음 {p.commonServers.length}/{p.obs.length}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}

// 2·3. 장별로 쌓은 가로 막대. 줄은 목적이나 결과 범주이고, 칸은 장마다 관찰된 문제 × 서버 칸 수다
type Row = { key: string; label: string; byCh: Record<string, number>; servers: number };
function StackedBars({ data, title, head, rows, full, desc }: { data: ProblemsData; title: string; head: string; rows: Row[]; full?: boolean; desc?: Record<string, string> }) {
  const box = useRef<HTMLDivElement>(null);
  const { show, hide, node } = useTip(box);
  const [asTable, setAsTable] = useState(false);
  const [showDesc, setShowDesc] = useState(false);
  const chs = Object.keys(data.chapters);
  const total = (r: Row) => chs.reduce((n, c) => n + (r.byCh[c] ?? 0), 0);
  const max = Math.max(1, ...rows.map(total));
  // full: 한 줄 전체를 쓰는 차트(이름이 긴 CWE)
  const W = full ? 1200 : 760, LBL = full ? 300 : 150, NUM = 120, ROW_H = 36, BAR = 20, GAP = 2;
  const sx = (v: number) => (v / max) * (W - LBL - NUM);
  return (
    <section className={`${styles.section} ${full ? styles.full : ''}`}>
      <div className={styles.titleRow}>
        <h2 className={styles.h2}>{head}</h2>
        <span className={styles.btns}>
          {desc && <button type="button" className={styles.viewBtn} aria-pressed={showDesc} onClick={() => setShowDesc(v => !v)}>용어 설명</button>}
          <button type="button" className={styles.viewBtn} onClick={() => setAsTable(t => !t)}>{asTable ? '차트로 보기' : '표로 보기'}</button>
        </span>
      </div>
      {desc && showDesc && (
        <dl className={styles.defs}>
          {rows.map(r => (
            <React.Fragment key={r.key}>
              <dt>{r.label}</dt>
              <dd>{desc[r.key]}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
      {asTable ? (
        <table className={styles.table}>
          <thead>
            <tr><th>{title}</th>{chs.map(c => <th key={c}>{c}장</th>)}<th>합계</th><th>서버</th></tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.key}><td>{r.label}</td>{chs.map(c => <td key={c}>{fmt(r.byCh[c] ?? 0)}</td>)}<td><b>{fmt(total(r))}</b></td><td>{r.servers}/{data.servers.length}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className={styles.chartBox} ref={box} onMouseLeave={hide}>
          <svg viewBox={`0 0 ${W} ${rows.length * ROW_H + 4}`} className={styles.svg} role="img" aria-label={title}>
            {rows.map((r, i) => {
              const y = i * ROW_H + (ROW_H - BAR) / 2;
              let x = LBL;
              const segs = chs.filter(c => r.byCh[c]);
              return (
                <g key={r.key}>
                  <text x={LBL - 10} y={y + BAR / 2 + 4} textAnchor="end" className={styles.rowLabel}>{r.label}</text>
                  {segs.map((c, j) => {
                    const w = Math.max(1, sx(r.byCh[c]) - (j < segs.length - 1 ? GAP : 0));
                    const last = j === segs.length - 1;
                    const seg = (
                      <path key={c}
                        d={last ? roundRight(x, y, w, BAR, 4) : `M${x},${y}h${w}v${BAR}h${-w}z`}
                        fill={CHAPTER_COLOR[c]} className={styles.seg}
                        onMouseMove={e => show(e, (
                          <>
                            <div className={styles.tipHead}><i style={{ background: CHAPTER_COLOR[c] }} />{r.label} · {c}장</div>
                            {desc?.[r.key] && <div className={styles.tipName}>{desc[r.key]}</div>}
                            <div className={styles.tipRow}><span>관찰</span><b>{fmt(r.byCh[c])}</b></div>
                            <div className={styles.tipRow}><span>{r.label} 중</span><b>{pct(r.byCh[c] / total(r))}</b></div>
                          </>
                        ))} />
                    );
                    x += w + GAP;
                    return seg;
                  })}
                  <text x={LBL + sx(total(r)) + 8} y={y + BAR / 2 + 4} className={styles.rowNum}>
                    {fmt(total(r))} <tspan className={styles.rowSub}>· 서버 {r.servers}</tspan>
                  </text>
                </g>
              );
            })}
          </svg>
          {node}
        </div>
      )}
    </section>
  );
}

// 오른쪽 끝만 둥근 막대(왼쪽은 기준선에 붙는다)
function roundRight(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w, h / 2);
  return `M${x},${y}h${w - rr}a${rr},${rr} 0 0 1 ${rr},${rr}v${h - 2 * rr}a${rr},${rr} 0 0 1 ${-rr},${rr}h${-(w - rr)}z`;
}

const sum = (r?: Row) => (r ? Object.values(r.byCh).reduce((a, b) => a + b, 0) : 0);

function rowsBy(probs: Prob[], keys: string[], of: (p: Prob) => string[], label: (k: string) => string): Row[] {
  return keys
    .map(k => {
      const byCh: Record<string, number> = {};
      const servers = new Set<string>();
      for (const p of probs) {
        if (!of(p).includes(k)) continue;
        byCh[p.axis] = (byCh[p.axis] ?? 0) + p.obs.length;
        p.obs.forEach(s => servers.add(s));
      }
      return { key: k, label: label(k), byCh, servers: servers.size };
    })
    .filter(r => Object.values(r.byCh).some(Boolean))
    .sort((a, b) => sum(b) - sum(a));
}

export default function ProblemCharts({ data, probs, open }: { data: ProblemsData; probs: Prob[]; open: Open }) {
  const purposeRows = useMemo(() => rowsBy(probs, PURPOSES, p => p.purpose, k => k), [probs]);
  const astmRows = useMemo(() => rowsBy(probs, ASTMS, p => p.astm, k => ASTM_LABEL[k] ?? k), [probs]);
  // 원인: 관찰이 많은 CWE 10개. 이름은 문제 데이터의 한국어 이름을 쓴다
  const cweRows = useMemo(() => {
    const name: Record<string, string> = {};
    const cases: Record<string, number> = {};
    for (const p of probs)
      p.cwe.forEach((c, i) => {
        name[c] = p.cweName[i] ?? c;
        cases[c] = (cases[c] ?? 0) + p.obs.length;
      });
    const top = Object.keys(cases).sort((a, b) => cases[b] - cases[a]).slice(0, 10);
    return rowsBy(probs, top, p => p.cwe, k => `${k.replace('CWE-', '')} ${name[k]}`);
  }, [probs]);
  return (
    <>
      <PriorityMap data={data} probs={probs} open={open} />
      <Legend data={data} />
      <div className={styles.pair}>
        <StackedBars data={data} title="훼손되는 목적" rows={purposeRows} desc={PURPOSE_DESC}
          head={`가장 많이 훼손되는 것은 ${purposeRows[0]?.label} (관찰 ${fmt(sum(purposeRows[0]))}건)`} />
        <StackedBars data={data} title="잘못된 결과의 종류" rows={astmRows} desc={ASTM_DESC}
          head={`가장 흔한 잘못된 결과는 ${astmRows[0]?.label} (관찰 ${fmt(sum(astmRows[0]))}건)`} />
        <StackedBars data={data} title="원인 (CWE)" rows={cweRows} full
          head={`가장 흔한 원인은 CWE-${cweRows[0]?.label} (관찰 ${fmt(sum(cweRows[0]))}건)`} />
      </div>
    </>
  );
}
