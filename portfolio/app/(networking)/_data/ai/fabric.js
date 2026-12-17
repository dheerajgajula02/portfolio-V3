const up = (label) => ({ label, tone: 'up' });
const warn = (label) => ({ label, tone: 'warn' });
const down = (label) => ({ label, tone: 'down' });
/* ── RoCEv2: PFC + DCQCN ───────────────────────────────────────────────── */
const rdmaFlows = [{ path: ['s1', 'L1', 'S', 'L2', 'r'] }, { path: ['s2', 'L1', 'S', 'L2', 'r'] }];
export const rdma = {
  id: 'rdma', tab: 'RoCE: PFC + DCQCN', concept: 'pfc-rdma',
  question: 'How do you make Ethernet lossless enough for RDMA?',
  title: 'RoCEv2 with ECN/DCQCN and PFC',
  caption: 'Illustration. DCQCN is the first line of defence; PFC pause is the backstop.',
  nodes: {
    s1: { x: 60, y: 80, label: 'gpu-a', kind: 'server' },
    s2: { x: 60, y: 220, label: 'gpu-b', kind: 'server' },
    L1: { x: 170, y: 150, label: 'leaf1', kind: 'switch' },
    S: { x: 290, y: 150, label: 'spine', kind: 'switch' },
    L2: { x: 400, y: 150, label: 'leaf2', kind: 'switch' },
    r: { x: 480, y: 240, label: 'gpu-c', kind: 'server' },
  },
  links: [['s1', 'L1'], ['s2', 'L1'], ['L1', 'S'], ['S', 'L2'], ['L2', 'r']],
  base: { status: up('Line rate'), flows: [] },
  idle: 'Two GPUs write to a third with RDMA over Converged Ethernet v2.',
  steps: [
    { t: 1800, who: 'RoCEv2', msg: 'RDMA over UDP/IP (port 4791): NICs move memory directly, bypassing the kernel. Its go-back-N recovery handles loss badly.', flows: rdmaFlows },
    { t: 3800, who: 'incast', tone: 'warn', msg: 'Two senders at line rate into one 100G port: leaf2\u2019s egress queue builds.', status: warn('Queue building'), nodes: { L2: 'hot' } },
    { t: 5800, who: 'ECN', msg: 'Past the ECN threshold, leaf2 marks packets Congestion Experienced instead of dropping them.', marks: [{ near: 'L2', to: 'r', text: 'ECN CE', tone: 'warn', at: 0.45 }] },
    { t: 7800, who: 'DCQCN', tone: 'up', msg: 'The receiving NIC returns congestion notification packets (CNPs). DCQCN senders cut their rate, then probe back up.', flows: [...rdmaFlows, { path: ['r', 'L2', 'S', 'L1', 's1'], tone: 'control', n: 1 }, { path: ['r', 'L2', 'S', 'L1', 's2'], tone: 'control', n: 1 }] },
    { t: 9800, who: 'PFC', tone: 'warn', msg: 'If the buffer still reaches XOFF, leaf2 sends a PFC PAUSE for that priority to the spine: no drops, but the spine queue now stops too.', status: warn('PFC pause'), flows: rdmaFlows.map(f=>({path:f.path.slice(0,3)})), links: { 'S|L2': 'active' }, marks: [{ near: 'L2', to: 'r', text: 'ECN CE', tone: 'warn', at: 0.45 }, { near: 'L2', to: 'S', text: 'PAUSE p3', tone: 'down', at: 0.4 }] },
    { t: 11800, who: 'risk', msg: 'Hop-by-hop pause spreads: head-of-line blocking, pause storms, even deadlock. So PFC stays the last resort behind DCQCN.', status: up('Rate controlled'), flows: rdmaFlows.map(f=>({...f,n:1})), links: {'S|L2':'up'}, nodes: { L2: 'idle' }, marks: [] },
  ],
  end: 14500,
};

