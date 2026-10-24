// Replay scenes for the project visuals. Each scene is a small topology plus
// a timed script. Steps are cumulative: a step can change the status pill,
// link or node states, and the packet flows, and may add a log line.
// Coordinates live in a 520 × 300 viewBox.
//
// Every scene replays a workflow that exists in the project; captions say
// when the numbers come from a recorded run and when it is an illustration.

const tiered = {
  r5: { x: 260, y: 28, label: 'r5 · isp', kind: 'router' },
  r3: { x: 180, y: 84, label: 'r3', kind: 'router' },
  r4: { x: 340, y: 84, label: 'r4', kind: 'router' },
  s3: { x: 180, y: 140, label: 's3', kind: 'switch' },
  s4: { x: 340, y: 140, label: 's4', kind: 'switch' },
  r1: { x: 180, y: 196, label: 'r1', kind: 'router' },
  r2: { x: 340, y: 196, label: 'r2', kind: 'router' },
  s1: { x: 180, y: 252, label: 's1', kind: 'switch' },
  s2: { x: 340, y: 252, label: 's2', kind: 'switch' },
  h1: { x: 70, y: 252, label: 'h1', kind: 'host' },
  h4: { x: 450, y: 252, label: 'h4', kind: 'host' },
};
const tieredLinks = [
  ['r5', 'r3'], ['r5', 'r4'], ['r3', 'r4'], ['r3', 's3'], ['r4', 's4'], ['s3', 's4'],
  ['s3', 'r1'], ['s4', 'r2'], ['r1', 's1'], ['r2', 's2'], ['s1', 's2'], ['s1', 'h1'], ['s2', 'h4'],
];
const tieredFlows = [
  { path: ['h1', 's1', 'r1', 's3', 'r3', 'r5'], tone: 'traffic' },
  { path: ['h4', 's2', 'r2', 's4', 'r4', 'r5'], tone: 'traffic' },
];

