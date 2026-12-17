// More concept animations, one per lecture idea that the core set did not cover.
// Same format as scenes.js (520 × 300 viewBox, cumulative steps). Illustrations.

const up = (label) => ({ label, tone: 'up' });
const warn = (label) => ({ label, tone: 'warn' });
const down = (label) => ({ label, tone: 'down' });

/* ── MPLS L3VPN ────────────────────────────────────────────────────────── */
export const mpls = {
  id: 'mpls', tab: 'MPLS VPN', concept: 'mpls-vpn',
  question: 'How can two customers use the same IP prefix over one provider network?',
  title: 'LDP labels, VRFs, RD/RT and the two-label stack',
  caption: 'Illustration of an MPLS L3VPN. Label values are examples. EVPN reuses this control-plane model for Ethernet.',
  nodes: {
    a1: { x: 40, y: 80, label: 'cust A', kind: 'host' },
    b1: { x: 40, y: 220, label: 'cust B', kind: 'host' },
    PE1: { x: 145, y: 150, label: 'PE1', kind: 'router', badgeBelow: true },
    P: { x: 260, y: 150, label: 'P (core)', kind: 'router' },
    PE2: { x: 375, y: 150, label: 'PE2', kind: 'router', badgeBelow: true },
    a2: { x: 480, y: 80, label: 'cust A', kind: 'host' },
    b2: { x: 480, y: 220, label: 'cust B', kind: 'host' },
  },
  links: [['a1', 'PE1'], ['b1', 'PE1'], ['PE1', 'P'], ['P', 'PE2'], ['PE2', 'a2'], ['PE2', 'b2']],
  base: { status: up('Core up'), flows: [] },
  idle: 'Customer A and customer B both use 10.10.0.0/16 at each of their sites.',
  steps: [
    { t: 1800, who: 'LDP', msg: 'Each router picks a local label for PE2\u2019s loopback and advertises it upstream with LDP, building a label-switched path PE1 → P → PE2.', flows: [{ path: ['PE2', 'P', 'PE1'], tone: 'control', n: 1 }], marks: [{ near: 'P', to: 'PE1', text: 'label 99', at: 0.5 }, { near: 'PE2', to: 'P', text: 'label 5', at: 0.5 }] },
    { t: 3800, who: 'VRF', msg: 'Each PE keeps the customers in separate VRFs. A route distinguisher (RD) makes the identical prefixes unique inside BGP.', badges: { PE1: 'VRF A · VRF B', PE2: 'VRF A · VRF B' } },
    { t: 5800, who: 'MP-BGP', msg: 'PE2 advertises customer A\u2019s prefix to PE1 over MP-BGP: RD 100:1, route target 100:1, next hop = its loopback, VPN label 30.', flows: [{ path: ['PE2', 'P', 'PE1'], tone: 'control', n: 1 }] },
    { t: 7800, who: 'push', tone: 'warn', msg: 'A packet from customer A gets two labels at PE1: inner VPN label 30 (which VRF), outer LDP label 99 (how to reach PE2).', status: warn('Labels pushed'), flows: [{ path: ['a1', 'PE1', 'P'], shape: 'frame', tone: 'warn' }] },
    { t: 9800, who: 'swap', msg: 'The core swaps only the outer label (99 → 5). It never reads the customer\u2019s IP header.', flows: [{ path: ['a1', 'PE1', 'P', 'PE2'], shape: 'frame', tone: 'warn' }] },
    { t: 11800, who: 'pop', tone: 'up', msg: 'PE2 pops the labels, uses VPN label 30 to pick VRF A, and delivers to customer A. Customer B\u2019s identical prefix never mixes in.', status: up('Delivered in VRF A'), flows: [{ path: ['a1', 'PE1', 'P', 'PE2'], shape: 'frame', tone: 'warn' }, { path: ['PE2', 'a2'], tone: 'up' }] },
    { t: 13800, who: 'EVPN', msg: 'EVPN keeps this model for Ethernet: BGP carries MACs and a tunnel ID, and the data rides MPLS labels, a VXLAN VNI or GRE.' },
  ],
  end: 16500,
};

