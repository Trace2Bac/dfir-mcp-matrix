import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './Insights.module.css';
import { ASTM_LABEL, type ProblemsData } from './ProblemDetails';
import { CHAPTER_COLOR, CHAPTER_INK } from './ProblemMap';
import ProblemCharts from './ProblemCharts';

// 첫 화면 지도 아래의 세 가지 보기: 흔한 문제 순위, 서버 × 장 약점, 원인·결과로 이어진 문제.
// 문제를 누르면 지도와 같은 패널(open)이 열린다.

export type Open = (cell: string | null, problem?: string | null, server?: string | null) => void;
export type Prob = {
  id: string; name: string; axis: string; cell: string; cellName: string;
  den: number; obs: string[]; cases: number; cwe: string[]; cweName: string[]; astm: string[];
  purpose: string[]; commonServers: string[]; // 훼손되는 목적, PoC 발생 가능성이 높음인 사례가 있는 서버
};

function useProbs(data: ProblemsData): Prob[] {
  return useMemo(() => {
    // 사례 수: problems.json의 cases(사례 → 문제 화면 경로)에서 문제별로 센다
    const casesByProblem: Record<string, number> = {};
    for (const [caseId, path] of Object.entries((data as unknown as { cases?: Record<string, string> }).cases ?? {})) {
      if (path.split('#')[1] !== caseId) continue; // 번호를 바꾼 사례의 옛 번호(새 사례로 가는 별칭)는 세지 않는다
      const id = path.split('#')[0].split('/').pop() ?? '';
      casesByProblem[id] = (casesByProblem[id] ?? 0) + 1;
    }
    return data.cells.flatMap(c =>
      c.heads.flatMap(h =>
        h.problems.map(p => ({
          id: p.id, name: p.name, axis: c.axis, cell: c.id, cellName: c.name,
          den: p.den, obs: p.obs, cases: casesByProblem[p.id] ?? 0,
          cwe: p.cwe ?? [], cweName: p.cweName ?? [], astm: p.astm ?? [],
          purpose: p.purpose ?? [], commonServers: p.commonServers ?? [],
        })),
      ),
    );
  }, [data]);
}

const share = (p: Prob) => (p.den ? p.obs.length / p.den : 0);
const pct = (x: number) => `${Math.round(x * 100)}%`;