export const automationScenes = [
  {
    id: 'change',
    tab: 'Config change',
    title: 'rcn-enterprise',
    caption:
      'Replay of a recorded run (Sep 2026): S3’s OSPF cost changed in the source of truth, validated 129/129 across three vendor cases, deployed by Jenkins and read back from the device.',
    nodes: { ...tiered, jenkins: { x: 62, y: 140, label: 'jenkins', kind: 'svc' } },
    links: [...tieredLinks, ['jenkins', 's3', 'mgmt']],
    base: { status: { label: 'Golden state', tone: 'up' }, flows: tieredFlows },
    idle: '8 managed devices · running config matches golden',
    steps: [
      { t: 1600, who: 'git', msg: 'change/ospf-cost-s3-core · s3 Ethernet2 ospf cost 50', status: { label: 'Change proposed', tone: 'warn' }, nodes: { s3: 'changed' } },
      { t: 2800, who: 'render', msg: '8 configs rendered from YAML + Jinja2 → 1 of 8 changed', nodes: { jenkins: 'hot' } },
      { t: 4000, who: 'validate', msg: 'isolated containerlab matrix: eos · frr-core · frr-access' },
      { t: 5200, who: 'validate', tone: 'up', msg: '129/129 checks passed (43 per vendor case)' },
      { t: 6400, who: 'promote', msg: 'artifacts + sha256 manifest → cfg/promoted' },
      { t: 7600, who: 'deploy', msg: 'netmiko push to s3 over management ssh', status: { label: 'Deploying', tone: 'warn' }, links: { 'jenkins|s3': 'active' }, flows: [...tieredFlows, { path: ['jenkins', 's3'], tone: 'control', n: 3 }] },
      { t: 8800, who: 'smoke', tone: 'up', msg: 'ping matrix · 0% loss', links: { 's3|s4': 'changed' }, flows: tieredFlows },
      { t: 10000, who: 'readback', tone: 'up', msg: 's3 Ethernet2 → Cost: 50 ✓', status: { label: 'Deployed', tone: 'up' }, links: { 'jenkins|s3': 'mgmt' }, nodes: { jenkins: 'ok', s3: 'ok' } },
    ],
    end: 14000,
  },
  {
    id: 'flap',
    tab: 'Link failure',
    title: 'rcn-enterprise',
    caption:
      'The verified lab 3 path: a controlled link flap appeared as linkDown and linkUp in the trap log, MongoDB and the Grafana panel, with email on each transition.',
    nodes: {
      ...tiered,
      mongodb: { x: 456, y: 112, label: 'mongodb', kind: 'svc' },
      grafana: { x: 456, y: 168, label: 'grafana', kind: 'svc' },
    },
    links: [...tieredLinks, ['mongodb', 'grafana', 'mgmt']],
    base: { status: { label: 'Healthy', tone: 'up' }, flows: tieredFlows },
    idle: 'snmp + gnmi every 10s · prometheus scrape every 15s',
    steps: [
      { t: 1600, who: 'trap', tone: 'down', msg: 'snmp linkDown · r1 Ethernet2', status: { label: 'Link down', tone: 'down' }, links: { 'r1|s1': 'down' }, nodes: { r1: 'down' }, flows: [{ path: ['h1', 's1', 's2', 'r2', 's4', 'r4', 'r5'], tone: 'traffic' }, tieredFlows[1]] },
      { t: 2800, who: 'nmas', msg: 'snmptrapd :162 → traps.log' },
      { t: 4000, who: 'sync', msg: 'minute event sync → mongodb data lake', nodes: { mongodb: 'hot' }, links: { 'mongodb|grafana': 'active' } },
      { t: 5200, who: 'grafana', tone: 'agent', msg: 'events panel: r1 Ethernet2 down', nodes: { grafana: 'hot' } },
      { t: 6400, who: 'routing', tone: 'up', msg: 'h1 traffic reroutes over the s1 ↔ s2 trunk' },
      { t: 7800, who: 'trap', tone: 'up', msg: 'snmp linkUp · r1 Ethernet2', status: { label: 'Recovered', tone: 'up' }, links: { 'r1|s1': 'up' }, nodes: { r1: 'ok' }, flows: tieredFlows },
      { t: 9000, who: 'notify', tone: 'up', msg: 'alert emails sent for both transitions', nodes: { mongodb: 'ok', grafana: 'ok' }, links: { 'mongodb|grafana': 'mgmt' } },
    ],
    end: 13000,
  },
];

const sdn = {
  ryu: { x: 260, y: 36, label: 'ryu controller', kind: 'ctrl' },
  ai: { x: 440, y: 36, label: 'llm classifier', kind: 'svc' },
  op: { x: 80, y: 36, label: 'operator', kind: 'svc' },
  s1: { x: 180, y: 148, label: 's1', kind: 'switch' },
  s2: { x: 340, y: 148, label: 's2', kind: 'switch' },
  h1: { x: 110, y: 256, label: 'h1', kind: 'host' },
  h2: { x: 220, y: 256, label: 'h2', kind: 'host' },
  h3: { x: 300, y: 256, label: 'h3', kind: 'host' },
  h4: { x: 410, y: 256, label: 'h4', kind: 'host' },
};
const sdnLinks = [
  ['s1', 's2'], ['s1', 'h1'], ['s1', 'h2'], ['s2', 'h3'], ['s2', 'h4'],
  ['ryu', 's1', 'ctrl'], ['ryu', 's2', 'ctrl'], ['ryu', 'ai', 'ctrl'], ['ryu', 'op', 'ctrl'],
];
const normal = { path: ['h1', 's1', 's2', 'h3'], tone: 'traffic' };

