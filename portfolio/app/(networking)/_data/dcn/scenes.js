import { moreScenes } from './scenes-more';

// Concept animations for CSCI 5260 Datacenter Networks.
// Each scene is a small topology plus a timed script (same format as the
// replays on dheerajgajula.com). Coordinates live in a 520 × 300 viewBox.
// Steps are cumulative: a step can change the status pill, node/link states,
// badges, port marks and the packet flows, and adds a line to the event log.
// These are illustrations of the protocols taught in class, not recordings.

const up = (label) => ({ label, tone: 'up' });
const warn = (label) => ({ label, tone: 'warn' });
const down = (label) => ({ label, tone: 'down' });

/* ── Leaf-spine + ECMP ─────────────────────────────────────────────────── */
const spines = { S1: 105, S2: 205, S3: 315, S4: 415 };
const leaves = { L1: 105, L2: 205, L3: 315, L4: 415 };
const closNodes = {
  ...Object.fromEntries(Object.entries(spines).map(([id, x]) => [id, { x, y: 52, label: id.replace('S', 'spine'), kind: 'switch' }])),
  ...Object.fromEntries(Object.entries(leaves).map(([id, x]) => [id, { x, y: 172, label: id.replace('L', 'leaf'), kind: 'switch' }])),
  h1: { x: 105, y: 262, label: 'h1', kind: 'host' },
  h2: { x: 415, y: 262, label: 'h2', kind: 'host' },
};
const closLinks = [
  ...Object.keys(leaves).flatMap((l) => Object.keys(spines).map((s) => [l, s])),
  ['L1', 'h1'], ['L4', 'h2'],
];
const via = (s, tone = 'traffic') => ({ path: ['h1', 'L1', s, 'L4', 'h2'], tone, n: 2 });

export const clos = {
  id: 'clos', tab: 'Leaf-spine + ECMP', concept: 'clos-fabric',
  question: 'Why does every modern datacenter look like a leaf-spine (Clos) fabric?',
  title: 'Folded Clos, 4 spines × 4 leaves',
  caption: 'Illustration. Every leaf connects to every spine, so any two hosts are exactly leaf → spine → leaf apart.',
  nodes: closNodes, links: closLinks,
  base: { status: up('All paths forwarding'), flows: [] },
  idle: 'Every leaf has one uplink to every spine. No link is blocked.',
  steps: [
    { t: 1800, who: 'leaf1', msg: 'h1 opens 4 flows to h2. The leaf hashes each 5-tuple onto one of 4 equal-cost uplinks (ECMP).', flows: ['S1', 'S2', 'S3', 'S4'].map((s) => via(s)) },
    { t: 3600, who: 'design', msg: 'Any leaf is two hops from any other leaf: predictable latency, and every link carries traffic.' },
    { t: 5400, who: 'spine3', tone: 'down', msg: 'spine3 fails. A quarter of the fabric bandwidth disappears.', status: down('Spine down'), nodes: { S3: 'down' }, links: { 'L1|S3': 'down', 'L2|S3': 'down', 'L3|S3': 'down', 'L4|S3': 'down' }, flows: ['S1', 'S2', 'S4'].map((s) => via(s)).concat([via('S3', 'attack')]) },
    { t: 7200, who: 'routing', tone: 'warn', msg: 'Leaves withdraw the spine3 next hop. The flow on spine3 rehashes; the other flows stay where they were.', status: warn('3 of 4 paths'), flows: ['S1', 'S2', 'S4'].map((s) => via(s)).concat([{ ...via('S2'), n: 1 }]) },
    { t: 9000, who: 'math', msg: '48 × 25G host ports (1.2 Tb/s) over 4 × 100G uplinks = 3:1 oversubscription. Losing one spine makes it 4:1.' },
    { t: 10800, who: 'scale', tone: 'up', msg: 'Need more bandwidth? Add spines (scale out) instead of buying a bigger chassis (scale up).', status: up('Scale out'), nodes: { S3: 'ok' }, links: { 'L1|S3': 'up', 'L2|S3': 'up', 'L3|S3': 'up', 'L4|S3': 'up' }, flows: ['S1', 'S2', 'S3', 'S4'].map((s) => via(s)) },
  ],
  end: 13500,
};