/* ── Incast + DCTCP ────────────────────────────────────────────────────── */
const workers = ['w1', 'w2', 'w3', 'w4', 'w5'];
export const incast = {
  id: 'incast', tab: 'Incast + DCTCP', concept: 'dc-transport',
  question: 'Why does plain TCP struggle inside a datacenter?',
  title: 'Partition/aggregate incast and DCTCP',
  caption: 'Illustration of the incast pattern behind DCTCP (Alizadeh et al.).',
  nodes: {
    ...Object.fromEntries(workers.map((w, i) => [w, { x: 80, y: 40 + i * 55, label: `worker${i + 1}`, kind: 'server' }])),
    T: { x: 290, y: 150, label: 'ToR', kind: 'switch' },
    agg: { x: 450, y: 150, label: 'aggregator', kind: 'server' },
  },
  links: [...workers.map((w) => [w, 'T']), ['T', 'agg']],
  base: { status: up('Idle'), flows: [] },
  idle: 'A search-style query fans out to five workers.',
  steps: [
    { t: 1800, who: 'query', msg: 'The aggregator sends one request to every worker at the same moment.', flows: workers.map((w) => ({ path: ['agg', 'T', w], tone: 'control', n: 1 })) },
    { t: 3800, who: 'incast', tone: 'warn', msg: 'All five answer at once. The ToR port toward the aggregator overflows its shallow buffer.', status: warn('Buffer overflow'), nodes: { T: 'hot' }, flows: workers.map((w) => ({ path: [w, 'T', 'agg'] })) },
    { t: 5800, who: 'TCP', tone: 'down', msg: 'Plain TCP: whole windows are lost, flows wait out a 200 ms retransmission timeout, and the link sits idle. Throughput collapses.', status: down('RTO stall'), links: { 'T|agg': 'off' }, flows: workers.map((w) => ({ path: [w, 'T'], tone: 'attack', n: 1 })) },
    { t: 7800, who: 'DCTCP', tone: 'up', msg: 'DCTCP: the switch ECN-marks when the queue passes K. Senders cut their window in proportion to the fraction of marked packets (α).', status: up('Short queue'), nodes: { T: 'ok' }, links: { 'T|agg': 'up' }, marks: [{ near: 'T', to: 'agg', text: 'ECN > K', tone: 'warn', at: 0.4 }], flows: workers.map((w) => ({ path: [w, 'T', 'agg'], n: 1 })) },
    { t: 9800, who: 'result', msg: 'Queues stay short: low latency for small "mice" flows and full throughput for large "elephant" flows.' },
  ],
  end: 12500,
};
/* ── CONGA ─────────────────────────────────────────────────────────────── */
export const conga = {
  id: 'conga', tab: 'CONGA', concept: 'conga',
  question: 'What if the fabric is asymmetric after a failure?',
  title: 'Congestion-aware flowlet balancing',
  caption: 'Illustration of CONGA (Alizadeh et al.): leaf-to-leaf congestion feedback, decisions per flowlet.',
  nodes: {
    h1: { x: 50, y: 150, label: 'hosts', kind: 'host' },
    L1: { x: 160, y: 150, label: 'leaf1', kind: 'switch' },
    S1: { x: 290, y: 60, label: 'spine1', kind: 'switch' },
    S2: { x: 290, y: 240, label: 'spine2', kind: 'switch' },
    L2: { x: 420, y: 150, label: 'leaf2', kind: 'switch' },
    h2: { x: 490, y: 230, label: 'hosts', kind: 'host' },
  },
  links: [['h1', 'L1'], ['L1', 'S1'], ['L1', 'S2'], ['S1', 'L2', 'data', '2 × 40G'], ['S2', 'L2', 'data', '1 × 40G'], ['L2', 'h2']],
  base: { status: warn('Unequal paths'), flows: [] },
  idle: 'One of spine2\u2019s two links to leaf2 has failed, so the paths are no longer equal.',
  steps: [
    { t: 1800, who: 'ECMP', tone: 'down', msg: 'ECMP still splits 50/50. The spine2 path has half the capacity, so it congests while spine1 has headroom.', status: down('Asymmetric overload'), nodes: { S2: 'hot' }, links: { 'S2|L2': 'down' }, flows: [{ path: ['h1', 'L1', 'S1', 'L2', 'h2'], n: 2 }, { path: ['h1', 'L1', 'S2', 'L2', 'h2'], n: 2, tone: 'warn' }] },
    { t: 3800, who: 'feedback', msg: 'Packets carry a congestion metric in the overlay header; leaf2 feeds the worst link on each path back to leaf1.', flows: [{ path: ['h1', 'L1', 'S1', 'L2', 'h2'], n: 2 }, { path: ['h1', 'L1', 'S2', 'L2', 'h2'], n: 2, tone: 'warn' }, { path: ['L2', 'S2', 'L1'], tone: 'control', n: 1 }] },
    { t: 5800, who: 'flowlets', tone: 'up', msg: 'leaf1 moves new flowlets (bursts separated by a gap) to the least congested path, so the switch keeps a burst on one path.', status: up('Balanced by capacity'), nodes: { S2: 'idle' }, links: { 'S2|L2': 'up' }, flows: [{ path: ['h1', 'L1', 'S1', 'L2', 'h2'], n: 4 }, { path: ['h1', 'L1', 'S2', 'L2', 'h2'], n: 1, tone: 'warn' }] },
    { t: 7800, who: 'result', msg: 'Load follows real capacity in hardware, at microsecond timescales, with no change to the hosts.' },
  ],
  end: 10500,
};
/* ── B4 / SDN WAN ──────────────────────────────────────────────────────── */
export const b4 = {
  id: 'b4', tab: 'B4 SDN WAN', concept: 'sdn-wan',
  question: 'How did Google run its inter-datacenter WAN near 100% utilization?',
  title: 'Centralized traffic engineering (B4)',
  caption: 'Illustration based on B4 (Jain et al.).',
  nodes: {
    te: { x: 260, y: 30, label: 'TE server', kind: 'ctrl' },
    d1: { x: 70, y: 150, label: 'DC-1', kind: 'router' },
    d2: { x: 260, y: 110, label: 'DC-2', kind: 'router' },
    d3: { x: 260, y: 250, label: 'DC-3', kind: 'router' },
    d4: { x: 450, y: 150, label: 'DC-4', kind: 'router' },
  },
  links: [['d1', 'd2'], ['d1', 'd3'], ['d2', 'd4'], ['d3', 'd4'], ['d2', 'd3'], ['te', 'd1', 'ctrl'], ['te', 'd4', 'ctrl']],
  base: { status: up('Shortest paths'), flows: [{ path: ['d1', 'd2', 'd4'] }] },
  idle: 'Classic routing puts all DC-1 → DC-4 traffic on the shortest path.',
  steps: [
    { t: 1800, who: 'demand', msg: 'Site controllers report demand per application class to the central TE server.', flows: [{ path: ['d1', 'd2', 'd4'] }, { path: ['d1', 'te'], tone: 'control', n: 1 }, { path: ['d4', 'te'], tone: 'control', n: 1 }] },
    { t: 3800, who: 'TE', msg: 'It computes a max-min fair allocation and splits DC-1 → DC-4 over several tunnels, using paths that would otherwise sit idle.', flows: [{ path: ['d1', 'd2', 'd4'] }, { path: ['d1', 'd3', 'd4'] }, { path: ['d1', 'd2', 'd3', 'd4'], n: 1 }] },
    { t: 5800, who: 'utilization', tone: 'up', msg: 'Links run close to 100% for elastic copy traffic. Latency-sensitive classes keep priority.', status: up('Links near 100%') },
    { t: 7800, who: 'failure', tone: 'down', msg: 'The DC-2 ↔ DC-4 link fails. Traffic falls back to the remaining tunnels while TE recomputes.', status: warn('Recomputing'), links: { 'd2|d4': 'down' }, flows: [{ path: ['d1', 'd3', 'd4'], n: 3 }, { path: ['d1', 'd2', 'd3', 'd4'], n: 2 }] },
  ],
  end: 10500,
};
/* ── ECMP: elephants, mice and polarization ────────────────────────────── */
const ecSp = { S1: 48, S2: 116, S3: 184, S4: 252 };
const mice = Object.keys(ecSp).map((s) => ({ path: ['h1', 'L1', s, 'L2', 'r'], tone: 'up', n: 1, r: 2.2 }));
export const ecmp = {
  id: 'ecmp', tab: 'Elephants & mice', concept: 'ecmp',
  question: 'Why can ECMP leave one link overloaded while others sit idle?',
  title: 'Per-flow hashing, elephant collisions, polarization',
  caption: 'Illustration. Green dots are short "mice" flows; blue and amber are two long "elephant" flows.',
  nodes: {
    h1: { x: 40, y: 105, label: 'rack A', kind: 'host' },
    h2: { x: 40, y: 195, label: 'rack A', kind: 'host' },
    L1: { x: 140, y: 150, label: 'leaf1', kind: 'switch' },
    ...Object.fromEntries(Object.entries(ecSp).map(([id, y], i) => [id, { x: 270, y, label: `spine${i + 1}`, kind: 'switch' }])),
    L2: { x: 395, y: 150, label: 'leaf2', kind: 'switch' },
    r: { x: 482, y: 150, label: 'rack B', kind: 'host' },
  },
  links: [['h1', 'L1'], ['h2', 'L1'], ...Object.keys(ecSp).flatMap((s) => [['L1', s], [s, 'L2']]), ['L2', 'r']],
  base: { status: up('Balanced'), flows: mice },
  idle: 'East-west traffic between two racks over four equal-cost spines.',
  steps: [
    { t: 1800, who: 'hash', msg: 'leaf1 hashes each flow\u2019s 5-tuple to one uplink. Thousands of small flows spread evenly.' },
    { t: 3800, who: 'elephants', tone: 'down', msg: 'Two long, fast elephant flows hash onto the same uplink (spine2) while spine4 carries only mice.', status: down('2× on one link'), nodes: { S2: 'hot' }, links: { 'L1|S2': 'down', 'S2|L2': 'down' }, flows: [...mice, { path: ['h1', 'L1', 'S2', 'L2', 'r'], n: 3 }, { path: ['h2', 'L1', 'S2', 'L2', 'r'], n: 3, tone: 'warn' }] },
    { t: 5800, who: 'impact', msg: 'Each elephant gets half the link, and every mouse behind them in the same FIFO waits: head-of-line delay.' },
    { t: 7800, who: 'polarization', tone: 'warn', msg: 'If the next tier runs the same hash with the same seed, it repeats the same choice, so the imbalance compounds tier after tier.' },
    { t: 9800, who: 'fix', tone: 'up', msg: 'Per-switch hash seeds, flowlet switching, or a controller that moves one elephant to the idle path even out the links.', status: up('Even again'), nodes: { S2: 'idle' }, links: { 'L1|S2': 'up', 'S2|L2': 'up' }, flows: [...mice, { path: ['h1', 'L1', 'S2', 'L2', 'r'], n: 3 }, { path: ['h2', 'L1', 'S4', 'L2', 'r'], n: 3, tone: 'warn' }] },
  ], end: 13500,
};
/* ── PFC head-of-line blocking and the victim flow ─────────────────────── */
const toR = [{ path: ['s1', 'L1', 'S', 'L2', 'r'] }, { path: ['s2', 'L1', 'S', 'L2', 'r'] }];
export const hol = {
  id: 'hol', tab: 'PFC victim flow', concept: 'pfc-rdma',
  question: 'Why is PFC alone dangerous, and what does DCQCN add?',
  title: 'Pause spreading, the victim flow, ECN first',
  caption: 'Illustration. PFC pauses a whole priority on a link, not one flow.',
  nodes: {
    s1: { x: 45, y: 70, label: 'sender1', kind: 'server' },
    s2: { x: 45, y: 150, label: 'sender2', kind: 'server' },
    v: { x: 45, y: 235, label: 'victim', kind: 'server' },
    L1: { x: 165, y: 150, label: 'leaf1', kind: 'switch' },
    S: { x: 285, y: 150, label: 'spine', kind: 'switch' },
    L2: { x: 395, y: 150, label: 'leaf2', kind: 'switch' },
    r: { x: 468, y: 80, label: 'receiver', kind: 'server' },
    d: { x: 468, y: 225, label: 'other dst', kind: 'server' },
  },
  links: [['s1', 'L1'], ['s2', 'L1'], ['v', 'L1'], ['L1', 'S'], ['S', 'L2'], ['L2', 'r'], ['L2', 'd']],
  base: { status: up('Line rate'), flows: [...toR, { path: ['v', 'L1', 'S', 'L2', 'd'], tone: 'up' }] },
  idle: 'Two senders converge on one receiver. A third flow goes elsewhere but shares the spine → leaf2 link.',
  steps: [
    { t: 1800, who: 'congestion', tone: 'warn', msg: 'leaf2\u2019s port toward the receiver is oversubscribed 2:1 and its queue climbs toward the PFC XOFF threshold.', status: warn('Queue rising'), nodes: { L2: 'hot' } },
    { t: 3800, who: 'PFC only', tone: 'down', msg: 'leaf2 pauses the spine for that priority. The pause covers every flow in that priority, so the victim\u2019s packets stop too.', status: down('Victim paused'), links: { 'S|L2': 'active' }, marks: [{ near: 'L2', to: 'S', text: 'PAUSE', tone: 'down', at: 0.45 }], flows: ['s1','s2','v'].map(id => ({path:[id,'L1','S'], tone:'warn'})) },
    { t: 5800, who: 'spreading', tone: 'down', msg: 'The spine\u2019s queue fills and it pauses leaf1 in turn. Backpressure spreads upstream hop by hop: head-of-line blocking.', links: { 'S|L2': 'active', 'L1|S': 'active' }, marks: [{ near: 'L2', to: 'S', text: 'PAUSE', tone: 'down', at: 0.45 }, { near: 'S', to: 'L1', text: 'PAUSE', tone: 'down', at: 0.45 }], nodes: { L2: 'hot', S: 'hot' }, flows: ['s1','s2','v'].map(id => ({path:[id,'L1'], tone:'warn'})) },
    { t: 7800, who: 'DCQCN', tone: 'warn', msg: 'Set ECN marking below the PFC threshold. Marked packets reach the receiver, which sends CNPs, and only the two senders to r slow down.', status: warn('Rate control'), links: { 'S|L2': 'up', 'L1|S': 'up' }, marks: [{ near: 'L2', to: 'r', text: 'ECN', tone: 'warn', at: 0.45 }], nodes: { S: 'idle' }, flows: [...toR.map((f) => ({ ...f, n: 1 })), { path: ['r', 'L2', 'S', 'L1', 's1'], tone: 'control', n: 1 }, { path: ['r', 'L2', 'S', 'L1', 's2'], tone: 'control', n: 1 }, { path: ['v', 'L1', 'S', 'L2', 'd'], tone: 'up' }] },
    { t: 9800, who: 'result', tone: 'up', msg: 'Queues stay shallow, no pause frames are sent, and the victim runs at full rate. PFC stays as the emergency backstop.', status: up('No pauses'), nodes: { L2: 'ok' }, marks: [] },
    { t: 11800, who: 'TIMELY', msg: 'TIMELY estimates queueing from round-trip delay using precise NIC timestamps. The sender measures both ends of the interval on its own clock.' },
  ],
  end: 14500,
};