function SortHead({ k, label, sort, setSort, align }: { k: string; label: string; sort: { k: string; dir: number }; setSort: (s: { k: string; dir: number }) => void; align?: 'right' | 'center' }) {
  const on = sort.k === k;
  return (
    <th scope="col" className={styles.sortTh} aria-sort={on ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
      <button
        type="button"
        className={`${styles.sortBtn} ${on ? styles.sortOn : ''}`}
        style={{ justifyContent: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start' }}
        onClick={() => setSort({ k, dir: on ? -sort.dir : k === 'id' || k === 'name' ? 1 : -1 })}
      >
        {label}
        <span className={styles.arrow}>{on ? (sort.dir > 0 ? '▲' : '▼') : ''}</span>
      </button>
    </th>
  );
}

function Chips({ data, value, onChange }: { data: ProblemsData; value: string; onChange: (v: string) => void }) {
  return (
    <div className={styles.chips} role="group" aria-label="장">
      {[['', '전체'], ...Object.keys(data.chapters).map(ch => [ch, `${ch}장`])].map(([k, t]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {k && <i style={{ background: CHAPTER_COLOR[k] }} />}
          {t}
        </button>
      ))}
    </div>
  );
}

// 1. 흔한 문제: 구현한 서버 중 관찰된 서버 비율
function ProblemTable({ data, probs, open }: { data: ProblemsData; probs: Prob[]; open: Open }) {
  const [ch, setCh] = useState('');
  const [sort, setSort] = useState({ k: 'share', dir: -1 });
  const [all, setAll] = useState(false);
  const [minDen, setMinDen] = useState(true); // 구현한 서버가 적으면 비율이 쉽게 100%가 되므로 기본으로 뺀다
  const key: Record<string, (p: Prob) => number | string> = {
    id: p => p.id, name: p => p.name, share: share, obs: p => p.obs.length, cases: p => p.cases,
  };
  const rows = probs
    .filter(p => (!ch || p.axis === ch) && (!minDen || p.den >= 5))
    .sort((a, b) => {
      const x = key[sort.k](a), y = key[sort.k](b);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || b.obs.length - a.obs.length || a.id.localeCompare(b.id);
    });
  const shown = all ? rows : rows.slice(0, 12);
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>어떤 문제가 가장 흔한가</h2>
      <p className={styles.lead}>
        구현한 서버 중 문제가 나온 비율입니다. 위에 있을수록 먼저 지킬 곳입니다.
      </p>
      <div className={styles.tools}>
        <Chips data={data} value={ch} onChange={setCh} />
        <label className={styles.check}>
          <input type="checkbox" checked={minDen} onChange={e => setMinDen(e.target.checked)} /> 구현한 서버 5곳 이상
        </label>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <SortHead k="id" label="문제" sort={sort} setSort={setSort} />
              <SortHead k="name" label="이름" sort={sort} setSort={setSort} />
              <SortHead k="share" label="관찰 비율" sort={sort} setSort={setSort} />
              <SortHead k="obs" label="서버" sort={sort} setSort={setSort} align="right" />
              <SortHead k="cases" label="사례" sort={sort} setSort={setSort} align="right" />
              <th scope="col">결과 범주</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(p => (
              <tr key={p.id} className={styles.clickRow} onClick={() => open(p.cell, p.id)}>
                <td className={styles.mono}>
                  <button type="button" className={styles.linkBtn} style={{ color: CHAPTER_COLOR[p.axis] }} onClick={e => { e.stopPropagation(); open(p.cell, p.id); }}>
                    {p.id}
                  </button>
                </td>
                <td className={styles.nameCell}>{p.name}</td>
                <td className={styles.barCell}>
                  <span className={styles.bar}>
                    <span style={{ width: pct(share(p)), background: CHAPTER_COLOR[p.axis] }} />
                  </span>
                  <span className={styles.mono}>{pct(share(p))}</span>
                </td>
                <td className={`${styles.mono} ${styles.num}`}>{p.obs.length}/{p.den}</td>
                <td className={`${styles.mono} ${styles.num}`}>{p.cases}</td>
                <td className={styles.small}>{p.astm.map(a => ASTM_LABEL[a] ?? a).join(', ') || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 12 && (
        <button type="button" className={styles.more} onClick={() => setAll(!all)}>
          {all ? '줄이기' : `${rows.length}개 모두 보기`}
        </button>
      )}
    </section>
  );
}

// 2. 서버마다 약한 장
function ServerTable({ data, probs, open }: { data: ProblemsData; probs: Prob[]; open: Open }) {
  const chapters = Object.keys(data.chapters);
  const [sort, setSort] = useState({ k: 'total', dir: -1 });
  const [mode, setMode] = useState<'ratio' | 'count'>('ratio');
  const [pick, setPick] = useState<{ s: string; ch: string } | null>(null);
  const has = (p: Prob, s: string) => {
    const c = data.cells.find(x => x.id === p.cell)!;
    return c.heads.some(h => h.problems.some(q => q.id === p.id && (q.denList.includes(s) || q.obs.includes(s))));
  };
  const rows = useMemo(
    () =>
      data.servers.map(s => {
        const c = chapters.map(ch => {
          const ps = probs.filter(p => p.axis === ch && has(p, s));
          return { ch, d: ps.length, o: ps.filter(p => p.obs.includes(s)) };
        });
        const o = c.reduce((a, x) => a + x.o.length, 0), d = c.reduce((a, x) => a + x.d, 0);
        return { s, c, o, d };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, probs],
  );
  const val = (r: (typeof rows)[number], k: string): number | string => {
    if (k === 'name') return r.s.toLowerCase();
    if (k === 'total') return mode === 'ratio' ? (r.d ? r.o / r.d : 0) : r.o;
    const x = r.c[chapters.indexOf(k)];
    return mode === 'ratio' ? (x.d ? x.o.length / x.d : -1) : x.o.length;
  };
  const sorted = [...rows].sort((a, b) => {
    const x = val(a, sort.k), y = val(b, sort.k);
    return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || a.s.localeCompare(b.s);
  });
  const picked = pick ? rows.find(r => r.s === pick.s)!.c.find(x => x.ch === pick.ch)! : null;
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>서버마다 어느 장이 약한가</h2>
      <p className={styles.lead}>
        장마다 관찰된 문제의 비율입니다. 칸을 누르면 문제 목록이 오른쪽에 나옵니다.
      </p>
      <div className={styles.chips} role="group" aria-label="표시">
        {(
          [
            ['ratio', '비율'],
            ['count', '개수'],
          ] as const
        ).map(([k, t]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}>
            {t}
          </button>
        ))}
      </div>
      <div className={styles.split}>
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.grid}`}>
          <colgroup>
            <col style={{ width: '34%' }} />
            {chapters.map(ch => (
              <col key={ch} style={{ width: `${54 / chapters.length}%` }} />
            ))}
            <col style={{ width: '12%' }} />
          </colgroup>
          <thead>
            <tr>
              <SortHead k="name" label="서버" sort={sort} setSort={setSort} />
              {chapters.map(ch => (
                <SortHead key={ch} k={ch} label={`${ch}장`} sort={sort} setSort={setSort} align="center" />
              ))}
              <SortHead k="total" label="전체" sort={sort} setSort={setSort} align="center" />
            </tr>
          </thead>
          <tbody>
            {sorted.map(r => (
              <tr key={r.s} className={`${styles.srvRow} ${pick?.s === r.s ? styles.srvRowOn : ''}`}>
                <td className={styles.srv} title={r.s}>{r.s}</td>
                {r.c.map(x => {
                  const t = x.d ? x.o.length / x.d : 0;
                  const on = pick?.s === r.s && pick.ch === x.ch;
                  return (
                    <td key={x.ch} className={styles.heatTd}>
                      <button
                        type="button"
                        className={`${styles.heat} ${on ? styles.heatOn : ''}`}
                        disabled={!x.o.length}
                        title={`${r.s} · ${x.ch}장: 구현한 문제 ${x.d}개 중 ${x.o.length}개 관찰`}
                        style={{ background: x.d ? `color-mix(in srgb, ${CHAPTER_COLOR[x.ch]} ${Math.round(12 + 88 * t)}%, var(--ifm-background-color))` : 'transparent', color: t > 0.55 ? CHAPTER_INK[x.ch] : undefined }}
                        onClick={() => setPick(on ? null : { s: r.s, ch: x.ch })}
                      >
                        {!x.d ? '–' : mode === 'ratio' ? pct(t) : `${x.o.length}/${x.d}`}
                      </button>
                    </td>
                  );
                })}
                <td className={`${styles.mono} ${styles.total}`}>{mode === 'ratio' ? pct(r.d ? r.o / r.d : 0) : `${r.o}/${r.d}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className={styles.side}>
      {!(pick && picked) && <p className={styles.small}>칸을 누르면 여기에 문제 목록이 나옵니다.</p>}
      {pick && picked && (
        <div>
          <p>
            <b>{pick.s}</b> · {pick.ch}장 {data.chapters[pick.ch]}: 구현한 문제 {picked.d}개 중 {picked.o.length}개 관찰
          </p>
          <ul>
            {picked.o.map(p => (
              <li key={p.id}>
                <button type="button" className={styles.linkBtn} onClick={() => open(p.cell, p.id, pick.s)}>
                  {p.id}
                </button>{' '}
                {p.name}
              </li>
            ))}
          </ul>
        </div>
      )}
      </aside>
      </div>
    </section>
  );
}

// 3. 원인(CWE)·결과(ASTM)로 이어진 문제: 바깥 고리는 문제, 안쪽 원은 원인이나 결과 범주
type Hub = { id: string; label: string; name: string; ps: Prob[]; chs: Set<string>; x: number; y: number };
function CauseRing({ data, probs, open }: { data: ProblemsData; probs: Prob[]; open: Open }) {
  const [mode, setMode] = useState<'cwe' | 'astm'>('cwe');
  const [hover, setHover] = useState<{ hub?: Hub; p?: Prob } | null>(null);
  const [sel, setSel] = useState<{ hub?: Hub; p?: Prob } | null>(null);
  const S = 640, R = 262, Ri = R * 0.5, c0 = S / 2;
  // 확대·이동: 휠로 확대, 끌어서 이동. 끈 뒤의 클릭은 선택을 풀지 않는다
  const [z, setZ] = useState({ k: 1, x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; zx: number; zy: number; moved: boolean } | null>(null);
  const zoomAt = (factor: number, px = c0, py = c0) =>
    setZ(o => {
      const k = Math.min(6, Math.max(1, o.k * factor));
      const f = k / o.k;
      return k === 1 ? { k: 1, x: 0, y: 0 } : { k, x: px - (px - o.x) * f, y: py - (py - o.y) * f };
    });
  const toSvg = (cx: number, cy: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    return [((cx - r.left) / r.width) * S, ((cy - r.top) / r.height) * S];
  };
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const [px, py] = toSvg(e.clientX, e.clientY);
      zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, px, py);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chapters = Object.keys(data.chapters);
  const { pos, hubs, bands } = useMemo(() => {
    const ordered = [...probs];
    const gap = 0.06, per = (2 * Math.PI - gap * chapters.length) / ordered.length;
    const pos: Record<string, number> = {};
    let a = -Math.PI / 2 + gap / 2, last = '';
    const bands: { ch: string; a0: number; a1: number }[] = [];
    for (const p of ordered) {
      if (last && p.axis !== last) a += gap;
      if (p.axis !== last) bands.push({ ch: p.axis, a0: a, a1: a });
      pos[p.id] = a + per / 2;
      a += per;
      bands[bands.length - 1].a1 = a;
      last = p.axis;
    }
    const map: Record<string, Hub> = {};
    for (const p of ordered) {
      const keys = mode === 'cwe' ? p.cwe.map((c, i) => [c, c.replace('CWE-', ''), p.cweName[i] ?? c]) : p.astm.map(x => [x, ASTM_LABEL[x] ?? x, x]);
      for (const [id, label, name] of keys) (map[id] ??= { id, label, name, ps: [], chs: new Set(), x: 0, y: 0 }).ps.push(p);
    }
    let hubs = Object.values(map).filter(h => mode === 'astm' || h.ps.length >= 2);
    hubs.forEach(h => { h.chs = new Set(h.ps.map(p => p.axis)); });
    const meanAngle = (h: Hub) => Math.atan2(h.ps.reduce((s, p) => s + Math.sin(pos[p.id]), 0), h.ps.reduce((s, p) => s + Math.cos(pos[p.id]), 0));
    hubs = hubs.sort((x, y) => meanAngle(x) - meanAngle(y));
    hubs.forEach((h, i) => { const t = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / hubs.length; h.x = c0 + Ri * Math.cos(t); h.y = c0 + Ri * Math.sin(t); });
    return { pos, hubs, bands };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [probs, mode]);
  const pt = (a: number, r: number) => [c0 + r * Math.cos(a), c0 + r * Math.sin(a)];
  const arc = (a0: number, a1: number, r0: number, r1: number) => {
    const [x0, y0] = pt(a0, r1), [x1, y1] = pt(a1, r1), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
    const big = a1 - a0 > Math.PI ? 1 : 0;
    return `M${x0},${y0} A${r1},${r1} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${big} 0 ${x3},${y3} Z`;
  };
  const maxCases = Math.max(...probs.map(p => p.cases), 1);
  const maxHub = Math.max(...hubs.map(h => h.ps.length), 2);
  const f = sel ?? hover;
  const linked = (h: Hub, p: Prob) => !f || (f.hub ? f.hub === h : f.p === p);
  const live = new Set<string>();
  if (f) hubs.forEach(h => h.ps.forEach(p => { if (linked(h, p)) { live.add(h.id); live.add(p.id); } }));
  const none = probs.filter(p => (mode === 'cwe' ? !p.cwe.length : !p.astm.length)).length;
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>{mode === 'cwe' ? '여러 문제에 공통된 원인' : '결과가 어떻게 틀리나'}</h2>
      <p className={styles.lead}>
        {mode === 'cwe'
          ? '바깥 점은 문제, 안쪽 원은 여러 문제에 공통된 원인(CWE)입니다. 원을 누르면 그 원인이 있는 문제가 보입니다.'
          : `안쪽 원은 결과가 틀리는 방식(ASTM 오류 범주)입니다. 선이 없는 ${none}개는 기록이나 기밀이 훼손되는 문제입니다.`}
      </p>
      <div className={styles.chips} role="group" aria-label="안쪽 원">
        {(
          [
            ['cwe', '원인 (CWE)'],
            ['astm', '결과 (ASTM 오류 범주)'],
          ] as const
        ).map(([k, t]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => { setMode(k); setSel(null); }}>
            {t}
          </button>
        ))}
      </div>
      <div className={styles.ringWrap}>
        <div className={styles.ringBox}>
        <div className={styles.zoomBtns}>
          <button type="button" aria-label="확대" onClick={() => zoomAt(1.4)}>+</button>
          <button type="button" aria-label="축소" onClick={() => zoomAt(1 / 1.4)}>−</button>
          <button type="button" onClick={() => setZ({ k: 1, x: 0, y: 0 })}>원래대로</button>
        </div>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${S} ${S}`}
          className={`${styles.ring} ${z.k > 1 ? styles.grab : ''}`}
          role="img"
          aria-label="문제와 원인·결과의 연결"
          onPointerDown={e => {
            drag.current = { x: e.clientX, y: e.clientY, zx: z.x, zy: z.y, moved: false };
          }}
          onPointerMove={e => {
            const d = drag.current;
            if (!d || z.k === 1) return;
            const r = svgRef.current!.getBoundingClientRect();
            const dx = ((e.clientX - d.x) / r.width) * S, dy = ((e.clientY - d.y) / r.height) * S;
            if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
            setZ(o => ({ ...o, x: d.zx + dx, y: d.zy + dy }));
          }}
          onPointerUp={() => {
            setTimeout(() => (drag.current = null), 0);
          }}
          onPointerLeave={() => (drag.current = null)}
          onClick={() => {
            if (!drag.current?.moved) setSel(null);
          }}
        >
          <g transform={`translate(${z.x},${z.y}) scale(${z.k})`}>
          {bands.map(b => {
            const [lx, ly] = pt((b.a0 + b.a1) / 2, R + 30);
            return (
              <g key={b.ch}>
                <path d={arc(b.a0, b.a1, R + 4, R + 10)} fill={CHAPTER_COLOR[b.ch]} />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className={styles.bandLabel} fill={CHAPTER_COLOR[b.ch]}>
                  {b.ch}장
                </text>
              </g>
            );
          })}
          <g fill="none">
            {hubs.flatMap(h =>
              h.ps.map(p => {
                const [x2, y2] = pt(pos[p.id], R - 4), [qx, qy] = pt(pos[p.id], R * 0.55);
                const on = f && linked(h, p);
                return (
                  <path
                    key={h.id + p.id}
                    d={`M${h.x},${h.y} Q${(qx + h.x) / 2},${(qy + h.y) / 2} ${x2},${y2}`}
                    stroke={on ? CHAPTER_COLOR[p.axis] : 'var(--ifm-color-emphasis-500)'}
                    strokeOpacity={f ? (on ? 0.9 : 0.03) : 0.25}
                    strokeWidth={1.2}
                  />
                );
              }),
            )}
          </g>
          {probs.map(p => {
            const [x, y] = pt(pos[p.id], R - 4);
            // 확대하면 문제 번호를 고리 안쪽에 반지름 방향으로 쓴다(글자 크기는 배율과 상관없이 같다)
            const a = pos[p.id], deg = (a * 180) / Math.PI, flip = Math.cos(a) < 0;
            const [lx, ly] = pt(a, R - 14);
            return (
              <g key={p.id}>
              {z.k >= 1.5 && (
                <text
                  x={lx} y={ly} fontSize={11 / z.k} textAnchor={flip ? 'start' : 'end'} dominantBaseline="middle"
                  transform={`rotate(${flip ? deg + 180 : deg} ${lx} ${ly})`}
                  className={styles.dotLabel} opacity={!f || live.has(p.id) || f.p === p ? 1 : 0.2}
                >
                  {p.id}
                </text>
              )}
              <circle
                cx={x} cy={y} r={2.5 + 5.5 * Math.sqrt(p.cases / maxCases)} fill={CHAPTER_COLOR[p.axis]}
                opacity={!f || live.has(p.id) || f.p === p ? 1 : 0.18} className={styles.dot}
                onMouseEnter={() => setHover({ p })} onMouseLeave={() => setHover(null)}
                onClick={e => { e.stopPropagation(); setSel(sel?.p === p ? null : { p }); }}
              >
                <title>{`${p.id} ${p.name}`}</title>
              </circle>
              </g>
            );
          })}
          {hubs.map(h => {
            const r = mode === 'cwe' ? 11 + 8 * Math.sqrt((h.ps.length - 2) / Math.max(1, maxHub - 2)) : 12 + 18 * Math.sqrt(h.ps.length / maxHub);
            return (
              <g key={h.id} transform={`translate(${h.x},${h.y})`} opacity={!f || live.has(h.id) ? 1 : 0.2} className={styles.dot}
                onMouseEnter={() => setHover({ hub: h })} onMouseLeave={() => setHover(null)}
                onClick={e => { e.stopPropagation(); setSel(sel?.hub === h ? null : { hub: h }); }}>
                <circle r={r} fill="var(--ifm-background-color)" stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.6} />
                <text textAnchor="middle" dominantBaseline="middle" className={mode === 'cwe' ? styles.hubId : styles.hubName}>
                  {h.label}
                </text>
                {z.k >= 2 && mode === 'cwe' && (
                  <text y={r + 12 / z.k} textAnchor="middle" dominantBaseline="hanging" fontSize={10 / z.k} className={styles.hubLabel}>
                    {h.name.length > 16 ? `${h.name.slice(0, 15)}…` : h.name}
                  </text>
                )}
                <title>{`${h.id} ${h.name} · 문제 ${h.ps.length}개`}</title>
              </g>
            );
          })}
          {!f && z.k === 1 && (
            <g pointerEvents="none">
              <text x={c0} y={c0 - 10} textAnchor="middle" className={styles.centerN}>{mode === 'cwe' ? hubs.length : `${probs.length - none}/${probs.length}`}</text>
              <text x={c0} y={c0 + 16} textAnchor="middle" className={styles.centerL}>{mode === 'cwe' ? '공통 원인' : '결과 값이 틀리는 문제'}</text>
            </g>
          )}
          </g>
        </svg>
        </div>
        <div className={styles.side}>
          {!sel && (
            <>
              <p className={styles.small}>
                원이나 점을 누르면 이어진 문제가 나옵니다. 휠로 확대합니다.
              </p>
              <b>{mode === 'cwe' ? '공통 원인 (문제 많은 순)' : '결과 범주'}</b>
              <ul className={styles.quick}>
                {[...hubs]
                  .sort((a, b) => b.ps.length - a.ps.length || a.id.localeCompare(b.id))
                  .slice(0, 8)
                  .map(h => (
                    <li key={h.id}>
                      <button type="button" className={styles.quickBtn} onClick={() => setSel({ hub: h })} onMouseEnter={() => setHover({ hub: h })} onMouseLeave={() => setHover(null)}>
                        <span className={styles.quickName}>{mode === 'cwe' ? `${h.id} ${h.name}` : h.label}</span>
                        <span className={styles.quickChs}>
                          {[...h.chs].sort().map(c => (
                            <i key={c} style={{ background: CHAPTER_COLOR[c] }} title={`${c}장`} />
                          ))}
                          <span>{h.ps.length}</span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          )}
          {sel?.hub && (
            <>
              <b>{mode === 'cwe' ? sel.hub.id : sel.hub.label}</b>
              <span>{mode === 'cwe' ? sel.hub.name : sel.hub.id}</span>
              <span className={styles.small}>
                문제 {sel.hub.ps.length}개 · {[...sel.hub.chs].sort().map(c => `${c}장`).join(', ')}
              </span>
              <ul>
                {sel.hub.ps.map(p => (
                  <li key={p.id}>
                    <button type="button" className={styles.linkBtn} onClick={() => open(p.cell, p.id)}>{p.id}</button> {p.name}
                  </li>
                ))}
              </ul>
            </>
          )}
          {sel?.p && (
            <>
              <button type="button" className={styles.linkBtn} onClick={() => open(sel.p!.cell, sel.p!.id)}><b>{sel.p.id}</b></button>
              <span>{sel.p.name}</span>
              <span className={styles.small}>원인</span>
              <ul>{sel.p.cwe.length ? sel.p.cwe.map((c, i) => <li key={c}>{c} {sel.p!.cweName[i]}</li>) : <li>미기재</li>}</ul>
              <span className={styles.small}>결과 범주</span>
              <ul>{sel.p.astm.length ? sel.p.astm.map(a => <li key={a}>{ASTM_LABEL[a] ?? a}</li>) : <li>해당 없음 (결과 값이 아닌 기록·기밀 문제)</li>}</ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Insights({ data, open }: { data: ProblemsData; open: Open }) {
  const probs = useProbs(data);
  return (
    <div className={styles.wrap}>
      <ProblemCharts data={data} probs={probs} open={open} />
      <ProblemTable data={data} probs={probs} open={open} />
      <ServerTable data={data} probs={probs} open={open} />
      <CauseRing data={data} probs={probs} open={open} />
    </div>
  );
}