/* ── Ethernet switching ────────────────────────────────────────────────── */
export const switching = {
  id: 'switching', tab: 'Learn & flood', concept: 'switching',
  question: 'How does a switch learn where every host is?',
  title: 'Transparent bridging and VLANs',
  caption: 'Illustration of MAC learning, unknown-unicast flooding and VLAN separation.',
  nodes: {
    SW: { x: 260, y: 150, label: 'SW1', kind: 'switch' },
    A: { x: 90, y: 60, label: 'A · vlan10', kind: 'host' },
    B: { x: 430, y: 60, label: 'B · vlan10', kind: 'host' },
    C: { x: 90, y: 245, label: 'C · vlan20', kind: 'host' },
    D: { x: 430, y: 245, label: 'D · vlan10', kind: 'host' },
  },
  links: [['A', 'SW', 'data', 'Gi1'], ['B', 'SW', 'data', 'Gi2'], ['C', 'SW', 'data', 'Gi3'], ['D', 'SW', 'data', 'Gi4']],
  base: { status: up('MAC table empty'), flows: [] },
  idle: 'The MAC address table starts empty.',
  steps: [
    { t: 1800, who: 'A → B', msg: 'A sends a frame to B. SW1 learns "A is on Gi1" from the source MAC.', badges: { A: 'learned Gi1' }, flows: [{ path: ['A', 'SW'], tone: 'traffic' }] },
    { t: 3600, who: 'flood', tone: 'warn', msg: 'B is unknown, so SW1 floods the frame out every port in VLAN 10, but not to C in VLAN 20.', status: warn('Unknown unicast'), flows: [{ path: ['A', 'SW', 'B'] }, { path: ['A', 'SW', 'D'] }] },
    { t: 5400, who: 'B → A', msg: 'B replies. SW1 learns "B is on Gi2" and already knows A: a single unicast, no flooding.', badges: { B: 'learned Gi2' }, status: up('Known unicast'), flows: [{ path: ['B', 'SW', 'A'], tone: 'up' }] },
    { t: 7200, who: 'vlan', msg: 'C sits in VLAN 20: a separate broadcast domain. Reaching A takes a router or an SVI.', nodes: { C: 'hot' } },
    { t: 9000, who: 'aging', msg: 'Entries age out after 300 s of silence, so moved hosts are relearned. A trunk would carry both VLANs with 802.1Q tags.' },
  ],
  end: 11500,
};

/* ── Spanning tree ─────────────────────────────────────────────────────── */
export const stp = {
  id: 'stp', tab: 'STP / RSTP', concept: 'stp',
  question: 'How does spanning tree break a loop, and how fast does RSTP recover?',
  title: 'Root election, port roles, RSTP failover',
  caption: 'Illustration. Bridge ID = priority + MAC. SW1 has priority 4096; SW2 and SW3 use the default 32768, and SW2 has the lower MAC.',
  nodes: {
    SW1: { x: 150, y: 72, label: 'SW1 · 4096', kind: 'switch' },
    SW2: { x: 370, y: 72, label: 'SW2 · 32768', kind: 'switch' },
    SW3: { x: 260, y: 205, label: 'SW3 · 32768', kind: 'switch', badgeBelow: true },
    h1: { x: 110, y: 262, label: 'h1', kind: 'host' },
    h2: { x: 470, y: 150, label: 'h2', kind: 'host' },
  },
  links: [['SW1', 'SW2'], ['SW1', 'SW3'], ['SW2', 'SW3'], ['SW3', 'h1'], ['SW2', 'h2']],
  base: { status: warn('Loop: three switches, three links'), flows: [] },
  idle: 'Three switches in a triangle. Without STP a broadcast would loop forever.',
  steps: [
    { t: 1800, who: 'BPDU', msg: 'Every switch claims to be root and sends BPDUs. The lowest bridge ID wins: SW1 (priority 4096).', badges: { SW1: { text: 'ROOT', tone: 'up' } }, flows: [{ path: ['SW1', 'SW2'], tone: 'control' }, { path: ['SW1', 'SW3'], tone: 'control' }] },
    { t: 3800, who: 'roles', msg: 'Each non-root switch picks a root port: its lowest-cost path to SW1. SW1\u2019s ports are designated.', marks: [{ near: 'SW2', to: 'SW1', text: 'RP' }, { near: 'SW3', to: 'SW1', text: 'RP' }, { near: 'SW1', to: 'SW2', text: 'DP' }, { near: 'SW1', to: 'SW3', text: 'DP' }] },
    { t: 5800, who: 'tie-break', tone: 'warn', msg: 'SW2–SW3 link: equal cost to root, so the lower bridge ID (SW2) is designated. SW3\u2019s port becomes alternate and blocks.', status: up('Loop-free tree'), links: { 'SW2|SW3': 'off' }, marks: [{ near: 'SW2', to: 'SW1', text: 'RP' }, { near: 'SW3', to: 'SW1', text: 'RP' }, { near: 'SW1', to: 'SW2', text: 'DP' }, { near: 'SW1', to: 'SW3', text: 'DP' }, { near: 'SW2', to: 'SW3', text: 'DP' }, { near: 'SW3', to: 'SW2', text: 'ALT', tone: 'down' }], flows: [{ path: ['h1', 'SW3', 'SW1', 'SW2', 'h2'] }] },
    { t: 7800, who: 'failure', tone: 'down', msg: 'The SW1–SW3 link fails. SW3 loses its root port.', status: down('Root port lost'), links: { 'SW1|SW3': 'down' }, flows: [] },
    { t: 9800, who: 'RSTP', tone: 'up', msg: 'RSTP promotes the alternate port to root port right away, instead of waiting 30–50 s in listening/learning like 802.1D.', status: up('Reconverged'), links: { 'SW2|SW3': 'up' }, marks: [{ near: 'SW2', to: 'SW1', text: 'RP' }, { near: 'SW1', to: 'SW2', text: 'DP' }, { near: 'SW2', to: 'SW3', text: 'DP' }, { near: 'SW3', to: 'SW2', text: 'RP', tone: 'up' }], flows: [{ path: ['h1', 'SW3', 'SW2', 'h2'], tone: 'up' }] },
    { t: 11800, who: 'lesson', msg: 'STP always leaves links idle. That is why fabrics replaced it with routed ECMP, MLAG, or TRILL/SPB.' },
  ],
  end: 14500,
};

