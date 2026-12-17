// Queue view for QoS scenes: classify → per-class queues (with WRED
// thresholds) → scheduler → egress. Drawn in the same 520 × 300 space.

const BAR_X = 178;
const BAR_W = 196;
const BAR_H = 28;
const CELLS = 14;

function Stream({ d, n, ms, tone, still, delay = 0, fade }) {
  if (still || !n) return null;
  return Array.from({ length: n }, (_, i) => (
    <circle key={i} r="3.1" className={`rp-pkt rp-pkt-${tone}`}>
      <animateMotion dur={`${ms}ms`} begin={`${-Math.round(i * ms / n) - delay}ms`} repeatCount="indefinite" path={d} />
      {fade && <animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur={`${ms}ms`}
        begin={`${-Math.round(i * ms / n) - delay}ms`} repeatCount="indefinite" />}
    </circle>
  ));
}

export default function Queues({ frame, still }) {
  const qs = frame?.queues || [];
  const gap = qs.length > 3 ? 14 : 24;
  const total = qs.length * BAR_H + (qs.length - 1) * gap;
  const top = 158 - total / 2;
  return (
    <g className="qv">
      <line x1="8" y1="158" x2="58" y2="158" className="qv-wire" />
      <g className="qv-box"><rect x="58" y="138" width="78" height="40" rx="5" /><text x="97" y="162" textAnchor="middle">{frame?.classifier || 'classify'}</text></g>
      <g className="qv-box"><rect x="414" y="138" width="78" height="40" rx="5" /><text x="453" y="162" textAnchor="middle">{frame?.scheduler || 'schedule'}</text></g>
      <line x1="492" y1="158" x2="516" y2="158" className="qv-wire" />
      {frame?.title && <text x="260" y="26" textAnchor="middle" className="qv-title">{frame.title}</text>}
      {frame?.egress && <text x="453" y="196" textAnchor="middle" className="qv-note">{frame.egress}</text>}

      {qs.map((q, i) => {
        const y = top + i * (BAR_H + gap);
        const cy = y + BAR_H / 2;
        const filled = Math.round((q.fill ?? 0) * CELLS);
        const cw = BAR_W / CELLS;
        const tone = q.tone || 'traffic';
        return (
          <g key={q.label} className="qv-q" data-tone={tone} data-drop={q.drop ? 'yes' : 'no'}>
            <path d={`M136 158 C150 158 156 ${cy} ${BAR_X - 4} ${cy}`} className="qv-wire" />
            <path d={`M${BAR_X + BAR_W + 4} ${cy} C396 ${cy} 400 158 414 158`} className="qv-wire" />
            <text x={BAR_X} y={y - 6} className="qv-label">{q.label}</text>
            {q.note && <text x={BAR_X + BAR_W} y={y - 6} textAnchor="end" className="qv-note">{q.note}</text>}
            <rect x={BAR_X} y={y} width={BAR_W} height={BAR_H} rx="4" className="qv-bar" />
            {Array.from({ length: CELLS }, (_, c) => (
              <rect key={c} x={BAR_X + BAR_W - (c + 1) * cw + 1.5} y={y + 4} width={cw - 3} height={BAR_H - 8} rx="1.5"
                className={c < filled ? `qv-cell qv-cell-${tone}` : 'qv-cell'} />
            ))}
            {q.min != null && (
              <g className="qv-th">
                <line x1={BAR_X + BAR_W - q.min * BAR_W} x2={BAR_X + BAR_W - q.min * BAR_W} y1={y - 2} y2={y + BAR_H + 2} />
                <text x={BAR_X + BAR_W - q.min * BAR_W} y={y + BAR_H + 11} textAnchor="middle">min</text>
              </g>
            )}
            {q.max != null && (
              <g className="qv-th qv-th-max">
                <line x1={BAR_X + BAR_W - q.max * BAR_W} x2={BAR_X + BAR_W - q.max * BAR_W} y1={y - 2} y2={y + BAR_H + 2} />
                <text x={BAR_X + BAR_W - q.max * BAR_W} y={y + BAR_H + 11} textAnchor="middle">max</text>
              </g>
            )}
            {q.drop && <text x={BAR_X - 8} y={cy + 4} textAnchor="end" className="qv-drop">✕ {q.drop}</text>}
            <Stream d={`M8 158 L136 158 C150 158 156 ${cy} ${BAR_X + BAR_W - filled * cw} ${cy}`} n={q.inRate ?? 2}
              ms={1700} tone={tone} still={still} delay={i * 230} />
            {q.drop && (
              <Stream d={`M8 158 L136 158 C150 158 156 ${cy} ${BAR_X - 6} ${cy} L${BAR_X - 12} ${cy + 26}`} n={q.dropRate ?? 1}
                ms={1900} tone="attack" still={still} delay={i * 310 + 400} fade />
            )}
            <Stream d={`M${BAR_X + BAR_W + 4} ${cy} C396 ${cy} 400 158 414 158 L516 158`} n={q.outRate ?? 2}
              ms={1100} tone={tone} still={still} delay={i * 190} />
          </g>
        );
      })}
    </g>
  );
}