export const aiSdnScenes = [
  {
    id: 'closed-loop',
    tab: 'Threat response',
    title: 'sdn-closed-loop',
    caption:
      'Lab 8: Ryu and Mininet with an LLM classifier and a response engine in human-approval mode. Switches lacked meter support, so rate limiting uses an OVS HTB queue.',
    nodes: sdn,
    links: sdnLinks,
    base: { status: { label: 'Monitoring', tone: 'up' }, flows: [normal] },
    idle: 'openflow 1.3 · flow + port stats polled via ryu REST',
    steps: [
      { t: 1600, who: 'h2', tone: 'down', msg: 'port scan → h4 · many ports, few packets each', status: { label: 'Threat', tone: 'down' }, nodes: { h2: 'down' }, flows: [normal, { path: ['h2', 's1', 's2', 'h4'], tone: 'attack', n: 5, speed: 1.6 }] },
      { t: 2800, who: 'collector', msg: 'collect_threat_data() → flows + port stats from ryu', nodes: { ryu: 'hot' } },
      { t: 4000, who: 'classifier', tone: 'agent', msg: 'classify_threat() → port_scan · recommend rate_limit', nodes: { ai: 'hot' } },
      { t: 5200, who: 'loop', tone: 'warn', msg: 'mode HITL · awaiting operator approval', status: { label: 'Awaiting approval', tone: 'warn' }, nodes: { op: 'hot' } },
      { t: 6600, who: 'operator', tone: 'up', msg: 'approved' },
      { t: 7600, who: 'response', tone: 'up', msg: 'respond_to_threat() → SET_QUEUE flow · 12 kbit/s htb queue', status: { label: 'Contained', tone: 'up' }, nodes: { h2: 'changed', ai: 'ok', op: 'ok', ryu: 'ok' }, flows: [normal, { path: ['h2', 's1', 's2', 'h4'], tone: 'warn', n: 1, speed: 0.35 }] },
      { t: 8800, who: 'verify', tone: 'up', msg: 'scan throttled · h1 ↔ h3 traffic unaffected' },
    ],
    end: 13000,
  },
  {
    id: 'nl-policy',
    tab: 'Natural-language policy',
    title: 'sdn-nl-controller',
    caption:
      'Lab 7: four typed MCP tools (block, allow, rate-limit, prioritize) turn plain-English requests into schema-validated policy drafts. Nothing is applied without confirmation.',
    nodes: { ...sdn, op: { ...sdn.op, label: 'you' }, ai: { ...sdn.ai, label: 'mcp server' } },
    links: sdnLinks,
    base: { status: { label: 'Listening', tone: 'up' }, flows: [normal] },
    idle: 'mcp over stdio · 4 tools discovered with schemas',
    steps: [
      { t: 1400, who: 'you', msg: '“block ssh from h1 to h3”', nodes: { op: 'hot' } },
      { t: 2600, who: 'mcp', tone: 'agent', msg: 'prepare_block_policy(h1 → h3, tcp, dst_port 22, one_way)', nodes: { ai: 'hot' }, flows: [normal, { path: ['op', 'ryu', 'ai'], tone: 'control', n: 2 }] },
      { t: 3800, who: 'mcp', msg: 'checked against host inventory + policy schema', nodes: { h1: 'changed', h3: 'changed' } },
      { t: 5000, who: 'mcp', tone: 'up', msg: 'draft ready · needs confirmation · applied: false', status: { label: 'Draft ready', tone: 'warn' }, flows: [normal] },
      { t: 6400, who: 'you', msg: '“rate-limit h2 to 5 mbps”', nodes: { h1: 'idle', h3: 'idle', h2: 'changed' } },
      { t: 7600, who: 'mcp', tone: 'agent', msg: 'prepare_rate_limit_policy(h2, rate_mbps 5, both)' },
      { t: 8800, who: 'you', msg: '“block h9”', nodes: { h2: 'idle' } },
      { t: 9800, who: 'mcp', tone: 'down', msg: 'rejected: unknown host h9 · server stays up', status: { label: 'Validated', tone: 'up' }, nodes: { op: 'ok', ai: 'ok' } },
    ],
    end: 14000,
  },
];