/* ── MLAG ──────────────────────────────────────────────────────────────── */
export const mlag = {
  id: 'mlag', tab: 'MLAG', concept: 'mlag',
  question: 'How can a server dual-home to two switches without spanning tree blocking a link?',
  title: 'MLAG domain with an LACP-bonded server',
  caption: 'Illustration of an MLAG pair (Arista MLAG / Cisco vPC). The two switches present one LACP system ID to the server.',
  groups: [{ x: 108, y: 82, w: 304, h: 66, label: 'MLAG domain', tone: 'traffic' }],
  nodes: {
    S: { x: 260, y: 34, label: 'spine', kind: 'switch' },
    L1: { x: 170, y: 118, label: 'leaf1', kind: 'switch' },
    L2: { x: 350, y: 118, label: 'leaf2', kind: 'switch' },
    srv: { x: 260, y: 250, label: 'server · bond0', kind: 'host' },
  },
  links: [['S', 'L1'], ['S', 'L2'], ['L1', 'L2', 'peer', 'peer-link'], ['L1', 'srv', 'data', 'Po10'], ['L2', 'srv', 'data', 'Po10']],
  base: { status: up('Both members active'), flows: [] },
  idle: 'The server has two NICs, one to each leaf, bonded with LACP.',
  steps: [
    { t: 1800, who: 'LACP', msg: 'Both leaves answer LACP with the same system ID, so the server sees one switch and bundles both links into Po10.', flows: [{ path: ['srv', 'L1', 'S'] }, { path: ['srv', 'L2', 'S'] }] },
    { t: 3800, who: 'peer-link', msg: 'The peer link keeps the MAC tables in sync and carries heartbeats between the two leaves.', flows: [{ path: ['srv', 'L1', 'S'] }, { path: ['srv', 'L2', 'S'] }, { path: ['L1', 'L2'], tone: 'control', n: 1 }, { path: ['L2', 'L1'], tone: 'control', n: 1 }] },
    { t: 5800, who: 'stp', msg: 'STP sees one logical port-channel, so nothing blocks: both uplinks carry traffic.' },
    { t: 7600, who: 'leaf1', tone: 'down', msg: 'leaf1 loses power.', status: down('Peer down'), nodes: { L1: 'down' }, links: { 'L1|srv': 'down', 'S|L1': 'down', 'L1|L2': 'down' }, flows: [{ path: ['srv', 'L2', 'S'] }] },
    { t: 9400, who: 'LACP', tone: 'up', msg: 'The bond drops the dead member and keeps forwarding on leaf2, in well under a second. No tree to recompute.', status: up('Running on leaf2'), nodes: { L2: 'ok' } },
    { t: 11200, who: 'split-brain', msg: 'If only the peer link fails while the heartbeat still works, the secondary shuts its MLAG ports so the two switches never act independently.' },
  ],
  end: 14000,
};

/* ── First-hop redundancy ──────────────────────────────────────────────── */
export const fhrp = {
  id: 'fhrp', tab: 'HSRP / VRRP', concept: 'fhrp',
  question: 'What happens to the hosts\u2019 default gateway when a router dies?',
  title: 'HSRP group 10, virtual IP 10.1.1.1',
  caption: 'Illustration with HSRP default timers (hello 3 s, hold 10 s). VRRP works the same way with a 1 s advertisement interval.',
  nodes: {
    core: { x: 260, y: 30, label: 'core', kind: 'router' },
    R1: { x: 160, y: 110, label: 'R1 · pri 110', kind: 'router' },
    R2: { x: 360, y: 110, label: 'R2 · pri 100', kind: 'router' },
    SW: { x: 260, y: 190, label: 'access sw', kind: 'switch' },
    h1: { x: 150, y: 265, label: 'h1 gw 10.1.1.1', kind: 'host' },
    h2: { x: 370, y: 265, label: 'h2 gw 10.1.1.1', kind: 'host' },
  },
  links: [['core', 'R1'], ['core', 'R2'], ['R1', 'SW'], ['R2', 'SW'], ['SW', 'h1'], ['SW', 'h2']],
  base: { status: up('R1 active'), badges: { R1: { text: 'Active', tone: 'up' }, R2: { text: 'Standby' } }, flows: [] },
  idle: 'Two routers share one virtual gateway. Hosts only know 10.1.1.1.',
  steps: [
    { t: 1800, who: 'hosts', msg: 'Hosts ARP for 10.1.1.1 and get the virtual MAC 0000.0c07.ac0a. R1, the higher priority, answers for it.', flows: [{ path: ['h1', 'SW', 'R1', 'core'] }, { path: ['h2', 'SW', 'R1', 'core'] }] },
    { t: 3800, who: 'hello', msg: 'R1 and R2 exchange hellos every 3 s. The standby watches for the active router to go quiet.', flows: [{ path: ['h1', 'SW', 'R1', 'core'] }, { path: ['h2', 'SW', 'R1', 'core'] }, { path: ['R1', 'SW', 'R2'], tone: 'control', n: 1 }] },
    { t: 5800, who: 'R1', tone: 'down', msg: 'R1 fails. The hosts keep sending to the same virtual MAC; nothing changes on them.', status: down('Gateway down'), nodes: { R1: 'down' }, badges: { R1: { text: 'dead', tone: 'down' } }, links: { 'core|R1': 'down', 'R1|SW': 'down' }, flows: [{ path: ['h1', 'SW'], tone: 'attack' }, { path: ['h2', 'SW'], tone: 'attack' }] },
    { t: 7800, who: 'hold timer', tone: 'warn', msg: 'R2 hears no hello for 10 s (the hold time) and declares R1 dead.', status: warn('Hold timer expired') },
    { t: 9800, who: 'R2', tone: 'up', msg: 'R2 becomes active, takes over the virtual IP and MAC, and sends a gratuitous ARP so the switch relearns the MAC on R2\u2019s port.', status: up('R2 active'), badges: { R2: { text: 'Active', tone: 'up' } }, nodes: { R2: 'ok' }, flows: [{ path: ['h1', 'SW', 'R2', 'core'], tone: 'up' }, { path: ['h2', 'SW', 'R2', 'core'], tone: 'up' }] },
    { t: 11800, who: 'tuning', msg: 'With preempt, R1 takes the role back when it returns. Sub-second timers or BFD cut the 10 s outage.' },
  ],
  end: 14500,
};

