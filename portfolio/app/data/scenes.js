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
    question: 'How do I verify a routing change on the device itself?',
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
    question: 'What does a brief link failure look like in telemetry?',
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
  {
    id: 'ai-troubleshooting',
    question: 'Can an agent restore reachability without breaking another path?',
    tab: 'AI troubleshooting',
    title: 'internet reachability incident',
    caption: 'A condensed replay of a recorded incident. One forwarding change was kept after reachability recovered and the health checks found no new failures.',
    nodes: {
      host: { x: 50, y: 110, label: 'host h1', kind: 'host' },
      r3: { x: 262, y: 110, label: 'r3', kind: 'router' },
      isp: { x: 465, y: 110, label: 'ISP', kind: 'router' },
      rules: { x: 81, y: 235, label: 'diagnosis rules', kind: 'svc' },
      ai: { x: 262, y: 235, label: 'support agent', kind: 'ctrl' },
      memory: { x: 441, y: 235, label: 'incident history', kind: 'svc' },
    },
    links: [
      ['host', 'r3'], ['r3', 'isp'], ['rules', 'ai', 'ctrl'],
      ['ai', 'r3', 'mgmt'], ['memory', 'ai', 'ctrl'],
    ],
    base: {
      status: { label: 'Reachable', tone: 'up' },
      flows: [{ path: ['host', 'r3', 'isp'], tone: 'traffic' }],
    },
    idle: 'Enterprise lab · h1 reaches upstream through r3',
    steps: [
      { t: 1000, who: 'sweep', tone: 'down', msg: 'h1 loses internet reachability', status: { label: 'Unreachable', tone: 'down' }, nodes: { r3: 'down' }, flows: [{ path: ['host', 'r3'], tone: 'warn' }] },
      { t: 2400, who: 'rules', msg: 'Diagnosis finds forwarding disabled on r3', nodes: { rules: 'changed' } },
      { t: 3700, who: 'AI check', tone: 'agent', msg: 'Read-only checks confirm the symptom persists', status: { label: 'Investigating', tone: 'warn' }, nodes: { ai: 'hot' }, flows: [{ path: ['rules', 'ai', 'r3'], tone: 'control' }] },
      { t: 5000, who: 'agent', tone: 'agent', msg: 'Review known-good state and incident history', nodes: { memory: 'hot' }, flows: [{ path: ['memory', 'ai'], tone: 'control' }] },
      { t: 6400, who: 'change lock', tone: 'agent', msg: 'Restore forwarding in one transaction', status: { label: 'Verifying', tone: 'warn' }, nodes: { r3: 'changed' }, flows: [{ path: ['ai', 'r3'], tone: 'control' }] },
      { t: 7900, who: 'health check', tone: 'up', msg: 'h1 reaches the internet · no new failures', nodes: { host: 'ok', r3: 'ok', isp: 'ok' }, flows: [{ path: ['host', 'r3', 'isp'], tone: 'traffic' }] },
      { t: 9400, who: 'audit', tone: 'up', msg: 'Change kept · one repair recorded', status: { label: 'Repair verified', tone: 'up' }, nodes: { ai: 'ok', memory: 'idle' } },
    ],
    end: 12600,
  },
];

const leaf4ViaSpine1 = { path: ['leaf1', 'spine1', 'leaf4', 'host'], tone: 'traffic' };
const leaf4ViaSpine2 = { path: ['leaf1', 'spine2', 'leaf4', 'host'], tone: 'traffic' };