const reactiveNodes = {
  ctrl: { x: 260, y: 40, label: 'controller', kind: 'ctrl' },
  s1: { x: 260, y: 150, label: 's1 · ovs', kind: 'switch' },
  h1: { x: 140, y: 256, label: 'h1', kind: 'host' },
  h2: { x: 380, y: 256, label: 'h2', kind: 'host' },
};

// lab 4 objective 2: the attacker is a fake switch on its own OpenFlow
// connection, not host traffic; mitigation is an iptables drop on the
// controller VM for that one connection.
const floodNodes = {
  fl: { x: 330, y: 40, label: 'floodlight', kind: 'ctrl' },
  mon: { x: 470, y: 40, label: 'monitor.py', kind: 'svc' },
  atk: { x: 90, y: 40, label: 'attack.py', kind: 'host' },
  s1: { x: 230, y: 150, label: 's1', kind: 'switch' },
  s2: { x: 430, y: 150, label: 's2', kind: 'switch' },
  h1: { x: 170, y: 256, label: 'h1', kind: 'host' },
  h2: { x: 490, y: 256, label: 'h2', kind: 'host' },
};

// lab 4 objective 4: forwarding module disabled; the Flask app writes
// static entries through Floodlight's REST API.
const webNodes = {
  app: { x: 100, y: 40, label: 'flask app', kind: 'svc' },
  fl: { x: 300, y: 40, label: 'floodlight', kind: 'ctrl' },
  s1: { x: 200, y: 150, label: 's1', kind: 'switch' },
  s2: { x: 400, y: 150, label: 's2', kind: 'switch' },
  h1: { x: 130, y: 256, label: 'h1', kind: 'host' },
  h3: { x: 250, y: 256, label: 'h3', kind: 'host' },
  h2: { x: 350, y: 256, label: 'h2', kind: 'host' },
  h4: { x: 470, y: 256, label: 'h4', kind: 'host' },
};
const webLinks = [
  ['s1', 's2'], ['s1', 'h1'], ['s1', 'h3'], ['s2', 'h2'], ['s2', 'h4'],
  ['fl', 's1', 'ctrl'], ['fl', 's2', 'ctrl'], ['app', 'fl', 'ctrl'],
];
const pushPolicy = [
  { path: ['app', 'fl'], tone: 'control', n: 2 },
  { path: ['fl', 's1'], tone: 'control', n: 2 },
  { path: ['fl', 's2'], tone: 'control', n: 2 },
];