/* ── The delay budget ──────────────────────────────────────────────────── */
export const delay = {
  id: 'delay', tab: 'Delay budget', concept: 'qos',
  question: 'Where does a packet\u2019s latency actually come from?',
  title: 'Serialization, propagation, processing, queuing',
  caption: 'Illustration. Per-hop switch latency is the order of magnitude quoted in class, not a measured value.',
  nodes: {
    srv: { x: 45, y: 160, label: 'server', kind: 'server' },
    T1: { x: 150, y: 160, label: 'ToR', kind: 'switch' },
    S: { x: 260, y: 160, label: 'spine', kind: 'switch' },
    T2: { x: 370, y: 160, label: 'ToR', kind: 'switch' },
    u: { x: 475, y: 160, label: 'user', kind: 'client' },
    x1: { x: 200, y: 265, label: 'other flows', kind: 'host' },
  },
  links: [['srv', 'T1'], ['T1', 'S'], ['S', 'T2'], ['T2', 'u', 'data', '100 Mb/s'], ['x1', 'S']],
  base: { status: up('Idle path'), flows: [] },
  idle: 'One 1500-byte packet (12,000 bits) crosses three switches.',
  steps: [
    { t: 1800, who: 'serialization', msg: 'Bits ÷ link rate: 12,000 bits take 15 ns at 800G but 0.12 ms at 100 Mb/s.', badges: { srv: '15 ns @ 800G', u: '0.12 ms @ 100M' }, flows: [{ path: ['srv', 'T1'], shape: 'frame' }] },
    { t: 3800, who: 'propagation', msg: 'About 5 µs per km of fiber. It is set by distance: faster gear doesn\u2019t shrink it, only moving closer does.', marks: [{ near: 'S', to: 'T2', text: '5 µs/km', at: 0.5 }], flows: [{ path: ['srv', 'T1', 'S', 'T2'], shape: 'frame' }] },
    { t: 5800, who: 'processing', msg: 'Every switch adds forwarding latency, hundreds of nanoseconds per hop, so total delay grows with hop count.', badges: { srv: '15 ns @ 800G', u: '0.12 ms @ 100M', T1: '~0.6 µs', S: '~0.6 µs', T2: '~0.6 µs' } },
    { t: 7800, who: 'queuing', tone: 'warn', msg: 'Queuing is the variable part: other flows ahead of you at a busy port add delay and jitter. It is the only part QoS can manage.', status: warn('Queue at spine'), nodes: { S: 'hot' }, flows: [{ path: ['srv', 'T1', 'S', 'T2', 'u'], shape: 'frame' }, { path: ['x1', 'S', 'T2'], tone: 'warn', n: 3 }] },
    { t: 9800, who: 'shaping', tone: 'up', msg: 'A 100G burst toward a 100 Mb/s user overflows the edge buffer. Shaping spreads the same bits over time, so nothing drops.', status: up('Shaped'), nodes: { S: 'idle', T2: 'ok' }, flows: [{ path: ['srv', 'T1', 'S', 'T2', 'u'], n: 1, speed: 0.6 }] },
    { t: 11800, who: 'design', msg: 'Equal hop counts matter: packet spraying only works if every path has the same delay, which a symmetric Clos gives you.' },
  ],
  end: 14500,
};