/* ── eBGP in the fabric ────────────────────────────────────────────────── */
export const bgp = {
  id: 'bgp', tab: 'eBGP fabric', concept: 'bgp-dc',
  question: 'Why do large datacenters run BGP, not OSPF, between switches?',
  title: 'eBGP leaf-spine (RFC 7938 style)',
  caption: 'Illustration. Spines share AS 65000; every leaf has its own private ASN, so the AS path prevents loops.',
  nodes: {
    S1: { x: 180, y: 62, label: 'spine1', kind: 'switch' },
    S2: { x: 340, y: 62, label: 'spine2', kind: 'switch' },
    L1: { x: 100, y: 180, label: 'leaf1', kind: 'switch', badgeBelow: true },
    L2: { x: 260, y: 180, label: 'leaf2', kind: 'switch', badgeBelow: true },
    L3: { x: 420, y: 180, label: 'leaf3', kind: 'switch', badgeBelow: true },
    h1: { x: 100, y: 270, label: 'h1 10.1.1.0/24', kind: 'host' },
    h3: { x: 420, y: 270, label: 'h3 10.3.3.0/24', kind: 'host' },
  },
  links: [['S1', 'L1'], ['S1', 'L2'], ['S1', 'L3'], ['S2', 'L1'], ['S2', 'L2'], ['S2', 'L3'], ['L1', 'h1'], ['L3', 'h3']],
  base: { status: up('Sessions established'), flows: [], badges: { S1: 'AS 65000', S2: 'AS 65000' } },
  idle: 'One eBGP session per physical link. No IGP.',
  steps: [
    { t: 1800, who: 'ASNs', msg: 'Each leaf gets a private ASN; the spines share one. Sessions run over the point-to-point /31 links.', badges: { L1: 'AS 65101', L2: 'AS 65102', L3: 'AS 65103' } },
    { t: 3800, who: 'UPDATE', msg: 'leaf3 advertises 10.3.3.0/24. Both spines pass it to leaf1 with AS path 65000 65103.', flows: [{ path: ['L3', 'S1', 'L1'], tone: 'control' }, { path: ['L3', 'S2', 'L1'], tone: 'control' }] },
    { t: 5800, who: 'multipath', tone: 'up', msg: 'Same AS-path length through both spines. With maximum-paths, leaf1 installs both next hops: ECMP.', flows: [{ path: ['h1', 'L1', 'S1', 'L3', 'h3'] }, { path: ['h1', 'L1', 'S2', 'L3', 'h3'] }] },
    { t: 7800, who: 'spine1', tone: 'down', msg: 'spine1 fails. BFD (or the hold timer) tears down the sessions; leaf1 withdraws that next hop.', status: warn('1 of 2 paths'), nodes: { S1: 'down' }, links: { 'S1|L1': 'down', 'S1|L2': 'down', 'S1|L3': 'down' }, flows: [{ path: ['h1', 'L1', 'S2', 'L3', 'h3'], n: 3 }] },
    { t: 9800, who: 'why BGP', msg: 'One protocol from rack to WAN, policy at every hop, small failure domains, and no link-state flooding across thousands of switches.' },
  ],
  end: 12500,
};