export const openflowScenes = [
  {
    id: 'reactive',
    tab: 'Reactive flow',
    title: 'openflow-1.3',
    caption:
      'How a reactive OpenFlow switch learns a path: table miss, PACKET_IN, PACKET_OUT and FLOW_MOD, then forwarding without the controller. Decoded from Wireshark captures in lab 2.',
    nodes: reactiveNodes,
    links: [['s1', 'h1'], ['s1', 'h2'], ['ctrl', 's1', 'ctrl']],
    base: { status: { label: 'Connected', tone: 'up' }, flows: [] },
    idle: 'HELLO · FEATURES_REPLY · switch joined on OF 1.3',
    steps: [
      { t: 1200, who: 'h1', msg: 'ping h2 · first packet hits s1', flows: [{ path: ['h1', 's1'], tone: 'traffic', n: 1 }] },
      { t: 2200, who: 's1', tone: 'warn', msg: 'table miss → PACKET_IN', status: { label: 'Table miss', tone: 'warn' }, nodes: { s1: 'changed' }, flows: [{ path: ['s1', 'ctrl'], tone: 'control', n: 2 }] },
      { t: 3400, who: 'controller', tone: 'agent', msg: 'learn h1 on port 1 · h2 unknown → PACKET_OUT flood', nodes: { ctrl: 'hot' }, flows: [{ path: ['ctrl', 's1', 'h2'], tone: 'control', n: 2 }] },
      { t: 4800, who: 's1', tone: 'warn', msg: 'h2 reply misses too → PACKET_IN', flows: [{ path: ['h2', 's1', 'ctrl'], tone: 'control', n: 2 }] },
      { t: 6000, who: 'controller', tone: 'agent', msg: 'h1 known → FLOW_MOD dst=h1 out:1 + PACKET_OUT', flows: [{ path: ['ctrl', 's1', 'h1'], tone: 'control', n: 2 }] },
      { t: 7400, who: 's1', tone: 'up', msg: 'flows installed · packets switched without the controller', status: { label: 'Fast path', tone: 'up' }, nodes: { s1: 'ok', ctrl: 'idle' }, flows: [{ path: ['h1', 's1', 'h2'], tone: 'traffic', n: 3 }, { path: ['h2', 's1', 'h1'], tone: 'traffic', n: 3 }] },
    ],
    end: 12000,
  },
  {
    id: 'packet-in-flood',
    tab: 'PACKET_IN flood',
    title: 'sdn-security',
    caption:
      'Replay of the recorded lab 4 run (Sep 2026): a fake switch floods the controller with PACKET_INs, the monitor alerts at 101 in five seconds, and an iptables rule drops only that connection. Host pings stayed at 0% loss.',
    nodes: floodNodes,
    links: [
      ['s1', 's2'], ['s1', 'h1'], ['s2', 'h2'],
      ['fl', 's1', 'ctrl'], ['fl', 's2', 'ctrl'], ['fl', 'mon', 'mgmt'], ['atk', 'fl', 'mgmt'],
    ],
    base: {
      status: { label: 'Baseline', tone: 'up' },
      flows: [{ path: ['h1', 's1', 's2', 'h2'], tone: 'traffic' }, { path: ['s1', 'fl'], tone: 'control', n: 1 }],
    },
    idle: 'monitor.py on the controller VM · PACKET_IN per connection, 5s window',
    steps: [
      { t: 1400, who: 'attack.py', tone: 'down', msg: 'opens its own OpenFlow 1.3 session · poses as a switch', nodes: { atk: 'down' }, links: { 'atk|fl': 'down' } },
      { t: 2600, who: 'attack.py', tone: 'down', msg: 'PACKET_IN burst from source port 4102', status: { label: 'Flood', tone: 'down' }, flows: [{ path: ['h1', 's1', 's2', 'h2'], tone: 'traffic' }, { path: ['s1', 'fl'], tone: 'control', n: 1 }, { path: ['atk', 'fl'], tone: 'attack', n: 7, speed: 1.8 }] },
      { t: 3900, who: 'monitor', tone: 'down', msg: 'ALERT: 101 PacketIn from one connection within 5.0s (limit 100)', nodes: { mon: 'hot' }, links: { 'fl|mon': 'active' } },
      { t: 5200, who: 'monitor', tone: 'agent', msg: 'auto-block → iptables INPUT DROP for that source port only', nodes: { fl: 'hot' } },
      { t: 6400, who: 'iptables', tone: 'up', msg: 'attack connection dropped · monitor total holds at 101', status: { label: 'Blocked', tone: 'up' }, nodes: { atk: 'changed', fl: 'ok', mon: 'ok' }, links: { 'atk|fl': 'off', 'fl|mon': 'mgmt' }, flows: [{ path: ['h1', 's1', 's2', 'h2'], tone: 'traffic' }, { path: ['s1', 'fl'], tone: 'control', n: 1 }] },
      { t: 7600, who: 'pingall', tone: 'up', msg: '0% dropped (12/12) · real switch connections untouched' },
    ],
    end: 12000,
  },
  {
    id: 'webapp',
    tab: 'Flask routing & firewall',
    title: 'sdn-webapp',
    caption:
      'Lab 4 with Floodlight’s forwarding module turned off: a Flask app pushes static routing and a default-deny firewall through Floodlight’s REST API. Counts are from the recorded run.',
    nodes: webNodes,
    links: webLinks,
    base: { status: { label: 'No forwarding', tone: 'warn' }, flows: [{ path: ['h1', 's1'], tone: 'warn', n: 1 }] },
    idle: 'forwarding module disabled · switches have no paths',
    steps: [
      { t: 1400, who: 'you', msg: 'routing page → Install full policy', nodes: { app: 'hot' }, flows: [{ path: ['app', 'fl'], tone: 'control', n: 3 }] },
      { t: 2600, who: 'floodlight', tone: 'agent', msg: 'static flow REST → 22 entries · ARP flood + IPv4 forwarding', nodes: { fl: 'hot' }, flows: pushPolicy },
      { t: 3800, who: 'ovs', msg: '11 priority-100 entries on each switch', nodes: { s1: 'changed', s2: 'changed' } },
      { t: 5000, who: 'pingall', tone: 'up', msg: 'all 12 host pairs reachable (24/24 packets)', status: { label: 'Routed', tone: 'up' }, nodes: { app: 'idle', fl: 'idle', s1: 'ok', s2: 'ok' }, flows: [{ path: ['h1', 's1', 's2', 'h2'], tone: 'traffic' }, { path: ['h3', 's1', 's2', 'h4'], tone: 'traffic' }] },
      { t: 6600, who: 'you', msg: 'firewall page → default deny on s1 + s2', status: { label: 'Default deny', tone: 'down' }, nodes: { app: 'hot', s1: 'down', s2: 'down' }, flows: [...pushPolicy, { path: ['h1', 's1'], tone: 'attack', n: 1 }] },
      { t: 8000, who: 'you', msg: 'permit 10.0.0.1 → 10.0.0.2 · icmp', flows: [{ path: ['app', 'fl', 's1'], tone: 'control', n: 3 }, { path: ['h1', 's1'], tone: 'attack', n: 1 }] },
      { t: 9200, who: 'firewall', tone: 'up', msg: 'h1 → h2 ping succeeds · everything else still dropped', status: { label: 'Permit rule live', tone: 'up' }, nodes: { app: 'ok', s1: 'ok', s2: 'ok' }, flows: [{ path: ['h1', 's1', 's2', 'h2'], tone: 'traffic' }, { path: ['h3', 's1'], tone: 'attack', n: 1 }] },
    ],
    end: 13500,
  },
];