/* ── TCP global synchronization vs WRED/ECN ────────────────────────────── */
const tcp = ['t1', 't2', 't3'];
export const tcpsync = {
  id: 'tcpsync', tab: 'Global sync vs WRED', concept: 'qos',
  question: 'Why does tail drop waste bandwidth, and how does WRED fix it?',
  title: 'TCP global synchronization',
  caption: 'Illustration of three TCP senders sharing one bottleneck queue.',
  nodes: {
    t1: { x: 60, y: 60, label: 'tcp-1', kind: 'server' },
    t2: { x: 60, y: 150, label: 'tcp-2', kind: 'server' },
    t3: { x: 60, y: 240, label: 'tcp-3', kind: 'server' },
    SW: { x: 270, y: 150, label: 'bottleneck', kind: 'switch' },
    r: { x: 460, y: 150, label: 'receiver', kind: 'server' },
  },
  links: [...tcp.map((t) => [t, 'SW']), ['SW', 'r']],
  base: { status: up('Windows growing'), flows: tcp.map((t) => ({ path: [t, 'SW', 'r'], n: 2 })), badges: { t1: 'cwnd ↑', t2: 'cwnd ↑', t3: 'cwnd ↑' } },
  idle: 'Each sender grows its congestion window until it sees a loss.',
  steps: [
    { t: 1800, who: 'tail drop', tone: 'down', msg: 'The queue fills. Tail drop discards arrivals from all three flows at the same moment.', status: down('Tail drop'), nodes: { SW: 'hot' }, flows: tcp.map((t) => ({ path: [t, 'SW'], tone: 'attack', n: 1 })) },
    { t: 3800, who: 'global sync', tone: 'warn', msg: 'All three halve their windows together and the link goes underused. They ramp back in lockstep and overflow again.', status: warn('Lockstep sawtooth'), badges: { t1: { text: 'cwnd ÷2', tone: 'down' }, t2: { text: 'cwnd ÷2', tone: 'down' }, t3: { text: 'cwnd ÷2', tone: 'down' } }, links: { 'SW|r': 'off' }, flows: tcp.map((t) => ({ path: [t, 'SW', 'r'], n: 1 })) },
    { t: 5800, who: 'WRED', tone: 'up', msg: 'WRED drops at random once the average queue passes the min threshold, so one flow backs off at a time while the others keep the link full.', status: up('Link stays full'), nodes: { SW: 'ok' }, links: { 'SW|r': 'up' }, badges: { t1: 'cwnd ↑', t2: { text: 'cwnd ÷2', tone: 'down' }, t3: 'cwnd ↑' }, flows: [{ path: ['t1', 'SW', 'r'], n: 2 }, { path: ['t2', 'SW'], tone: 'attack', n: 1 }, { path: ['t3', 'SW', 'r'], n: 2 }] },
    { t: 7800, who: 'ECN', tone: 'up', msg: 'With ECN, the same thresholds mark packets instead of dropping them. The receiver echoes the mark and the sender slows without a loss.', marks: [{ near: 'SW', to: 'r', text: 'ECN', tone: 'warn', at: 0.4 }], flows: tcp.map((t) => ({ path: [t, 'SW', 'r'], n: 2 })) },
    { t: 9800, who: 'lesson', msg: 'Hash polarization is the ECMP version of the same lesson: identical decisions everywhere create hot spots.' },
  ],
  end: 12500,
};

/* ── Two-rate policing ─────────────────────────────────────────────────── */
export const policer = {
  id: 'policer', tab: 'Policing & marking', concept: 'qos',
  question: 'How does a provider enforce a committed rate without hurting conforming traffic?',
  title: 'Two-rate, three-color policer (CIR / PIR)',
  caption: 'Illustration. Green = conform, amber = exceed (re-marked), red = violate (dropped).',
  nodes: {
    src: { x: 50, y: 140, label: 'customer', kind: 'server' },
    pol: { x: 190, y: 140, label: 'policer', kind: 'router' },
    core: { x: 340, y: 140, label: 'core', kind: 'switch' },
    dst: { x: 470, y: 140, label: 'dest', kind: 'server' },
    bin: { x: 190, y: 262, label: 'dropped', kind: 'svc' },
  },
  links: [['src', 'pol'], ['pol', 'core'], ['core', 'dst'], ['pol', 'bin', 'mgmt']],
  base: { status: up('Under CIR'), flows: [], badges: { pol: 'CIR 10M · PIR 20M' } },
  idle: 'The contract: 10 Mb/s committed (CIR), bursts up to 20 Mb/s peak (PIR).',
  steps: [
    { t: 1800, who: 'buckets', msg: 'The policer keeps two token buckets, CIR and PIR, each refilled at its own rate. A packet needs tokens to pass.' },
    { t: 3800, who: 'conform', tone: 'up', msg: 'Traffic within CIR finds tokens in both buckets: it conforms and is forwarded unchanged (green).', flows: [{ path: ['src', 'pol', 'core', 'dst'], tone: 'up' }] },
    { t: 5800, who: 'exceed', tone: 'warn', msg: 'Between CIR and PIR it exceeds: still forwarded, but re-marked to a higher drop precedence (e.g. AF41 → AF43).', status: warn('Bursting'), flows: [{ path: ['src', 'pol', 'core', 'dst'], tone: 'up' }, { path: ['src', 'pol', 'core', 'dst'], tone: 'warn', n: 1 }] },
    { t: 7800, who: 'violate', tone: 'down', msg: 'Above PIR it violates and is dropped right away.', status: down('Over PIR'), flows: [{ path: ['src', 'pol', 'core', 'dst'], tone: 'up' }, { path: ['src', 'pol', 'core', 'dst'], tone: 'warn', n: 1 }, { path: ['src', 'pol', 'bin'], tone: 'attack', n: 2 }] },
    { t: 9800, who: 'downstream', msg: 'At a congested hop, WRED drops (or ECN-marks) the re-marked amber packets before any green ones.', nodes: { core: 'hot' }, flows: [{ path: ['src', 'pol', 'core', 'dst'], tone: 'up' }, { path: ['src', 'pol', 'core'], tone: 'warn', n: 1 }] },
    { t: 11800, who: 'shaping', msg: 'A policer drops or re-marks at once; a shaper queues the excess and sends it later, trading loss for delay.', status: up('Contract enforced'), nodes: { core: 'idle' } },
    { t: 13800, who: 'DS field', msg: 'The marks live in the IP DS byte: six DSCP bits (AF43 = 100110) and two ECN bits that switches flip to signal congestion.' },
  ],
  end: 16500,
};