/* ── Multi-plane AI fabric ─────────────────────────────────────────────── */
const planes = { P1: 48, P2: 116, P3: 184, P4: 252 };
const allPlanes = (skip) => Object.keys(planes).filter((p) => p !== skip).map((p) => ({ path: ['g1', p, 'g2'], n: 2 }));
export const multiplane = {
  id: 'multiplane', tab: 'Multi-plane fabric', concept: 'ai-fabric',
  question: 'How do you connect 100,000+ GPUs with only two switch tiers?',
  title: 'Breakout into parallel planes',
  caption: 'Four of eight planes shown. Each box represents a two-tier leaf-spine fabric.',
  nodes: {
    g1: { x: 60, y: 150, label: 'GPU NIC 800G', kind: 'server' },
    ...Object.fromEntries(Object.entries(planes).map(([id, y], i) => [id, { x: 265, y, label: `plane ${i + 1}`, kind: 'switch' }])),
    g2: { x: 460, y: 150, label: 'GPU NIC 800G', kind: 'server' },
  },
  links: Object.keys(planes).flatMap((p) => [['g1', p, 'data', '100G'], [p, 'g2']]),
  labelDx: -20,
  base: { status: up('8 planes active'), flows: allPlanes() },
  idle: 'Each 800G NIC is broken out into 8 × 100G links, one into each independent plane.',
  steps: [
    { t: 1800, who: 'radix', msg: 'A 51.2 Tb/s switch chip has 64 ports at 800G, or 512 ports at 100G. Lower port speed means more ports per chip.' },
    { t: 3800, who: 'math', msg: 'With radix 512, two tiers reach 512 × 512 ÷ 2 = 131,072 endpoints per plane. No third tier, so fewer hops and fewer optics.' },
    { t: 5800, who: 'plane 3', tone: 'down', msg: 'A link in plane 3 starts throwing CRC errors. The leaf prunes it from its ECMP group in hardware.', status: warn('7 of 8 planes'), nodes: { P3: 'down' }, links: { 'g1|P3': 'down', 'P3|g2': 'down' }, flows: allPlanes('P3') },
    { t: 7800, who: 'blast radius', tone: 'up', msg: 'The flow loses one eighth of its bandwidth, not all of it. The other planes keep running.' },
    { t: 9800, who: 'scale', msg: 'With about a million optics, even a 1% annual failure rate is roughly 27 failed links a day, so the fabric must route around failures on its own.' },
    { t: 11800, who: 'addressing', msg: 'Source routing can encode the path in the IPv6 destination as micro-SIDs: plane, leaf-to-spine port, spine-to-leaf port.', status: up('Path pinned per packet'), nodes: { P3: 'ok' }, links: { 'g1|P3': 'up', 'P3|g2': 'up' }, flows: allPlanes() },
  ],
  end: 14500,
};