export const mplsScenes = [
  {
    id: 'te',
    tab: 'TE failover',
    title: 'isp-core',
    caption: 'Illustration of the MPLS traffic-engineering failover built in the ISP labs: RSVP-TE moves the tunnel to its secondary path.',
    nodes: {
      ce1: { x: 40, y: 150, label: 'ce1', kind: 'host' },
      pe1: { x: 130, y: 150, label: 'pe1', kind: 'router' },
      p1: { x: 260, y: 66, label: 'p1', kind: 'router' },
      p2: { x: 260, y: 234, label: 'p2', kind: 'router' },
      pe2: { x: 390, y: 150, label: 'pe2', kind: 'router' },
      ce2: { x: 480, y: 150, label: 'ce2', kind: 'host' },
    },
    links: [['ce1', 'pe1'], ['pe1', 'p1'], ['pe1', 'p2'], ['p1', 'p2'], ['p1', 'pe2'], ['p2', 'pe2'], ['pe2', 'ce2']],
    base: {
      status: { label: 'LSP up', tone: 'up' },
      flows: [{ path: ['ce1', 'pe1', 'p1', 'pe2', 'ce2'], tone: 'traffic', n: 3 }],
    },
    idle: 'tunnel 1 · explicit path via p1 · bandwidth reserved',
    steps: [
      { t: 1800, who: 'p1', tone: 'down', msg: 'link p1 ↔ pe2 down', status: { label: 'Path failed', tone: 'down' }, links: { 'p1|pe2': 'down' }, flows: [{ path: ['ce1', 'pe1', 'p1'], tone: 'traffic', n: 2 }] },
      { t: 3000, who: 'rsvp', tone: 'down', msg: 'PathErr → head-end pe1' },
      { t: 4200, who: 'pe1', tone: 'agent', msg: 'CSPF recompute · secondary path via p2', nodes: { pe1: 'hot' } },
      { t: 5400, who: 'rsvp', msg: 'Path / Resv along p2 · bandwidth reserved', links: { 'pe1|p2': 'changed', 'p2|pe2': 'changed' } },
      { t: 6600, who: 'pe1', tone: 'up', msg: 'tunnel up on secondary · traffic restored', status: { label: 'Rerouted', tone: 'up' }, nodes: { pe1: 'ok' }, flows: [{ path: ['ce1', 'pe1', 'p2', 'pe2', 'ce2'], tone: 'traffic', n: 3 }] },
    ],
    end: 11000,
  },
];