/* ── Overlay with a mapping database (no ARP flooding) ─────────────────── */
export const overlaydb = {
  id: 'overlaydb', tab: 'Mapping database', concept: 'vm-networking',
  question: 'How do cloud networks deliver VM traffic without ARP flooding?',
  title: 'Virtual MAC → host IP, from a controller',
  caption: 'Illustration of the approach used by VMware NSX and Google Andromeda (Hoverboard gateways).',
  nodes: {
    ctrl: { x: 260, y: 32, label: 'controller', kind: 'ctrl' },
    vs1: { x: 95, y: 160, label: 'host1 vSwitch', kind: 'svc', badgeBelow: true },
    gw: { x: 260, y: 160, label: 'gateway', kind: 'svc' },
    vs2: { x: 430, y: 95, label: 'host2 vSwitch', kind: 'svc' },
    vs3: { x: 430, y: 235, label: 'host3 vSwitch', kind: 'svc', badgeBelow: true },
    vmA: { x: 95, y: 265, label: 'VM-A', kind: 'host' },
  },
  links: [['ctrl', 'vs1', 'ctrl'], ['ctrl', 'gw', 'ctrl'], ['vs1', 'gw'], ['gw', 'vs2'], ['gw', 'vs3'], ['vs1', 'vs2', 'ctrl'], ['vs1', 'vs3', 'ctrl'], ['vmA', 'vs1']],
  base: { status: up('Database in sync'), flows: [], badges: { vs2: 'VM-Z' }, links: { 'vs1|vs2': 'off', 'vs1|vs3': 'hidden' } },
  idle: 'Three hypervisors on a routed fabric. VM-Z lives on host2.',
  steps: [
    { t: 1800, who: 'ARP', msg: 'VM-A ARPs for VM-Z. host1\u2019s vSwitch answers locally from the controller\u2019s database (virtual MAC → host IP). Nothing floods.', badges: { vs2: 'VM-Z', vs1: 'ARP answered' }, flows: [{ path: ['vmA', 'vs1'], n: 1 }] },
    { t: 3800, who: 'gateway', msg: 'host1 has no direct entry yet, so the first packets go through a gateway that knows every mapping (Hoverboard in Andromeda).', flows: [{ path: ['vmA', 'vs1', 'gw', 'vs2'] }] },
    { t: 5800, who: 'program', tone: 'up', msg: 'The controller pushes a direct entry to host1. The flow moves to a host-to-host tunnel.', links: { 'vs1|vs2': 'up' }, flows: [{ path: ['vmA', 'vs1', 'vs2'], tone: 'up' }, { path: ['ctrl', 'vs1'], tone: 'control', n: 1 }] },
    { t: 7800, who: 'layers', msg: 'On an EVPN fabric that tunnel rides inside the ToR-to-ToR VXLAN tunnel: two encapsulations, around 100 bytes of headers.' },
    { t: 9800, who: 'vMotion', tone: 'warn', msg: 'VM-Z moves to host3. The database updates and host1 gets the new entry.', status: warn('VM moved'), badges: { vs2: null, vs3: 'VM-Z', vs1: null }, links: { 'vs1|vs2': 'off', 'vs1|vs3': 'up' }, flows: [{ path: ['ctrl', 'vs1'], tone: 'control', n: 1 }] },
    { t: 11800, who: 'result', tone: 'up', msg: 'The next packet follows the new tunnel. No flooding, no MAC relearning in the fabric.', status: up('Database in sync'), flows: [{ path: ['vmA', 'vs1', 'vs3'], tone: 'up' }] },
  ],
  end: 14500,
};