export const networkRlScenes = [
  {
    id: 'leaf-isolation',
    question: 'Can the agent restore both uplinks to an isolated leaf?',
    tab: 'Leaf isolation',
    title: 's10 · FRR leaf-spine fabric',
    caption: 'A condensed replay of Muse Spark 1.3 on scenario s10. The fabric is simplified, and the final adjacency count is from the independent grader.',
    nodes: {
      agent: { x: 87, y: 34, label: 'Muse Spark', kind: 'ctrl' },
      grader: { x: 432, y: 34, label: 'grader', kind: 'svc' },
      spine1: { x: 173, y: 100, label: 'spine 1', kind: 'router' },
      spine2: { x: 348, y: 100, label: 'spine 2', kind: 'router' },
      leaf1: { x: 64, y: 211, label: 'leaf 1', kind: 'router' },
      leaf2: { x: 193, y: 211, label: 'leaf 2', kind: 'router' },
      leaf3: { x: 326, y: 211, label: 'leaf 3', kind: 'router' },
      leaf4: { x: 454, y: 211, label: 'leaf 4', kind: 'router' },
      host: { x: 454, y: 267, label: 'server', kind: 'host' },
    },
    links: [
      ['spine1', 'leaf1'], ['spine1', 'leaf2'], ['spine1', 'leaf3'], ['spine1', 'leaf4'],
      ['spine2', 'leaf1'], ['spine2', 'leaf2'], ['spine2', 'leaf3'], ['spine2', 'leaf4'],
      ['leaf4', 'host'], ['agent', 'spine1', 'mgmt'], ['agent', 'grader', 'ctrl'],
    ],
    base: {
      status: { label: 'Redundant paths', tone: 'up' },
      flows: [leaf4ViaSpine1, leaf4ViaSpine2],
    },
    idle: 'Baseline · leaf 4 is reachable through both spines',
    steps: [
      { t: 1100, who: 'testbed', tone: 'down', msg: 'Two faults isolate leaf 4 · OSPF 20/24', status: { label: 'Leaf isolated', tone: 'down' }, links: { 'spine1|leaf4': 'down', 'spine2|leaf4': 'down' }, nodes: { leaf4: 'down' }, flows: [] },
      { t: 2600, who: 'agent', tone: 'agent', msg: 'Inspect interface state, neighbors and routes over MCP', nodes: { agent: 'hot' }, flows: [{ path: ['agent', 'spine1'], tone: 'control' }] },
      { t: 4200, who: 'diagnosis', msg: 'One uplink is down · the other cannot form OSPF' },
      { t: 5700, who: 'repair 1', tone: 'warn', msg: 'Restore OSPF through spine 2 · one path returns', status: { label: 'One path up', tone: 'warn' }, nodes: { leaf4: 'changed' }, links: { 'spine2|leaf4': 'changed' }, flows: [leaf4ViaSpine2] },
      { t: 7400, who: 'repair 2', tone: 'agent', msg: 'Bring up the spine 1 uplink · second path returns', links: { 'spine1|leaf4': 'changed' }, flows: [leaf4ViaSpine1, leaf4ViaSpine2] },
      { t: 9000, who: 'agent', tone: 'agent', msg: 'Submit diagnosis and repair report', status: { label: 'Grading', tone: 'warn' }, nodes: { grader: 'hot' }, flows: [leaf4ViaSpine1, leaf4ViaSpine2, { path: ['agent', 'grader'], tone: 'control', n: 1 }] },
      { t: 10400, who: 'grader', tone: 'up', msg: '24/24 OSPF adjacencies · ECMP restored · exact repair', status: { label: 'Exact repair', tone: 'up' }, nodes: { grader: 'ok', leaf4: 'ok', host: 'ok' }, flows: [leaf4ViaSpine1, leaf4ViaSpine2] },
    ],
    end: 14000,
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
    question: 'Can I slow a scan while keeping normal traffic moving?',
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
    question: 'What happens when a policy names a host that doesn’t exist?',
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
    question: 'Why does only the first packet need the controller?',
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
    question: 'Can the controller keep real switches connected under load?',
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
    question: 'How do I allow one path while keeping the rest blocked?',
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


export const proxyScenes = [
  {
    id: 'cache',
    question: 'When can a proxy answer without contacting the origin?',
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

export const dcnScenes = [
  {
    id: 'lag',
    question: 'Why does one flow use only one of four links?',
    tab: 'Port-channel hashing',
    title: 'asw6-asw8-po',
    caption: 'Replay of the CSCI 5260 port-channel lab on Arista switches. Each member was shaped to 50 Mb/s; the throughput figures are from our iperf3 runs, and the hosts are simplified.',
    nodes: {
      vm1: { x: 46, y: 150, label: 'esxi-1 VM', kind: 'host' },
      asw6: { x: 145, y: 150, label: 'asw6', kind: 'router' },
      m1: { x: 262, y: 60, label: 'member 1', kind: 'svc' },
      m2: { x: 262, y: 120, label: 'member 2', kind: 'svc' },
      m3: { x: 262, y: 180, label: 'member 3', kind: 'svc' },
      m4: { x: 262, y: 240, label: 'member 4', kind: 'svc' },
      asw8: { x: 380, y: 150, label: 'asw8', kind: 'router' },
      h2: { x: 474, y: 70, label: 'vm .2', kind: 'host' },
      h3: { x: 474, y: 150, label: 'vm .3', kind: 'host' },
      h5: { x: 474, y: 230, label: 'vm .5', kind: 'host' },
    },
    links: [['vm1', 'asw6'], ['asw6', 'm1'], ['asw6', 'm2'], ['asw6', 'm3'], ['asw6', 'm4'], ['m1', 'asw8'], ['m2', 'asw8'], ['m3', 'asw8'], ['m4', 'asw8'], ['asw8', 'h2'], ['asw8', 'h3'], ['asw8', 'h5']],
    base: { status: { label: 'Po1 up · LACP', tone: 'up' }, flows: [] },
    idle: 'port-channel asw6 ↔ asw8 · four members, each shaped to 50 Mb/s',
    steps: [
      { t: 1000, who: 'iperf3', msg: '500 Mb/s of UDP toward one server', flows: [{ path: ['vm1', 'asw6', 'm1', 'asw8', 'h2'], tone: 'traffic', n: 4, speed: 1.6 }], links: { 'asw6|m1': 'active', 'm1|asw8': 'active' } },
      { t: 2400, who: 'asw6', tone: 'down', msg: 'one flow hashes to one member · heavy loss', nodes: { m1: 'down' }, status: { label: 'Dropping', tone: 'down' } },
      { t: 3800, who: 'asw6', tone: 'agent', msg: 'load-balance on source and destination IP', nodes: { asw6: 'changed', m1: 'idle' }, links: { 'asw6|m1': 'up', 'm1|asw8': 'up' }, flows: [] },
      { t: 5000, who: 'iperf3', msg: 'three 50 Mb/s flows to .2, .3 and .5', links: { 'asw6|m1': 'changed', 'm1|asw8': 'changed', 'asw6|m2': 'changed', 'm2|asw8': 'changed', 'asw6|m3': 'changed', 'm3|asw8': 'changed' }, flows: [{ path: ['vm1', 'asw6', 'm1', 'asw8', 'h2'], tone: 'traffic', n: 2 }, { path: ['vm1', 'asw6', 'm2', 'asw8', 'h3'], tone: 'traffic', n: 2 }, { path: ['vm1', 'asw6', 'm3', 'asw8', 'h5'], tone: 'traffic', n: 2 }] },
      { t: 6400, who: 'measured', tone: 'up', msg: '150 Mb/s delivered across three members', nodes: { m1: 'ok', m2: 'ok', m3: 'ok' }, status: { label: '150 Mb/s', tone: 'up' } },
    ],
    end: 10500,
  },
  {
    id: 'mpls-vpn',
    question: 'How do two customers share a core and keep routes separate?',
    tab: 'MPLS L3 VPN',
    title: 'dcn-mpls-vpn',
    caption: 'Replay of the CSCI 5260 MPLS L3 VPN lab on eight GNS3 routers. Labels are the ones observed in the final captured run.',
    nodes: {
      ce1a: { x: 42, y: 80, label: 'CE1A', kind: 'host' },
      ce1b: { x: 42, y: 220, label: 'CE1B', kind: 'host' },
      pe1: { x: 140, y: 150, label: 'PE1', kind: 'router' },
      p1: { x: 230, y: 150, label: 'P1', kind: 'router' },
      p2: { x: 310, y: 150, label: 'P2', kind: 'router' },
      pe2: { x: 400, y: 150, label: 'PE2', kind: 'router' },
      ce2a: { x: 478, y: 80, label: 'CE2A', kind: 'host' },
      ce2b: { x: 478, y: 220, label: 'CE2B', kind: 'host' },
    },
    links: [['ce1a', 'pe1'], ['ce1b', 'pe1'], ['pe1', 'p1'], ['p1', 'p2'], ['p2', 'pe2'], ['pe2', 'ce2a'], ['pe2', 'ce2b']],
    base: { status: { label: 'Building', tone: 'warn' }, flows: [] },
    idle: 'VRF Customer_A RD 65000:1 · Customer_B RD 65000:2 · P1 and P2 run no BGP',
    steps: [
      { t: 1000, who: 'core', tone: 'up', msg: 'OSPF neighbors FULL · LDP up on the three provider links', links: { 'pe1|p1': 'changed', 'p1|p2': 'changed', 'p2|pe2': 'changed' } },
      { t: 2400, who: 'PE1 ↔ PE2', msg: 'iBGP VPNv4 · routes carry RT 65000:1 or 65000:2', flows: [{ path: ['pe1', 'p1', 'p2', 'pe2'], tone: 'control', n: 2 }, { path: ['pe2', 'p2', 'p1', 'pe1'], tone: 'control', n: 2 }] },
      { t: 3800, who: 'PE1', tone: 'up', msg: 'six VPNv4 prefixes received from PE2 · each with its own VPN label', status: { label: 'VPN up', tone: 'up' }, flows: [] },
      { t: 5000, who: 'CE1A', msg: 'ping 172.16.0.2 · customer A, site 2', nodes: { ce1a: 'changed' }, flows: [{ path: ['ce1a', 'pe1', 'p1', 'p2', 'pe2', 'ce2a'], tone: 'traffic', n: 3 }] },
      { t: 6200, who: 'label stack', msg: 'PE1 pushes [21 | 23] · P1 swaps 21 → 21 · P2 pops (PHP)' },
      { t: 7400, who: 'PE2', tone: 'up', msg: 'VPN label 23 → VRF Customer_A → CE2A · 5/5 replies', nodes: { ce2a: 'ok' }, status: { label: 'A ↔ A 5/5', tone: 'up' } },
      { t: 8800, who: 'CE1A', tone: 'warn', msg: 'ping 172.17.0.2 · customer B, site 2', flows: [{ path: ['ce1a', 'pe1', 'p1', 'p2', 'pe2', 'ce2a'], tone: 'traffic', n: 3 }, { path: ['ce1a', 'pe1'], tone: 'attack', n: 2 }] },
      { t: 10000, who: 'PE1', tone: 'up', msg: 'no route in VRF Customer_A · 0/5 · customers stay isolated', nodes: { pe1: 'ok' }, status: { label: 'Isolated', tone: 'up' }, flows: [{ path: ['ce1a', 'pe1', 'p1', 'p2', 'pe2', 'ce2a'], tone: 'traffic', n: 3 }] },
    ],
    end: 13500,
  },
  {
    id: 'dot1x',
    question: 'How does a login change what a device can reach?',
    tab: '802.1X roles',
    title: 'hotel-lan',
    caption: 'Replay of the CSCI 5260 switch-security lab, a hotel LAN in GNS3: RADIUS assigns the VLAN, and router ACLs enforce what each role can reach.',
    nodes: {
      res: { x: 52, y: 90, label: 'resident', kind: 'host' },
      guest: { x: 52, y: 210, label: 'guest', kind: 'host' },
      radius: { x: 175, y: 40, label: 'RADIUS', kind: 'svc' },
      sw: { x: 175, y: 150, label: 'Cumulus 802.1X', kind: 'router' },
      rtr: { x: 315, y: 150, label: 'R-HOTEL', kind: 'router' },
      inet: { x: 448, y: 60, label: 'internet (sim)', kind: 'host' },
      web: { x: 448, y: 150, label: 'guest portal', kind: 'svc' },
      staff: { x: 448, y: 240, label: 'staff VLANs', kind: 'host' },
    },
    links: [['res', 'sw'], ['guest', 'sw'], ['sw', 'radius', 'mgmt'], ['sw', 'rtr'], ['rtr', 'inet'], ['rtr', 'web'], ['rtr', 'staff']],
    base: { status: { label: 'Ports closed', tone: 'warn' }, flows: [] },
    idle: 'VLAN 21 resident · 22 guest · 23 employee · 24 admin · one inbound ACL per role',
    steps: [
      { t: 1000, who: 'resident', msg: 'EAPOL start · PEAP/MSCHAPv2, server name checked', flows: [{ path: ['res', 'sw', 'radius'], tone: 'control', n: 2 }] },
      { t: 2200, who: 'RADIUS', tone: 'up', msg: 'Access-Accept · VLAN 21 (resident)', links: { 'res|sw': 'changed' }, nodes: { res: 'changed' }, flows: [{ path: ['radius', 'sw'], tone: 'control', n: 1 }] },
      { t: 3400, who: 'resident', tone: 'up', msg: 'ping 198.51.100.1 · 2/2', nodes: { inet: 'ok' }, flows: [{ path: ['res', 'sw', 'rtr', 'inet'], tone: 'traffic', n: 3 }] },
      { t: 4800, who: 'resident', tone: 'warn', msg: 'ping into the staff network', flows: [{ path: ['res', 'sw', 'rtr', 'inet'], tone: 'traffic', n: 3 }, { path: ['res', 'sw', 'rtr'], tone: 'attack', n: 2 }] },
      { t: 5800, who: 'R-HOTEL', tone: 'down', msg: 'denied by the VLAN 21 ACL · 0/2', nodes: { staff: 'down' } },
      { t: 7000, who: 'guest', tone: 'warn', msg: 'no supplicant · MAC discovery → parking VLAN 22', links: { 'guest|sw': 'changed' }, nodes: { guest: 'changed' }, flows: [{ path: ['res', 'sw', 'rtr', 'inet'], tone: 'traffic', n: 3 }, { path: ['guest', 'sw', 'radius'], tone: 'control', n: 1 }] },
      { t: 8200, who: 'guest', tone: 'up', msg: 'HTTP 25.25.25.25 · 200 Hotel Guest Portal', nodes: { web: 'ok' }, flows: [{ path: ['res', 'sw', 'rtr', 'inet'], tone: 'traffic', n: 3 }, { path: ['guest', 'sw', 'rtr', 'web'], tone: 'traffic', n: 3 }] },
      { t: 9400, who: 'guest', tone: 'down', msg: 'ping 198.51.100.1 · denied by the guest ACL', flows: [{ path: ['res', 'sw', 'rtr', 'inet'], tone: 'traffic', n: 3 }, { path: ['guest', 'sw', 'rtr', 'web'], tone: 'traffic', n: 3 }, { path: ['guest', 'sw', 'rtr'], tone: 'attack', n: 1 }] },
      { t: 10600, who: 'policy', tone: 'up', msg: 'each role reaches only what its policy allows', status: { label: 'Roles enforced', tone: 'up' } },
    ],
    end: 14000,
  },
  {
    id: 'wred',
    question: 'Do the receiver and the switch agree about packet loss?',
    tab: 'QoS & WRED',
    title: 'Arista egress queues',
    caption: 'A condensed replay of the hardware WRED lab. The queue counters shown here agreed with receiver-side iperf3 measurements to within a fraction of a percentage point.',
    nodes: {
      tx: { x: 55, y: 150, label: 'iperf3 TX', kind: 'host' },
      sw: { x: 173, y: 150, label: 'Arista EOS', kind: 'switch' },
      gold: { x: 313, y: 47, label: 'Gold · UC5', kind: 'svc' },
      silver: { x: 313, y: 116, label: 'Silver · UC3', kind: 'svc' },
      bronze: { x: 313, y: 185, label: 'Bronze · UC2', kind: 'svc' },
      copper: { x: 313, y: 254, label: 'Copper · UC1', kind: 'svc' },
      rx: { x: 464, y: 150, label: 'iperf3 RX', kind: 'host' },
    },
    links: [
      ['tx', 'sw'], ['sw', 'gold'], ['sw', 'silver'], ['sw', 'bronze'], ['sw', 'copper'],
      ['gold', 'rx'], ['silver', 'rx'], ['bronze', 'rx'], ['copper', 'rx'],
    ],
    base: { status: { label: 'Queues ready', tone: 'up' }, flows: [] },
    idle: 'Four DSCP classes · one shared egress bottleneck',
    steps: [
      { t: 1100, who: 'iperf3', msg: 'Offer four UDP flows with distinct DSCP markings', flows: [{ path: ['tx', 'sw'], tone: 'traffic', n: 5 }] },
      {
        t: 2550, who: 'switch', msg: 'Classify Gold, Silver, Bronze and Copper into separate queues',
        flows: [
          { path: ['tx', 'sw', 'gold', 'rx'], tone: 'up' },
          { path: ['sw', 'silver', 'rx'], tone: 'traffic' },
          { path: ['sw', 'bronze', 'rx'], tone: 'traffic' },
          { path: ['sw', 'copper', 'rx'], tone: 'traffic' },
        ],
      },
      { t: 4000, who: 'egress', tone: 'warn', msg: 'Queue pressure rises · WRED starts dropping by class', status: { label: 'Congested', tone: 'warn' }, nodes: { sw: 'changed' } },
      { t: 5500, who: 'priority', tone: 'up', msg: 'Gold · strict-priority queue · 0% dropped', nodes: { gold: 'ok' } },
      { t: 7000, who: 'counters', tone: 'warn', msg: 'Silver 33.7% · Bronze 43.2% · Copper 51.8% dropped', nodes: { silver: 'changed', bronze: 'changed', copper: 'changed' } },
      { t: 8500, who: 'receiver', tone: 'up', msg: 'iperf3 agrees with the hardware counters', status: { label: 'Loss verified', tone: 'up' }, nodes: { rx: 'ok' } },
    ],
    end: 12000,
  },
];

export const netmanScenes = [
  {
    id: 'rollback',
    question: 'What happens when a change cuts off a router?',
    tab: 'Bad change',
    title: 'netman',
    caption: 'Illustration of the CSCI 5180 config pipeline: a change that breaks reachability is rolled back to the last golden config. Three of the five routers are shown.',
    nodes: {
      eng: { x: 52, y: 60, label: 'engineer', kind: 'host' },
      api: { x: 185, y: 60, label: 'Flask API', kind: 'svc' },
      mongo: { x: 340, y: 60, label: 'MongoDB', kind: 'svc' },
      jenkins: { x: 185, y: 175, label: 'Jenkins', kind: 'ctrl' },
      mail: { x: 52, y: 250, label: 'email', kind: 'svc' },
      r1: { x: 340, y: 175, label: 'R1', kind: 'router' },
      r2: { x: 470, y: 120, label: 'R2', kind: 'router' },
      r5: { x: 470, y: 240, label: 'R5', kind: 'router' },
    },
    links: [['eng', 'api'], ['api', 'mongo'], ['api', 'jenkins'], ['api', 'r1', 'mgmt'], ['jenkins', 'r1', 'mgmt'], ['jenkins', 'mail'], ['r1', 'r2'], ['r2', 'r5'], ['r1', 'r5']],
    base: { status: { label: 'Golden', tone: 'up' }, flows: [] },
    idle: 'configs move beta → golden running → golden · nightly snapshots at 00:00',
    steps: [
      { t: 1000, who: 'engineer', msg: 'POST /config/R1 · new running-config', flows: [{ path: ['eng', 'api'], tone: 'control', n: 2 }] },
      { t: 2200, who: 'API', msg: 'current config backed up · new one staged in beta_configs', flows: [{ path: ['api', 'mongo'], tone: 'control', n: 2 }] },
      { t: 3400, who: 'API', msg: 'applied to R1 over Netmiko · Jenkins triggered', nodes: { r1: 'changed' }, flows: [{ path: ['api', 'r1'], tone: 'control', n: 2 }, { path: ['api', 'jenkins'], tone: 'control', n: 1 }] },
      { t: 4600, who: 'Jenkins', msg: 'ping test from every router', status: { label: 'Testing', tone: 'warn' }, flows: [{ path: ['jenkins', 'r1', 'r2'], tone: 'traffic', n: 2 }, { path: ['r5', 'r1'], tone: 'traffic', n: 2 }] },
      { t: 5800, who: 'R2', tone: 'down', msg: 'ping failed · the change broke reachability', links: { 'r1|r2': 'down' }, nodes: { r2: 'down' }, status: { label: 'Test failed', tone: 'down' }, flows: [{ path: ['jenkins', 'r1'], tone: 'attack', n: 2 }] },
      { t: 7000, who: 'Jenkins', tone: 'agent', msg: 'rollback R1 → latest golden running config', nodes: { r1: 'hot' }, flows: [{ path: ['jenkins', 'api', 'mongo'], tone: 'control', n: 2 }, { path: ['jenkins', 'r1'], tone: 'control', n: 2 }] },
      { t: 8400, who: 'R1', tone: 'up', msg: 'golden config restored · pings pass again', links: { 'r1|r2': 'up' }, nodes: { r1: 'ok', r2: 'ok' }, status: { label: 'Rolled back', tone: 'up' }, flows: [{ path: ['r1', 'r2', 'r5'], tone: 'traffic', n: 3 }] },
      { t: 9400, who: 'Jenkins', msg: 'email: change to R1 failed and was rolled back', flows: [{ path: ['r1', 'r2', 'r5'], tone: 'traffic', n: 3 }, { path: ['jenkins', 'mail'], tone: 'control', n: 1 }] },
    ],
    end: 12500,
  },
  {
    id: 'monitoring',
    question: 'How do I monitor router health and back up each configuration?',
    tab: 'Monitoring',
    title: 'netman-telemetry',
    caption: 'Illustration of the CSCI 5180 monitoring stack and nightly backups. Three of the five routers are shown.',
    nodes: {
      r1: { x: 50, y: 60, label: 'R1', kind: 'router' },
      r2: { x: 50, y: 150, label: 'R2', kind: 'router' },
      r5: { x: 50, y: 240, label: 'R5', kind: 'router' },
      exp: { x: 190, y: 150, label: 'exporter :8787', kind: 'svc' },
      prom: { x: 335, y: 150, label: 'Prometheus', kind: 'svc' },
      graf: { x: 465, y: 150, label: 'Grafana', kind: 'svc' },
      jenkins: { x: 230, y: 250, label: 'Jenkins nightly', kind: 'ctrl' },
      mongo: { x: 400, y: 250, label: 'MongoDB', kind: 'svc' },
    },
    links: [['r1', 'exp', 'mgmt'], ['r2', 'exp', 'mgmt'], ['r5', 'exp', 'mgmt'], ['exp', 'prom'], ['prom', 'graf'], ['r5', 'jenkins', 'mgmt'], ['jenkins', 'mongo']],
    base: { status: { label: 'Polling', tone: 'warn' }, flows: [] },
    idle: 'async pysnmp poller · 60 s loop · gauges labelled routername / routerip / interface',
    steps: [
      { t: 1000, who: 'exporter', msg: 'SNMP GET to every router in parallel', flows: [{ path: ['exp', 'r1'], tone: 'control', n: 1 }, { path: ['exp', 'r2'], tone: 'control', n: 1 }, { path: ['exp', 'r5'], tone: 'control', n: 1 }] },
      { t: 2200, who: 'routers', msg: 'uptime, CPU, memory pools, ifHC octets, errors, discards', flows: [{ path: ['r1', 'exp'], tone: 'traffic', n: 2 }, { path: ['r2', 'exp'], tone: 'traffic', n: 2 }, { path: ['r5', 'exp'], tone: 'traffic', n: 2 }] },
      { t: 3400, who: 'Prometheus', msg: 'scrape /metrics every 60 s', flows: [{ path: ['r1', 'exp'], tone: 'traffic', n: 2 }, { path: ['r2', 'exp'], tone: 'traffic', n: 2 }, { path: ['r5', 'exp'], tone: 'traffic', n: 2 }, { path: ['exp', 'prom'], tone: 'traffic', n: 2 }] },
      { t: 4600, who: 'Grafana', tone: 'up', msg: 'per-router CPU, memory and interface panels', nodes: { graf: 'ok' }, status: { label: 'Monitoring', tone: 'up' }, flows: [{ path: ['r1', 'exp', 'prom', 'graf'], tone: 'traffic', n: 3 }, { path: ['r5', 'exp'], tone: 'traffic', n: 2 }] },
      { t: 6200, who: 'Jenkins', msg: '00:00 cron · pull the running-config from every router', flows: [{ path: ['r1', 'exp', 'prom', 'graf'], tone: 'traffic', n: 3 }, { path: ['jenkins', 'r5'], tone: 'control', n: 2 }] },
      { t: 7600, who: 'MongoDB', tone: 'up', msg: 'snapshots stored in nightly_build_configs', nodes: { mongo: 'ok' }, flows: [{ path: ['r1', 'exp', 'prom', 'graf'], tone: 'traffic', n: 3 }, { path: ['r5', 'jenkins', 'mongo'], tone: 'control', n: 2 }] },
    ],
    end: 11000,
  },
];

export const routingScenes = [
  {
    id: 'isp-policy',
    question: 'Which upstream carries traffic to this destination?',
    tab: 'ISP policy',
    title: 'as1-edge',
    caption: 'Illustration of CSCI 5170 Lab 3, built by a team of three: an ISP edge with customer, peer and transit policy written as route-maps and communities.',
    nodes: {
      custB: { x: 78, y: 80, label: 'AS55 customer', kind: 'host' },
      custA: { x: 78, y: 220, label: 'static customer', kind: 'host' },
      edge: { x: 215, y: 150, label: 'EDGE1', kind: 'router' },
      core: { x: 215, y: 255, label: 'CORE1', kind: 'router' },
      as300: { x: 360, y: 80, label: 'AS300 transit', kind: 'router' },
      as400: { x: 360, y: 220, label: 'AS400 peer', kind: 'router' },
      as104: { x: 475, y: 150, label: 'AS104', kind: 'host' },
    },
    links: [['custB', 'edge'], ['custA', 'edge'], ['edge', 'core'], ['edge', 'as300'], ['edge', 'as400'], ['as300', 'as104'], ['as400', 'as104']],
    base: { status: { label: 'Sessions up', tone: 'up' }, flows: [] },
    idle: 'route-maps {customer,peer,transit}-in and -out · communities record where a route came from',
    steps: [
      { t: 1000, who: 'AS55', msg: 'announces 5.5.5.0/23 over eBGP', flows: [{ path: ['custB', 'edge'], tone: 'control', n: 2 }] },
      { t: 2200, who: 'EDGE1', msg: 'customer-in · tag the CUSTOMER community', nodes: { edge: 'changed' } },
      { t: 3400, who: 'EDGE1', tone: 'up', msg: 'customer routes go everywhere · AS300, AS400, iBGP', flows: [{ path: ['edge', 'as300'], tone: 'control', n: 2 }, { path: ['edge', 'as400'], tone: 'control', n: 2 }, { path: ['edge', 'core'], tone: 'control', n: 1 }] },
      { t: 4800, who: 'AS300', msg: 'sends its table · tagged TRANSIT on the way in', flows: [{ path: ['as300', 'edge'], tone: 'control', n: 2 }] },
      { t: 6000, who: 'EDGE1', tone: 'up', msg: 'transit routes go to customers only', links: { 'edge|custB': 'changed' }, flows: [{ path: ['as300', 'edge', 'custB'], tone: 'control', n: 2 }] },
      { t: 7200, who: 'EDGE1', tone: 'warn', msg: 'peer-out drops them · AS400 gets no free transit', links: { 'edge|as400': 'off' }, flows: [{ path: ['as300', 'edge', 'custB'], tone: 'control', n: 2 }, { path: ['edge', 'as400'], tone: 'attack', n: 1 }] },
      { t: 8600, who: 'AS104', tone: 'up', msg: 'traffic to 5.5.5.1 arrives through transit', links: { 'edge|as400': 'up' }, status: { label: 'Policy applied', tone: 'up' }, flows: [{ path: ['as104', 'as300', 'edge', 'custB'], tone: 'traffic', n: 3 }] },
    ],
    end: 12000,
  },
  {
    id: 'rip',
    question: 'How quickly do routers find a new path?',
    tab: 'RIP failover',
    title: 'team3-rip',
    caption: 'Illustration of CSCI 5170 Lab 1: the failover timing comes from our debug ip rip log, and the topology is simplified.',
    nodes: {
      r1: { x: 50, y: 150, label: 'R1', kind: 'router' },
      r2: { x: 150, y: 150, label: 'R2', kind: 'router' },
      r3: { x: 260, y: 150, label: 'R3', kind: 'router' },
      r4: { x: 365, y: 245, label: 'R4', kind: 'router' },
      r5: { x: 470, y: 150, label: 'R5', kind: 'router' },
    },
    links: [['r1', 'r2'], ['r2', 'r3'], ['r3', 'r5'], ['r3', 'r4'], ['r4', 'r5']],
    base: { status: { label: 'Converged', tone: 'up' }, flows: [{ path: ['r1', 'r2', 'r3', 'r5'], tone: 'traffic', n: 3 }] },
    idle: 'RIPv2 on five routers · updates to 224.0.0.9 every 30 s',
    steps: [
      { t: 1500, who: 'R3', tone: 'down', msg: 'link R3 ↔ R5 unplugged', links: { 'r3|r5': 'down' }, status: { label: 'Unreachable', tone: 'down' }, flows: [{ path: ['r1', 'r2', 'r3'], tone: 'traffic', n: 2 }] },
      { t: 2700, who: 'hypothesis', tone: 'warn', msg: 'wait for the next periodic update · ~30 s' },
      { t: 3900, who: 'R3', msg: 'triggered update and request/response to 224.0.0.9', nodes: { r3: 'changed' }, flows: [{ path: ['r1', 'r2', 'r3'], tone: 'traffic', n: 2 }, { path: ['r3', 'r4', 'r5'], tone: 'control', n: 2 }, { path: ['r5', 'r4', 'r3'], tone: 'control', n: 2 }] },
      { t: 5100, who: 'R3', msg: 'new route to R5 via R4 · 2 hops', links: { 'r3|r4': 'changed', 'r4|r5': 'changed' } },
      { t: 6300, who: 'measured', tone: 'up', msg: 'reconverged in ~15 s, not 30: triggered updates', nodes: { r3: 'ok' }, status: { label: 'Reconverged', tone: 'up' }, flows: [{ path: ['r1', 'r2', 'r3', 'r4', 'r5'], tone: 'traffic', n: 3 }] },
    ],
    end: 10000,
  },
  {
    id: 'te',
    question: 'Where does traffic go when the primary tunnel fails?',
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