/* ── Optics: pluggable → near-packaged → co-packaged ───────────────────── */
export const optics = {
  id: 'optics', tab: 'Co-packaged optics', concept: 'ai-fabric',
  question: 'Why are optics moving onto the switch package?',
  title: 'Pluggable vs near-packaged vs co-packaged optics',
  caption: 'Illustration. Power figures are the rough numbers quoted in the industry guest session.',
  nodes: {
    asic: { x: 110, y: 160, label: 'switch ASIC', kind: 'switch' },
    cpo: { x: 110, y: 70, label: 'CPO engine', kind: 'svc' },
    npo: { x: 270, y: 160, label: 'NPO engine', kind: 'svc' },
    plug: { x: 420, y: 160, label: 'pluggable', kind: 'svc' },
    fiber: { x: 420, y: 265, label: 'fiber', kind: 'host' },
  },
  links: [['asic', 'plug', 'data'], ['asic', 'npo'], ['asic', 'cpo'], ['plug', 'fiber'], ['npo', 'fiber'], ['cpo', 'fiber']],
  base: { status: up('Front-panel optics'), flows: [{ path: ['asic', 'plug', 'fiber'] }], nodes: { npo: 'hidden', cpo: 'hidden' }, links: { 'asic|npo': 'hidden', 'npo|fiber': 'hidden', 'asic|cpo': 'hidden', 'cpo|fiber': 'hidden' } },
  idle: 'The ASIC\u2019s SerDes drive an electrical trace to a pluggable module with its own DSP.',
  steps: [
    { t: 1800, who: 'pluggable', msg: 'Driving the long trace and the module\u2019s DSP costs power: roughly 30 W for a 1.6T module.', badges: { plug: { text: '~30 W', tone: 'down' } } },
    { t: 3800, who: 'NPO', tone: 'warn', msg: 'Near-packaged optics: the optical engine moves onto the board next to the ASIC. The trace shortens and power drops.', status: warn('Near-packaged'), nodes: { plug: 'ghost', npo: 'changed' }, links: { 'asic|plug': 'off', 'plug|fiber': 'off', 'asic|npo': 'up', 'npo|fiber': 'up' }, badges: { plug: null, npo: 'less SerDes' }, flows: [{ path: ['asic', 'npo', 'fiber'] }] },
    { t: 5800, who: 'CPO', tone: 'up', msg: 'Co-packaged optics: the engine sits on the ASIC package itself. No DSP and minimal SerDes, around 7 W for the same bandwidth.', status: up('Co-packaged'), nodes: { plug: 'hidden', npo: 'hidden', cpo: 'ok' }, links: { 'asic|plug': 'hidden', 'plug|fiber': 'hidden', 'asic|npo': 'hidden', 'npo|fiber': 'hidden', 'asic|cpo': 'up', 'cpo|fiber': 'up' }, badges: { npo: null, cpo: { text: '~7 W', tone: 'up' } }, flows: [{ path: ['asic', 'cpo', 'fiber'], tone: 'up' }] },
    { t: 7800, who: 'trade-off', msg: 'The catch: a failed optical engine is no longer a hot-swappable module, so serviceability and reliability become the open questions.' },
    { t: 9800, who: 'chips', msg: 'Switch design splits by role: deep-buffer chips (e.g. Broadcom DNX) face the WAN, shallow-buffer chips (Tomahawk) carry east-west fabric traffic.' },
  ],
  end: 12500,
};