/* ── Two-site, failure-proof practical ─────────────────────────────────── */
export const twosite = {
  id: 'twosite', tab: 'Two-site DC', concept: 'vm-networking',
  question: 'Can a download survive a host failure and a gateway failure?',
  title: 'Two-site VMware datacenter (the practical)',
  caption: 'Illustration of the practical\u2019s goals as briefed in class. My actual build was one EVPN fabric with two MLAG border pairs (see the practical).',
  groups: [{ x: 70, y: 66, w: 150, h: 222, label: 'site A', tone: 'plain' }, { x: 300, y: 66, w: 150, h: 222, label: 'site B', tone: 'plain' }],
  nodes: {
    c: { x: 50, y: 26, label: 'client', kind: 'client' },
    isp: { x: 260, y: 26, label: 'ISP', kind: 'router' },
    gA: { x: 145, y: 100, label: 'gw-A', kind: 'router' },
    gB: { x: 375, y: 100, label: 'gw-B', kind: 'router' },
    mA: { x: 145, y: 170, label: 'MLAG A', kind: 'switch' },
    mB: { x: 375, y: 170, label: 'MLAG B', kind: 'switch' },
    lb: { x: 260, y: 215, label: 'SLB', kind: 'lb' },
    eA: { x: 145, y: 258, label: 'ESXi A', kind: 'server' },
    eB: { x: 375, y: 258, label: 'ESXi B', kind: 'server' },
  },
  links: [['c', 'isp'], ['isp', 'gA'], ['isp', 'gB'], ['gA', 'mA'], ['gB', 'mB'], ['mA', 'mB', 'peer', 'L2 DCI'], ['mA', 'lb'], ['mB', 'lb'], ['mA', 'eA'], ['mB', 'eB']],
  base: { status: up('Both sites up'), flows: [] },
  idle: 'Each site: ESXi hosts dual-homed to an MLAG pair, a load balancer, redundant gateways, ECMP to the ISP.',
  steps: [
    { t: 1800, who: 'download', msg: 'A client starts a long FTP download from a VM on ESXi A, through the ISP, gw-A and site A\u2019s fabric.', badges: { c: '50%' }, flows: [{ path: ['c', 'isp', 'gA', 'mA', 'eA'] }, { path: ['lb', 'mA', 'eA'], tone: 'control', n: 1 }] },
    { t: 3800, who: 'ESXi A', tone: 'down', msg: 'ESXi A fails. A fault-tolerant standby copy of the VM on ESXi B takes over with the same IP and MAC, and a gratuitous ARP repoints the fabric.', status: warn('Host failover'), nodes: { eA: 'down' }, links: { 'mA|eA': 'down' }, flows: [{ path: ['c', 'isp', 'gA', 'mA', 'mB', 'eB'] }] },
    { t: 5800, who: 'download', tone: 'up', msg: 'The download carries on from 51% instead of restarting, because the TCP session never saw a new address.', badges: { c: '51%' }, nodes: { eB: 'ok' } },
    { t: 7800, who: 'gw-A', tone: 'down', msg: 'gw-A loses its inside links. Interface tracking hands the gateway to gw-B, and gw-A withdraws the DC prefix so the ISP stops sending traffic into a black hole.', status: warn('Gateway failover'), nodes: { gA: 'down' }, links: { 'gA|mA': 'down', 'isp|gA': 'off' }, flows: [{ path: ['c', 'isp', 'gB', 'mB', 'eB'], tone: 'up' }] },
    { t: 9800, who: 'why L2', msg: 'Live migration keeps the VM\u2019s IP, so its subnet has to exist at both sites: a stretched VLAN or an L2 overlay.', status: up('Still serving') },
    { t: 11800, who: 'at scale', msg: 'Hyperscalers like Google\u2019s Jupiter put Internet gateways at the ToR, the spine or an edge pod, and hosts route with ECMP instead of FHRP.' },
  ],
  end: 14500,
};

import { ecmp } from '../ai/fabric';
export const moreScenes = { ecmp, mpls, delay, tcpsync, policer, overlaydb, twosite };