export const proxyScenes = [
  {
    id: 'cache',
    tab: 'Caching proxy',
    title: 'http-proxy.c',
    caption: 'The from-scratch HTTP proxy in C: a thread per client, MD5-keyed cache with expiry, and a URL blocklist. Illustrated sequence.',
    nodes: {
      c1: { x: 70, y: 80, label: 'client 1', kind: 'host' },
      c2: { x: 70, y: 220, label: 'client 2', kind: 'host' },
      proxy: { x: 260, y: 150, label: 'proxy', kind: 'ctrl' },
      cache: { x: 260, y: 258, label: 'md5 cache', kind: 'svc' },
      origin: { x: 450, y: 150, label: 'origin', kind: 'svc' },
    },
    links: [['c1', 'proxy'], ['c2', 'proxy'], ['proxy', 'cache'], ['proxy', 'origin']],
    base: { status: { label: 'Listening', tone: 'up' }, flows: [] },
    idle: 'proxy listening · new thread per connection',
    steps: [
      { t: 1200, who: 'client 1', msg: 'GET /index.html', flows: [{ path: ['c1', 'proxy'], tone: 'traffic', n: 2 }] },
      { t: 2400, who: 'proxy', tone: 'warn', msg: 'key = md5(url) · cache MISS', status: { label: 'Miss', tone: 'warn' }, nodes: { proxy: 'changed' } },
      { t: 3600, who: 'proxy', msg: 'forward to origin', flows: [{ path: ['proxy', 'origin'], tone: 'traffic', n: 2 }, { path: ['origin', 'proxy'], tone: 'traffic', n: 2 }] },
      { t: 4800, who: 'cache', tone: 'up', msg: 'stored with expiry · response to client 1', nodes: { cache: 'ok' }, flows: [{ path: ['proxy', 'cache'], tone: 'up', n: 2 }, { path: ['proxy', 'c1'], tone: 'traffic', n: 2 }] },
      { t: 6200, who: 'client 2', msg: 'GET /index.html', nodes: { proxy: 'idle' }, flows: [{ path: ['c2', 'proxy'], tone: 'traffic', n: 2 }] },
      { t: 7400, who: 'proxy', tone: 'up', msg: 'cache HIT · origin not contacted', status: { label: 'Hit', tone: 'up' }, flows: [{ path: ['cache', 'proxy', 'c2'], tone: 'up', n: 3 }] },
      { t: 8800, who: 'client 1', msg: 'GET blocked.example', flows: [{ path: ['c1', 'proxy'], tone: 'attack', n: 2 }] },
      { t: 9800, who: 'proxy', tone: 'down', msg: '403 Forbidden · host on blocklist', status: { label: 'Blocked', tone: 'down' }, flows: [] },
    ],
    end: 13500,
  },
];