/* ── VXLAN / EVPN ──────────────────────────────────────────────────────── */
export const vxlan = {
  id: 'vxlan', tab: 'VXLAN', concept: 'vxlan-evpn',
  question: 'How do two VMs share a Layer 2 segment across a routed fabric?',
  title: 'VXLAN with an EVPN control plane',
  caption: 'Illustration. The spine routes on the outer IP header only; it never sees the VM\u2019s MAC.',
  groups: [{ x: 60, y: 118, w: 400, h: 72, label: 'IP underlay (eBGP / OSPF)', tone: 'plain' }],
  nodes: {
    S: { x: 260, y: 52, label: 'spine', kind: 'switch' },
    V1: { x: 130, y: 158, label: 'leaf1 · VTEP', kind: 'switch' },
    V2: { x: 390, y: 158, label: 'leaf2 · VTEP', kind: 'switch' },
    A: { x: 130, y: 262, label: 'VM-A · VNI 10010', kind: 'host' },
    B: { x: 390, y: 262, label: 'VM-B · VNI 10010', kind: 'host' },
  },
  links: [['S', 'V1'], ['S', 'V2'], ['V1', 'A'], ['V2', 'B']],
  base: { status: up('Underlay up'), flows: [] },
  idle: 'VM-A and VM-B are in the same VNI but on different racks.',
  steps: [
    { t: 1800, who: 'EVPN', msg: 'leaf2 learns VM-B and advertises its MAC/IP as an EVPN type-2 route over BGP. No flood-and-learn.', flows: [{ path: ['V2', 'S', 'V1'], tone: 'control' }], badges: { V1: 'MAC-B → leaf2' } },
    { t: 3800, who: 'VM-A', msg: 'VM-A sends an ordinary Ethernet frame to VM-B.', flows: [{ path: ['A', 'V1'], shape: 'frame' }] },
    { t: 5800, who: 'encap', tone: 'warn', msg: 'leaf1 wraps it: outer IP (leaf1 → leaf2), UDP 4789, and a VXLAN header with the 24-bit VNI. About 50 bytes of overhead.', status: warn('Encapsulated'), flows: [{ path: ['A', 'V1'], shape: 'frame' }, { path: ['V1', 'S', 'V2'], shape: 'frame', tone: 'warn' }] },
    { t: 7800, who: 'underlay', msg: 'The spine routes on the outer header. The UDP source port is a hash of the inner flow, so ECMP still spreads traffic.' },
    { t: 9800, who: 'decap', tone: 'up', msg: 'leaf2 strips the outer headers and delivers the original frame to VM-B.', status: up('Delivered'), flows: [{ path: ['A', 'V1'], shape: 'frame' }, { path: ['V1', 'S', 'V2'], shape: 'frame', tone: 'warn' }, { path: ['V2', 'B'], shape: 'frame', tone: 'up' }] },
    { t: 11800, who: 'scale', msg: '16 million VNIs instead of 4,094 VLANs. The underlay MTU must be raised (1550 or more) to fit the extra headers.' },
  ],
  end: 14500,
};

/* ── Server load balancing ─────────────────────────────────────────────── */
export const slb = {
  id: 'slb', tab: 'Load balancer', concept: 'slb',
  question: 'How does a load balancer hide a failed server from clients?',
  title: 'VIP, health checks and NAT',
  caption: 'Illustration of a server load balancer (e.g. Brocade ServerIron, A10, F5) in routed mode.',
  nodes: {
    c: { x: 60, y: 150, label: 'client', kind: 'client' },
    LB: { x: 210, y: 150, label: 'SLB · VIP .10', kind: 'lb' },
    w1: { x: 420, y: 60, label: 'web1', kind: 'server' },
    w2: { x: 420, y: 150, label: 'web2', kind: 'server' },
    w3: { x: 420, y: 240, label: 'web3', kind: 'server' },
  },
  links: [['c', 'LB'], ['LB', 'w1'], ['LB', 'w2'], ['LB', 'w3']],
  base: { status: up('3 of 3 real servers up'), flows: [] },
  idle: 'Clients only know the virtual IP 192.0.2.10:80.',
  steps: [
    { t: 1800, who: 'client', msg: 'The client connects to the VIP. It never learns the real servers\u2019 addresses.', flows: [{ path: ['c', 'LB'] }] },
    { t: 3600, who: 'schedule', msg: 'The SLB picks a real server (round robin or least connections) and rewrites the destination IP (DNAT).', flows: [{ path: ['c', 'LB', 'w1'] }, { path: ['c', 'LB', 'w2'] }, { path: ['c', 'LB', 'w3'] }] },
    { t: 5400, who: 'health', msg: 'Every few seconds the SLB probes each server: an L4 TCP connect or an L7 HTTP GET that must return 200.', flows: [{ path: ['c', 'LB', 'w1'] }, { path: ['c', 'LB', 'w2'] }, { path: ['c', 'LB', 'w3'] }, { path: ['LB', 'w1'], tone: 'control', n: 1 }, { path: ['LB', 'w2'], tone: 'control', n: 1 }, { path: ['LB', 'w3'], tone: 'control', n: 1 }] },
    { t: 7200, who: 'web2', tone: 'down', msg: 'web2 stops answering its health check.', status: down('web2 failing'), nodes: { w2: 'down' }, links: { 'LB|w2': 'down' }, flows: [{ path: ['c', 'LB', 'w1'] }, { path: ['c', 'LB', 'w2'], tone: 'attack' }, { path: ['c', 'LB', 'w3'] }] },
    { t: 9000, who: 'SLB', tone: 'up', msg: 'After the retry count, the SLB marks web2 down and sends new connections only to web1 and web3.', status: up('2 of 3 up · serving'), flows: [{ path: ['c', 'LB', 'w1'], n: 3 }, { path: ['c', 'LB', 'w3'], n: 3 }] },
    { t: 10800, who: 'return path', msg: 'Replies must come back through the SLB to be un-NATed, unless it uses direct server return (servers answer from the VIP on a loopback).' },
  ],
  end: 13500,
};

