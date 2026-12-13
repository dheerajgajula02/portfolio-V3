// Traffic is relative to the first frame. Only serving instances get a path.
// The same number of requests leave the balancer as enter it.
function Requests({ path, count, still, delay = 0 }) {
  return (
    <g>
      <path d={path} fill="none" stroke="#629ddc" strokeWidth="2" opacity=".65" />
      {!still && Array.from({ length: count }, (_, i) => (
        <rect key={i} x="-5" y="-2.5" width="10" height="5" rx="2.5" fill="#adeaff">
          <animateMotion path={path} rotate="auto" dur="1560ms"
            begin={`-${delay + i * 1560 / count}ms`} repeatCount="indefinite" />
        </rect>
      ))}
    </g>
  );
}

function Instance({ number, ready, load }) {
  const color = ready && load === 1 ? '#68e4c2' : '#ffbd7f';
  return (
    <g data-instance={ready ? 'serving' : 'starting'} className="api-unit">
      <rect width="186" height="42" rx="5" fill="#11263e" stroke={color}
        strokeDasharray={ready ? undefined : '5 4'} />
      <circle cx="15" cy="21" r="4" fill={color} />
      <text x="29" y="26" fontWeight="600">API {number}</text>
      {ready ? Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={89 + i * 11} y="14" width="8" height="14" rx="1.5"
          fill={i < load * 4 ? color : '#324966'} />
      )) : <text x="90" y="26" fill={color}>Starting…</text>}
    </g>
  );
}

export default function Autoscale({ frame, still }) {
  const { traffic, serving, starting = 0 } = frame;
  const load = traffic / serving;
  return (
    <g className="autoscale" fill="#edf5ff" fontSize="16">
      <text x="21" y="35">Traffic</text>
      <text x="86" y="36" fontSize="22" fontWeight="600" fill="#adeaff">{traffic}×</text>
      {[1, 2, 3, 4].map(level => (
        <rect key={level} x={119 + level * 15} y={40 - level * 7} width="10" height={level * 7}
          rx="2" fill={level <= traffic ? '#84ccff' : '#2b4566'} />
      ))}
      <text x="495" y="35" textAnchor="end" fill="#68e4c2">{serving} {serving === 1 ? 'instance' : 'instances'} serving</text>
      <path d="M20 55H500" stroke="#314666" />

      <Requests path="M18 175H115" count={traffic * 2} still={still} />
      <rect x="113" y="144" width="70" height="62" rx="10" fill="#1a345d" stroke="#94beff" />
      <path d="M127 175H144M144 157V193M144 157H165M144 175H165M144 193H165"
        stroke="#94beff" strokeWidth="2.5" fill="none" />
      {[157, 175, 193].map(y => <circle key={y} cx="165" cy={y} r="4" fill="#adeaff" />)}
      <text x="148" y="231" textAnchor="middle">Load balancer</text>

      <rect x="299" y="65" width="204" height="220" rx="9" fill="#071122" stroke="#405372" />
      {[97, 149, 201, 253].map((y, i) => (
        <g key={i}>
          {i < serving && (
            <Requests path={`M183 175 C245 175 246 ${y} 308 ${y}`}
              count={load * 2} delay={i * 180} still={still} />
          )}
          <g transform={`translate(308 ${y - 21})`}>
            {i < serving + starting
              ? <Instance number={i + 1} ready={i < serving} load={load} />
              : <rect width="186" height="42" rx="5" fill="#0d192c" stroke="#283c59" strokeDasharray="4 5" />}
          </g>
        </g>
      ))}
    </g>
  );
}