/* ── vSphere networking ────────────────────────────────────────────────── */
export const vmware = {
  id: 'vmware', tab: 'vSwitch + vMotion', concept: 'vm-networking',
  question: 'How do VMs reach the network, and what does vMotion need from it?',
  title: 'ESXi vSwitch, NIC teaming and vMotion',
  caption: 'Illustration. Default teaming policy: route based on originating virtual port.',
  groups: [{ x: 50, y: 108, w: 200, h: 182, label: 'ESXi-1', tone: 'plain' }, { x: 270, y: 108, w: 200, h: 182, label: 'ESXi-2', tone: 'plain' }],
  nodes: {
    T1: { x: 150, y: 40, label: 'ToR-A', kind: 'switch' },
    T2: { x: 370, y: 40, label: 'ToR-B', kind: 'switch' },
    vs1: { x: 150, y: 160, label: 'vSwitch0', kind: 'svc' },
    vs2: { x: 370, y: 160, label: 'vSwitch0', kind: 'svc' },
    vm1: { x: 105, y: 250, label: 'vm1', kind: 'host' },
    vm2: { x: 195, y: 250, label: 'vm2', kind: 'host' },
    vm3: { x: 330, y: 250, label: 'vm3', kind: 'host' },
    vm1b: { x: 415, y: 250, label: 'vm1', kind: 'host' },
  },
  links: [['T1', 'T2'], ['vs1', 'T1', 'data', 'vmnic0'], ['vs1', 'T2'], ['vs2', 'T1'], ['vs2', 'T2', 'data', 'vmnic1'], ['vs1', 'vm1'], ['vs1', 'vm2'], ['vs2', 'vm3'], ['vs2', 'vm1b']],
  base: { status: up('Both uplinks active'), flows: [], nodes: { vm1b: 'hidden' }, links: { 'vs2|vm1b': 'hidden' } },
  idle: 'Two hosts, each with a standard vSwitch and two physical uplinks.',
  steps: [
    { t: 1800, who: 'port group', msg: 'VMs attach to a port group (VLAN 100). vm1 → vm2 is switched inside ESXi-1 and never touches the wire.', flows: [{ path: ['vm1', 'vs1', 'vm2'] }] },
    { t: 3800, who: 'teaming', msg: 'Each VM\u2019s virtual port is pinned to one uplink: vm1 on vmnic0, vm2 on vmnic1. No LACP needed on the switches.', flows: [{ path: ['vm1', 'vs1', 'T1'] }, { path: ['vm2', 'vs1', 'T2'] }] },
    { t: 5800, who: 'vmnic0', tone: 'down', msg: 'vmnic0 loses link. Link-state failover moves vm1 to vmnic1.', status: warn('Running on one uplink'), links: { 'vs1|T1': 'down' }, flows: [{ path: ['vm1', 'vs1', 'T2'] }, { path: ['vm2', 'vs1', 'T2'] }] },
    { t: 7800, who: 'vMotion', tone: 'warn', msg: 'vMotion copies vm1\u2019s memory to ESXi-2 over the vMotion network, then pauses it for a moment and switches over.', status: warn('Migrating vm1'), nodes: { vm1: 'ghost', vm1b: 'changed' }, links: { 'vs2|vm1b': 'up', 'vs1|vm1': 'off' }, flows: [{ path: ['vs1', 'T2', 'vs2'], tone: 'control', n: 3 }] },
    { t: 9800, who: 'RARP', tone: 'up', msg: 'ESXi-2 sends a RARP with vm1\u2019s MAC so the physical switches update their MAC tables. Same IP, same MAC.', status: up('vm1 on ESXi-2'), nodes: { vm1: 'hidden', vm1b: 'ok' }, links: { 'vs1|vm1': 'hidden' }, flows: [{ path: ['vm1b', 'vs2', 'T2'], tone: 'up' }] },
    { t: 11800, who: 'design', msg: 'Because vm1 keeps its IP, its VLAN must exist on both hosts\u2019 uplinks. That is why datacenters stretch Layer 2, or use VXLAN overlays.' },
  ],
  end: 14500,
};

/* ── QoS (queue view) ──────────────────────────────────────────────────── */
const qVoice = { label: 'EF · voice', note: 'priority, policed', tone: 'up' };
const qBiz = { label: 'AF31 · business', note: '40% bandwidth', tone: 'traffic' };
const qBe = { label: 'BE · default', note: 'remaining', tone: 'warn' };
export const qos = {
  id: 'qos', tab: 'QoS queues', concept: 'qos', view: 'queues',
  question: 'How does an egress port decide what to send, and what to drop, when it congests?',
  title: 'Classify, mark, queue, schedule, drop',
  caption: 'Illustration of an MQC policy: LLQ for voice, CBWFQ for the rest, WRED on the default class.',
  base: { status: up('Link under capacity'), frame: { classifier: 'classify', scheduler: 'LLQ+CBWFQ', egress: '1 Gb/s egress', queues: [{ ...qVoice, fill: 0.07 }, { ...qBiz, fill: 0.14 }, { ...qBe, fill: 0.14 }] } },
  idle: 'Three classes share a 1 Gb/s egress port.',
  steps: [
    { t: 1800, who: 'classify', msg: 'At the trust boundary, traffic is classified (ACL, DSCP or NBAR) and marked: voice EF (46), business AF31 (26), everything else 0.' },
    { t: 3800, who: 'congestion', tone: 'warn', msg: 'Offered load passes 1 Gb/s. Packets queue per class; best effort grows fastest.', status: warn('Egress congested'), frame: { queues: [{ ...qVoice, fill: 0.07 }, { ...qBiz, fill: 0.36, inRate: 3 }, { ...qBe, fill: 0.64, inRate: 4 }] } },
    { t: 5800, who: 'LLQ', tone: 'up', msg: 'Voice sits in a strict-priority queue and always goes first, so its delay and jitter stay low. A policer stops it starving the others.', frame: { queues: [{ ...qVoice, fill: 0.07, outRate: 3 }, { ...qBiz, fill: 0.36, inRate: 3 }, { ...qBe, fill: 0.64, inRate: 4 }] } },
    { t: 7800, who: 'tail drop', tone: 'down', msg: 'With no drop policy, the best-effort queue fills and tail-drops every arrival. Many TCP flows back off at once: global synchronization.', status: down('Tail drop'), frame: { queues: [{ ...qVoice, fill: 0.07, outRate: 3 }, { ...qBiz, fill: 0.43, inRate: 3 }, { ...qBe, fill: 1, inRate: 4, drop: 'tail drop', dropRate: 3 }] } },
    { t: 9800, who: 'WRED', tone: 'up', msg: 'WRED drops a growing fraction of packets between the min and max thresholds, before the queue is full, so TCP flows slow down at different times.', status: up('Early drop, queue stable'), frame: { queues: [{ ...qVoice, fill: 0.07, outRate: 3 }, { ...qBiz, fill: 0.43, inRate: 3, min: 0.5, max: 0.9 }, { ...qBe, fill: 0.57, inRate: 4, min: 0.35, max: 0.8, drop: 'early drop', dropRate: 1 }] } },
    { t: 11800, who: 'per-hop', msg: 'The DSCP marking travels with the packet, so every hop can apply the same per-hop behaviour.' },
  ],
  end: 14500,
};

/* ── Fibre Channel SAN ─────────────────────────────────────────────────── */
export const san = {
  id: 'san', tab: 'FC SAN', concept: 'storage-san',
  question: 'How does block storage stay reachable, and private, on a SAN?',
  title: 'Dual fabrics, zoning, LUN masking',
  caption: 'Illustration of a Fibre Channel SAN with separate A and B fabrics and multipath I/O.',
  groups: [{ x: 160, y: 22, w: 200, h: 76, label: 'Fabric A', tone: 'traffic' }, { x: 160, y: 202, w: 200, h: 76, label: 'Fabric B', tone: 'agent' }],
  nodes: {
    s1: { x: 70, y: 110, label: 'srv1 · 2 HBAs', kind: 'server' },
    s2: { x: 70, y: 200, label: 'srv2', kind: 'server' },
    FA: { x: 260, y: 62, label: 'FC switch A', kind: 'switch' },
    FB: { x: 260, y: 242, label: 'FC switch B', kind: 'switch' },
    arr: { x: 440, y: 152, label: 'array · LUN 5', kind: 'storage' },
  },
  links: [['s1', 'FA'], ['s1', 'FB'], ['s2', 'FA'], ['s2', 'FB'], ['FA', 'arr'], ['FB', 'arr']],
  base: { status: up('Both fabrics up'), flows: [] },
  idle: 'Each server has one HBA port in fabric A and one in fabric B. The fabrics are never connected.',
  steps: [
    { t: 1800, who: 'FLOGI', msg: 'Every HBA port logs into its fabric (FLOGI) and gets a 24-bit FC ID. Ports are identified by their WWPN.', flows: [{ path: ['s1', 'FA'], tone: 'control', n: 1 }, { path: ['s1', 'FB'], tone: 'control', n: 1 }, { path: ['s2', 'FA'], tone: 'control', n: 1 }] },
    { t: 3800, who: 'zoning', msg: 'Zoning on the switches: srv1\u2019s WWPNs may only talk to the array\u2019s target ports.', flows: [{ path: ['s1', 'FA', 'arr'] }, { path: ['s1', 'FB', 'arr'] }] },
    { t: 5800, who: 'masking', msg: 'LUN masking on the array: LUN 5 is presented only to srv1\u2019s WWPNs, so srv2 cannot even see it.', nodes: { s2: 'ghost' } },
    { t: 7800, who: 'fabric A', tone: 'down', msg: 'Fabric A fails.', status: down('Fabric A down'), nodes: { FA: 'down' }, links: { 's1|FA': 'down', 's2|FA': 'down', 'FA|arr': 'down' }, flows: [{ path: ['s1', 'FB', 'arr'] }] },
    { t: 9800, who: 'MPIO', tone: 'up', msg: 'Multipath I/O carries on through fabric B. FC is lossless (buffer-to-buffer credits), which is why FCoE and RoCE need PFC on Ethernet.', status: up('I/O on fabric B'), flows: [{ path: ['s1', 'FB', 'arr'], n: 3, tone: 'up' }] },
  ],
  end: 12500,
};

/* ── Switch security ───────────────────────────────────────────────────── */
export const security = {
  id: 'security', tab: 'Switch security', concept: 'switch-security',
  question: 'How does an access switch stop rogue DHCP and ARP spoofing?',
  title: 'DHCP snooping, dynamic ARP inspection, port security',
  caption: 'Illustration of Layer 2 first-hop security features on an access switch.',
  nodes: {
    SW: { x: 260, y: 150, label: 'access sw', kind: 'switch' },
    dhcp: { x: 440, y: 60, label: 'DHCP server', kind: 'server' },
    gw: { x: 440, y: 240, label: 'gateway .1', kind: 'router' },
    h: { x: 80, y: 60, label: 'host', kind: 'host' },
    x: { x: 80, y: 240, label: 'attacker', kind: 'client' },
  },
  links: [['SW', 'dhcp', 'data', 'trusted'], ['SW', 'gw', 'data', 'trusted'], ['SW', 'h'], ['SW', 'x']],
  base: { status: up('Snooping on'), flows: [] },
  idle: 'Uplinks to the DHCP server and gateway are trusted; access ports are not.',
  steps: [
    { t: 1800, who: 'DHCP', msg: 'The host gets its lease from the real server. The switch records MAC, IP, VLAN and port in its binding table.', flows: [{ path: ['dhcp', 'SW', 'h'], tone: 'up' }], badges: { h: 'bound .23' } },
    { t: 3800, who: 'rogue', tone: 'down', msg: 'The attacker answers DHCP requests itself. Offers arriving on an untrusted port are dropped.', status: warn('Rogue offer blocked'), nodes: { x: 'down' }, flows: [{ path: ['x', 'SW'], tone: 'attack' }] },
    { t: 5800, who: 'DAI', tone: 'down', msg: 'It then sends gratuitous ARPs claiming to be the gateway. Dynamic ARP inspection checks them against the binding table and drops them.', flows: [{ path: ['x', 'SW'], tone: 'attack' }] },
    { t: 7800, who: 'port-security', tone: 'up', msg: 'Port security caps the MACs per port, and 802.1X keeps a port closed until the device authenticates.', status: up('Attacks contained'), links: { 'SW|x': 'off' } },
  ],
  end: 10500,
};

/* ── Facility: power, cooling, distance ────────────────────────────────── */
export const facility = {
  id: 'facility', tab: 'Power & cooling', concept: 'dc-fundamentals',
  question: 'What limits a datacenter before the network does?',
  title: 'Hot aisle / cold aisle, PUE and propagation delay',
  caption: 'Illustration. Blue = cold supply air, amber = hot exhaust. The numbers are examples, not a real site.',
  groups: [{ x: 150, y: 40, w: 220, h: 222, label: 'contained cold aisle', tone: 'traffic' }],
  nodes: {
    crah: { x: 60, y: 150, label: 'CRAH', kind: 'svc' },
    r1: { x: 200, y: 90, label: 'rack A1', kind: 'server' },
    r2: { x: 200, y: 210, label: 'rack A2', kind: 'server' },
    r3: { x: 320, y: 90, label: 'rack B1', kind: 'server' },
    r4: { x: 320, y: 210, label: 'rack B2', kind: 'server' },
    hot: { x: 455, y: 150, label: 'hot aisle', kind: 'host' },
    floor: { x: 260, y: 280, label: 'raised floor', kind: 'svc' },
  },
  links: [['crah', 'floor', 'mgmt'], ['floor', 'r1', 'mgmt'], ['floor', 'r3', 'mgmt'], ['r1', 'hot', 'mgmt'], ['r2', 'hot', 'mgmt'], ['r3', 'hot', 'mgmt'], ['r4', 'hot', 'mgmt'], ['hot', 'crah', 'mgmt']],
  base: { status: up('Running'), flows: [] },
  idle: 'Racks face each other across a contained cold aisle; their exhaust goes to the hot aisle.',
  steps: [
    { t: 1800, who: 'supply', msg: 'Cooling units push cold air under the raised floor into the contained cold aisle.', flows: [{ path: ['crah', 'floor', 'r1'], tone: 'traffic' }, { path: ['crah', 'floor', 'r3'], tone: 'traffic' }] },
    { t: 3800, who: 'servers', msg: 'Servers pull it front to back and exhaust hot air into the hot aisle, which returns to the cooling units. Containment stops the two from mixing.', flows: [{ path: ['crah', 'floor', 'r1'], tone: 'traffic' }, { path: ['crah', 'floor', 'r3'], tone: 'traffic' }, { path: ['r1', 'hot', 'crah'], tone: 'warn' }, { path: ['r4', 'hot', 'crah'], tone: 'warn' }] },
    { t: 5800, who: 'PUE', tone: 'warn', msg: 'PUE = total facility power ÷ IT power. 1.5 MW drawn for 1.0 MW of servers is a PUE of 1.5; hyperscalers run close to 1.1.', status: warn('PUE 1.5') },
    { t: 7800, who: 'density', msg: 'AI racks draw tens of kilowatts each, more than air can remove, which pushes sites to liquid cooling.', nodes: { r2: 'hot', r4: 'hot' } },
    { t: 9800, who: 'distance', msg: 'Light in fiber travels about 5 µs per km, so 1,000 km adds 10 ms round trip before any queuing. Physics sets the latency floor.', status: up('Design inputs set'), nodes: { r2: 'idle', r4: 'idle' } },
  ],
  end: 12500,
};

export const scenes = { ...moreScenes, facility, clos, switching, stp, mlag, fhrp, bgp, vxlan, slb, vmware, qos, san, security };
