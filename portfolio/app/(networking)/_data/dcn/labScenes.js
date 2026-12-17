// Hand-tuned replays per lab, keyed by slug. Node ids come from each lab's
// topology (content/dcn/labs/<slug>.json); lib/labScene.js maps their positions.
// Anything not set here falls back to the lab's own topology and steps.

const up = (label) => ({ label, tone: 'up' });
const warn = (label) => ({ label, tone: 'warn' });
const down = (label) => ({ label, tone: 'down' });
const at = (i) => 2200 * (i + 1);
const steps = (list) => list.map((s, i) => ({ t: at(i), ...s }));

export const labScenes = {
  'lab-0-review': {
    steps: steps([
      { who: 'eBGP', msg: 'R1 advertises its prefixes to R2 and R3 over directly connected eBGP sessions.', flows: [{ path: ['r1', 'r2'], tone: 'control', n: 1 }, { path: ['r1', 'r3'], tone: 'control', n: 1 }] },
      { who: 'iBGP', tone: 'down', msg: 'R2 passes the route to R3 over iBGP between loopbacks. Without next-hop-self the next hop is unreachable and the route sits unused.', status: down('Next hop unreachable'), badges: { r3: { text: 'NH ✗', tone: 'down' } }, flows: [{ path: ['r2', 'r3'], tone: 'control', n: 1 }] },
      { who: 'next-hop-self', tone: 'up', msg: 'With next-hop-self on R2 the route installs.', status: up('Route installed'), badges: { r3: { text: 'NH ✓', tone: 'up' } } },
      { who: 'ECMP', tone: 'up', msg: 'With maximum-paths 2, traffic from R1 toward R9 splits over R2 and R3.', flows: [{ path: ['r1', 'r2', 'as4567', 'r8', 'r9'] }, { path: ['r1', 'r3', 'as4567', 'r8', 'r9'] }], badges: { r3: null } },
      { who: 'multihop', msg: 'R5 and R9 peer with multihop eBGP across R8, which only forwards IP and runs no BGP at all.', links: { 'as4567|r9': 'changed' }, flows: [{ path: ['r1', 'r2', 'as4567', 'r8', 'r9'] }, { path: ['r1', 'r3', 'as4567', 'r8', 'r9'] }, { path: ['as4567', 'r8', 'r9'], tone: 'control', n: 1 }] },
      { who: 'MED', tone: 'warn', msg: 'A lower MED on R2\u2019s advertisement makes it preferred, and all traffic collapses onto one path.', status: warn('One path (MED)'), links: { 'r1|r3': 'off', 'r3|as4567': 'off' }, flows: [{ path: ['r1', 'r2', 'as4567', 'r8', 'r9'], n: 3 }] },
      { who: 'restore', tone: 'up', msg: 'Removing the MED difference brings both paths back.', status: up('ECMP'), links: { 'r1|r3': 'up', 'r3|as4567': 'up' }, flows: [{ path: ['r1', 'r2', 'as4567', 'r8', 'r9'] }, { path: ['r1', 'r3', 'as4567', 'r8', 'r9'] }] },
    ]),
  },

  'lab-1-switching': {
    steps: steps([
      { who: 'trunk', msg: 'Po1 trunks VLANs between SW1 and SW2. Tagged frames carry an 802.1Q tag; native VLAN 35 crosses untagged.', flows: [{ path: ['sw1', 'sw2'], shape: 'frame' }, { path: ['sw2', 'sw1'], shape: 'frame', tone: 'warn', n: 1 }] },
      { who: 'root', msg: 'Bridge priorities make SW1 the root for VLAN 31 and SW2 the root for VLAN 32.', badges: { sw1: 'root V31', sw2: 'root V32' } },
      { who: 'VLAN 31', tone: 'warn', msg: 'For VLAN 31, links that would close a loop are blocked (alternate/discarding), leaving a tree rooted at SW1.', status: warn('Redundant links blocked'), links: { 'sw2|sw3': 'off', 'sw2|sw4': 'off', 'sw3|sw4': 'off' }, flows: [{ path: ['host', 'sw4', 'sw1', 'sw3'] }] },
      { who: 'MST', msg: 'MST maps VLAN groups to two instances with different roots, so both core switches carry traffic.', links: { 'sw2|sw4': 'changed' }, flows: [{ path: ['host', 'sw4', 'sw1'] }, { path: ['host', 'sw4', 'sw2'], tone: 'warn' }] },
      { who: 'cost', msg: 'Raising Po1\u2019s port cost moves SW2\u2019s root port for VLAN 31 from Po1 to Po5 via SW4.', links: { 'sw1|sw2': 'off', 'sw2|sw4': 'changed' }, flows: [{ path: ['sw2', 'sw4', 'sw1'] }] },
      { who: 'failure', tone: 'down', msg: 'Shutting Po2 cuts SW3 off from the root, and rapid spanning tree unblocks an alternate port within a second.', status: down('Po2 down'), links: { 'sw1|sw3': 'down', 'sw3|sw4': 'changed' }, flows: [{ path: ['sw3', 'sw4', 'sw1'] }] },
      { who: 'converged', tone: 'up', msg: 'The tree is whole again on the new path.', status: up('Reconverged') },
    ]),
  },

  'lab-2-mlag': {
    nodes: {
      asw6: { x: 95, y: 70, label: 'ASW6', kind: 'switch' },
      asw8: { x: 275, y: 70, label: 'ASW8', kind: 'switch' },
      asw7: { x: 185, y: 172, label: 'ASW7', kind: 'switch' },
      esxi1: { x: 70, y: 262, label: 'ESXi 1 VM', kind: 'host' },
      esxi4: { x: 300, y: 262, label: 'ESXi 4 VM', kind: 'host' },
      n18: { x: 385, y: 95, label: 'vPC-A', kind: 'switch' },
      n19: { x: 470, y: 95, label: 'vPC-B', kind: 'switch' },
      n20: { x: 428, y: 205, label: 'Nexus client', kind: 'switch' },
    },
    links: [['asw6', 'asw8', 'peer', 'peer-link'], ['asw6', 'asw7', 'data'], ['asw8', 'asw7', 'data'], ['asw6', 'esxi1', 'data'], ['asw8', 'esxi4', 'data'],
      ['n18', 'n19', 'peer'], ['n18', 'n20', 'data'], ['n19', 'n20', 'data']],
    steps: steps([
      { who: 'Po20', msg: 'ASW7 bundles its two uplinks into Po20. ASW6 and ASW8 answer as one LACP partner, so the hash uses both links.', badges: { asw7: 'Po20' }, flows: [{ path: ['asw7', 'asw6', 'esxi1'] }, { path: ['asw7', 'asw8', 'esxi4'] }] },
      { who: 'peer-link', msg: 'The MLAG peers sync MAC tables and heartbeat over the peer-link (VLAN 4094).', badges: { asw6: 'MLAG active', asw8: 'MLAG active' }, flows: [{ path: ['asw7', 'asw6', 'esxi1'] }, { path: ['asw7', 'asw8', 'esxi4'] }, { path: ['asw6', 'asw8'], tone: 'control', n: 1 }, { path: ['asw8', 'asw6'], tone: 'control', n: 1 }] },
      { who: 'cut', tone: 'down', msg: 'The peer-link is cut. MLAG goes inactive, ASW6\u2019s side of Po20 drops out and traffic shifts to ASW8.', status: down('Peer-link down'), links: { 'asw6|asw8': 'down', 'asw6|asw7': 'off' }, badges: { asw6: { text: 'inactive', tone: 'down' }, asw8: 'standalone' }, flows: [{ path: ['asw7', 'asw8', 'esxi4'], n: 3 }] },
      { who: 'restore', tone: 'up', msg: 'The cable comes back: the peers resync state and Po20 uses both links again.', status: up('MLAG active'), links: { 'asw6|asw8': 'up', 'asw6|asw7': 'up' }, badges: { asw6: 'MLAG active', asw8: 'MLAG active' }, flows: [{ path: ['asw7', 'asw6', 'esxi1'] }, { path: ['asw7', 'asw8', 'esxi4'] }, { path: ['asw6', 'asw8'], tone: 'control', n: 3 }] },
      { who: 'vPC', tone: 'warn', msg: 'Same test on the Nexus vPC pair: with the peer-link and keepalive gone, both peers briefly claim primary (dual-active).', status: warn('Split brain'), links: { 'n18|n19': 'down' }, badges: { n18: { text: 'primary', tone: 'warn' }, n19: { text: 'primary', tone: 'warn' } }, flows: [{ path: ['n20', 'n18'] }, { path: ['n20', 'n19'] }] },
      { who: 'converge', tone: 'up', msg: 'The peer-keepalive breaks the tie: the secondary suspends its vPC ports and the primary carries traffic.', status: up('One primary'), links: { 'n18|n19': 'up', 'n19|n20': 'off' }, badges: { n18: 'primary', n19: 'secondary' }, flows: [{ path: ['n20', 'n18'], n: 3 }] },
    ]),
  },

  'lab-3-fhrp': {
    steps: steps([
      { who: 'HSRP', msg: 'Three HSRP groups share the clients across routers: R4 is active for .1, R9 for .254 and R5 for .253.', badges: { r4: 'active .1', r9: 'active .254', r5: 'active .253' }, flows: [{ path: ['pcs', 'sw', 'r4', 'isp'] }, { path: ['pcs', 'sw', 'r9', 'isp'] }, { path: ['pcs', 'sw', 'r5', 'isp'] }] },
      { who: 'track', tone: 'down', msg: 'R4\u2019s uplink is shut. Interface tracking lowers its priority by 25 and R9 takes over .1.', status: down('R4 uplink down'), nodes: { r4: 'down' }, links: { 'isp|r4': 'down', 'r4|sw': 'off' }, badges: { r4: { text: 'prio −25', tone: 'down' }, r9: 'active .1 .254' }, flows: [{ path: ['pcs', 'sw', 'r9', 'isp'], n: 3 }, { path: ['pcs', 'sw', 'r5', 'isp'] }] },
      { who: 'preempt', tone: 'up', msg: 'The uplink returns, and after a 20 s preempt delay R4 takes .1 back.', status: up('Preempted'), nodes: { r4: 'ok' }, links: { 'isp|r4': 'up', 'r4|sw': 'up' }, badges: { r4: 'active .1', r9: 'active .254' }, flows: [{ path: ['pcs', 'sw', 'r4', 'isp'] }, { path: ['pcs', 'sw', 'r9', 'isp'] }, { path: ['pcs', 'sw', 'r5', 'isp'] }] },
      { who: 'GLBP', msg: 'GLBP: one virtual IP, but the AVG answers ARPs with a different virtual MAC each time, so clients spread over all four routers by weight.', nodes: { r4: 'idle' }, badges: { r4: 'vMAC 1', r9: 'vMAC 2', r5: 'vMAC 3', r8: 'vMAC 4' }, flows: ['r4', 'r9', 'r5', 'r8'].map((r) => ({ path: ['pcs', 'sw', r, 'isp'], n: 1 })) },
      { who: 'SLB', msg: 'Server load balancing on the router: requests to the virtual FTP address are spread 30/50/20 across the real servers.', badges: { r4: null, r9: null, r5: null, r8: null, ftp: 'weights 30/50/20' }, flows: [{ path: ['pcs', 'sw', 'ftp'], tone: 'up', n: 3 }] },
    ]),
  },

  'lab-4-bgp-lb': {
    caption: 'Animated from the lab handout. My own work for this lab is not in the files, so this shows the design, not my results.',
    steps: steps([
      { who: 'originate', msg: 'R31 and R32 originate their prefixes, and eBGP carries them up to the aggregation and spine tiers.', flows: [{ path: ['r31', 'agg', 'spine'], tone: 'control', n: 1 }, { path: ['r32', 'agg', 'spine'], tone: 'control', n: 1 }] },
      { who: 'iBGP', msg: 'The spine passes them down to R23/R24, which reach R33/R34 over iBGP sessions built on OSPF loopback reachability.', flows: [{ path: ['spine', 'r23', 'r33'], tone: 'control', n: 1 }, { path: ['spine', 'r24', 'r34'], tone: 'control', n: 1 }] },
      { who: 'ECMP', tone: 'up', msg: 'Traffic from R31 toward R33 spreads over both equal-cost paths.', flows: [{ path: ['r31', 'agg', 'spine', 'r23', 'r33'] }, { path: ['r31', 'agg', 'spine', 'r24', 'r33'] }] },
      { who: 'failure', tone: 'down', msg: 'The R23–R33 link fails and traffic shifts to the R24 path.', status: down('R23–R33 down'), links: { 'r23|r33': 'down' }, flows: [{ path: ['r31', 'agg', 'spine', 'r24', 'r33'], n: 3 }] },
      { who: 'prepend', msg: 'Prepending the AS path on one exit makes it look longer, steering inbound traffic to the other.', status: up('Inbound steered'), links: { 'r23|r33': 'up' }, badges: { r23: 'AS-path +2' }, flows: [{ path: ['r33', 'r24', 'spine'], n: 2 }] },
    ]),
  },

  'lab-5-vmware-lb': {
    steps: steps([
      { who: 'VIP', msg: 'Clients send HTTP to the virtual IP on the load balancer (a VM on ESXi 1).', flows: [{ path: ['pcs', 'psw', 'esxi1', 'slb1'] }] },
      { who: 'NAT', msg: 'SLB1 picks a real server by weight (1/2/3) and rewrites the destination. The reply comes back through SLB1.', badges: { slb1: 'weights 1/2/3' }, flows: [{ path: ['pcs', 'psw', 'esxi1', 'slb1', 'esxi1', 'vms'] }, { path: ['vms', 'esxi1', 'slb1'], tone: 'up', n: 1 }] },
      { who: 'DSR', tone: 'up', msg: 'Direct server return: the VMs also own the VIP, so they reply straight to the client and skip the load balancer.', status: up('DSR'), flows: [{ path: ['pcs', 'psw', 'esxi1', 'slb1', 'esxi1', 'vms'], n: 1 }, { path: ['vms', 'esxi1', 'psw', 'pcs'], tone: 'up' }] },
      { who: 'NIC team', tone: 'warn', msg: 'One of the three teamed uplinks to the switches is cut. Traffic carries on over the other two.', status: warn('2 of 3 NICs'), links: { 'psw|esxi1': 'changed' }, marks: [{ near: 'psw', to: 'esxi1', text: '1 NIC down', tone: 'down', at: 0.5 }] },
      { who: 'host down', tone: 'down', msg: 'ESXi 1 is powered off. The fault-tolerant secondary on ESXi 2/3 takes over the VM, using the shared NFS datastore on the NAS.', status: down('ESXi 1 off'), nodes: { esxi1: 'down', esxi3: 'ok' }, links: { 'psw|esxi1': 'down', 'esxi1|nas': 'off', 'esxi1|vms': 'off', 'esxi1|esxi3': 'off', 'slb1|esxi1': 'off' }, marks: [], flows: [{ path: ['pcs', 'psw', 'esxi3'] }, { path: ['esxi3', 'nas'], tone: 'control', n: 1 }] },
      { who: 'result', tone: 'up', msg: 'Pings to the VM keep answering through the failover.', status: up('VM still up'), badges: { esxi3: 'FT primary' } },
    ]),
  },

  'lab-7-qos1': {
    steps: steps([
      { who: 'mark', msg: 'Company A\u2019s branches mark traffic by class, and R1 maps the marks to DSCP at the trust boundary.', badges: { r1: 'mark DSCP' }, flows: [{ path: ['ab1', 'r1'], tone: 'warn' }, { path: ['ab2', 'r1'] }] },
      { who: 'queue', msg: 'On the 2 Mb/s serial link, routing and mission-critical traffic get strict-priority queues and the rest share by weight.', badges: { r1: 'LLQ + CBWFQ' }, links: { 'r1|r4': 'changed' }, flows: [{ path: ['ab1', 'r1', 'r4'], tone: 'warn' }, { path: ['ab2', 'r1', 'r4'] }] },
      { who: 'ISP classes', msg: 'The ISP edge re-marks into its four classes, and the core queues them 50/25/20/5.', badges: { r4: 're-mark ×4', r8: '50/25/20/5', r9: '50/25/20/5' }, flows: [{ path: ['ab1', 'r1', 'r4', 'r8', 'r9', 'r5', 'r7', 'bb1'], tone: 'warn' }, { path: ['ab2', 'r1', 'r4', 'r8', 'r9', 'r5', 'r7', 'bb2'] }] },
      { who: 'BGP community', msg: 'R1\u2019s server route reaches R7 tagged with a BGP community. R7 maps it to a qos-group and restores Company A\u2019s original DSCP.', badges: { r7: 'community → DSCP' }, flows: [{ path: ['r1', 'r4', 'r8', 'r9', 'r5', 'r7'], tone: 'control', n: 1 }] },
      { who: 'congestion', tone: 'warn', msg: 'When the serial link congests, WRED drops scavenger traffic first while priority traffic keeps flowing.', status: warn('Serial link full'), nodes: { r1: 'hot' }, flows: [{ path: ['ab1', 'r1', 'r4', 'r8'], tone: 'warn' }, { path: ['ab2', 'r1'], tone: 'attack', n: 2 }] },
    ]),
  },

  'lab-8-qos2': {
    steps: steps([
      { who: 'shape', msg: 'R1 shapes each of seven classes to its CIR with Bc/Be bursts, smoothing traffic before the serial link.', badges: { r1: 'shape CIR/Bc/Be' }, flows: [{ path: ['bldg', 'r1', 'r4'], speed: 0.6 }] },
      { who: 'police', tone: 'warn', msg: 'R4, the provider edge, polices into the ISP\u2019s four classes: excess is dropped at the edge, not in the core.', status: warn('Policing at PE'), badges: { r4: 'police ×4' }, flows: [{ path: ['bldg', 'r1', 'r4', 'r8'] }, { path: ['bldg', 'r1', 'r4'], tone: 'attack', n: 1 }] },
      { who: 'PVCs', msg: 'Across Frame Relay, small high-priority packets ride the protected PVC and bulk traffic the data PVC.', flows: [{ path: ['r4', 'r8', 'r16', 'r17', 'r9', 'r5', 'r7'], tone: 'up' }, { path: ['r4', 'r8', 'r16', 'r17', 'r9', 'r5', 'r7'], shape: 'frame', n: 1 }] },
      { who: 'LFI', msg: 'Link fragmentation and interleaving splits a large bulk frame into 256-byte pieces so a mission-critical packet can slip in between.', links: { 'r16|r17': 'changed' }, flows: [{ path: ['r8', 'r16', 'r17', 'r9'], shape: 'frame', n: 4 }, { path: ['r8', 'r16', 'r17', 'r9'], tone: 'up', n: 1 }] },
      { who: 'BECN', tone: 'warn', msg: 'Congestion at R16 sets BECN on frames heading back, and R8 drops the bulk rate toward 80 kb/s.', status: warn('Adapting'), nodes: { r16: 'hot' }, badges: { r8: 'BECN → 80 kb/s' }, flows: [{ path: ['r16', 'r8'], tone: 'control', n: 1 }, { path: ['r8', 'r16', 'r17', 'r9'], speed: 0.6, n: 1 }] },
    ]),
  },

  'midterm-practical': {
    caption: 'Animated from my sanitized configs and the practical brief. Simplified: one box stands for each pair or group of devices.',
    steps: steps([
      { who: 'download', msg: 'A client downloads a large file from the FTP virtual IP: in through ISP1, the border pair and SLB1, down the fabric to a VM; the reply returns directly (DSR).', badges: { client: '30%' }, flows: [{ path: ['client', 'isp1', 'bdrb', 'slb1'] }, { path: ['slb1', 'bdrb', 'spines', 'leaf', 'esxi'] }, { path: ['esxi', 'leaf', 'spines', 'bdrb', 'isp1', 'client'], tone: 'up', n: 1 }] },
      { who: 'BFD', tone: 'down', msg: 'The client\u2019s uplink to ISP1 fails. BFD (500 ms) detects it and BGP moves traffic to ISP2 and the other border pair.', status: down('ISP1 path down'), links: { 'client|isp1': 'down' }, flows: [{ path: ['client', 'isp2', 'bdra', 'spines', 'bdrb', 'slb1'] }, { path: ['slb1', 'bdrb', 'spines', 'leaf', 'esxi'] }] },
      { who: 'SLB HA', tone: 'down', msg: 'SLB1 is powered off. SLB2 takes over the virtual IP, using the state synced over VLAN 3998.', status: warn('SLB failover'), nodes: { slb1: 'down', slb2: 'ok' }, links: { 'bdrb|slb1': 'off', 'slb1|slb2': 'off' }, flows: [{ path: ['client', 'isp2', 'bdra', 'slb2'] }, { path: ['slb2', 'bdra', 'spines', 'leaf', 'esxi'] }] },
      { who: 'host', tone: 'down', msg: 'The ESXi host running the FTP VM is powered off. Its fault-tolerant secondary takes over and a gratuitous ARP refreshes the fabric.', badges: { esxi: { text: 'FT secondary', tone: 'warn' } }, nodes: { esxi: 'changed' }, flows: [{ path: ['client', 'isp2', 'bdra', 'slb2'] }, { path: ['slb2', 'bdra', 'spines', 'leaf', 'esxi'] }, { path: ['esxi', 'leaf', 'spines'], tone: 'control', n: 1 }] },
      { who: 'result', tone: 'up', msg: 'The same transfer keeps going through all three failures, on storage shared from the NAS.', status: up('Still downloading'), badges: { client: '71%', esxi: 'FT primary' }, nodes: { esxi: 'ok' }, flows: [{ path: ['client', 'isp2', 'bdra', 'slb2'] }, { path: ['slb2', 'bdra', 'spines', 'leaf', 'esxi'] }, { path: ['esxi', 'nas'], tone: 'control', n: 1 }] },
    ]),
  },

  'hw-1-5-gns': {
    steps: steps([
      { who: 'VPNv4', msg: 'PE1 and PE2 exchange customer routes over MP-BGP (VPNv4). The P routers run no BGP at all.', links: { 'pe1|pe2': 'changed' }, flows: [{ path: ['pe2', 'pe1'], tone: 'control', n: 1 }] },
      { who: 'CE', msg: 'CE1A sends a plain IP packet to PE1.', flows: [{ path: ['ce1a', 'pe1'], shape: 'frame' }] },
      { who: 'push', tone: 'warn', msg: 'PE1 looks the destination up in VRF Customer_A and pushes two labels: VPN label 23, then transport label 21.', badges: { pe1: 'push 23 | 21' }, flows: [{ path: ['ce1a', 'pe1', 'p1'], shape: 'frame', tone: 'warn' }] },
      { who: 'core', msg: 'P1 switches on the outer label only. P2 pops it (penultimate-hop popping), leaving just the VPN label.', badges: { p2: 'pop' }, flows: [{ path: ['ce1a', 'pe1', 'p1', 'p2', 'pe2'], shape: 'frame', tone: 'warn' }] },
      { who: 'deliver', tone: 'up', msg: 'PE2 reads label 23, selects Customer_A\u2019s table and forwards plain IP to CE2A.', status: up('Delivered'), badges: { pe2: 'VRF A' }, flows: [{ path: ['ce1a', 'pe1', 'p1', 'p2', 'pe2', 'ce2a'], shape: 'frame', tone: 'warn' }] },
      { who: 'isolation', tone: 'down', msg: 'A CE1A packet aimed at Customer B\u2019s prefix finds no route in VRF Customer_A and is dropped at PE1.', status: down('Isolated'), flows: [{ path: ['ce1a', 'pe1'], tone: 'attack' }] },
    ]),
  },

  'hw-5-wred': {
    steps: steps([
      { who: 'classes', msg: 'PC1 sends four flows marked gold, silver, bronze and copper.', flows: [{ path: ['pc1', 'sw1'], tone: 'warn' }, { path: ['pc1', 'sw1'], tone: 'up' }, { path: ['pc1', 'sw1'], n: 1 }] },
      { who: 'queues', msg: 'SW1 trusts DSCP and sorts them into four egress queues. Et3 toward SW2 is the bottleneck.', badges: { sw1: '4 queues' }, nodes: { sw1: 'hot' }, links: { 'sw1|sw2': 'changed' }, flows: [{ path: ['pc1', 'sw1', 'sw2', 'pc2'], tone: 'warn' }, { path: ['pc1', 'sw1', 'sw2', 'pc2'], tone: 'up' }] },
      { who: 'WRED', tone: 'warn', msg: 'Phase A: WRED drops copper hardest (up to 50%), then bronze (40%) and silver (30%), and never drops gold.', status: warn('WRED dropping'), flows: [{ path: ['pc1', 'sw1', 'sw2', 'pc2'], tone: 'warn' }, { path: ['pc1', 'sw1'], tone: 'attack', n: 2 }] },
      { who: 'ECN', tone: 'up', msg: 'Phase B: the same thresholds mark packets CE instead of dropping them, and PC2 echoes ECE back to PC1.', status: up('Marking, not dropping'), marks: [{ near: 'sw1', to: 'sw2', text: 'CE', tone: 'warn', at: 0.5 }], flows: [{ path: ['pc1', 'sw1', 'sw2', 'pc2'], tone: 'warn' }, { path: ['pc2', 'sw2', 'sw1', 'pc1'], tone: 'control', n: 1 }] },
      { who: 'CWR', tone: 'up', msg: 'PC1 sets CWR and slows down. The queue drains without a single loss.', nodes: { sw1: 'ok' }, badges: { pc1: 'cwnd ↓', sw1: '4 queues' }, flows: [{ path: ['pc1', 'sw1', 'sw2', 'pc2'], tone: 'warn', n: 1 }] },
    ]),
  },

  'hw-0-prop-delay': {
    steps: steps([
      { who: 'fiber', msg: 'Light in glass (refractive index about 1.47) covers about 204,000 km/s, roughly 4.9 µs per km. Real routes also detour.', flows: [{ path: ['src', 'fiber', 'dst'] }], badges: { fiber: '~4.9 µs/km' } },
      { who: 'satellite', msg: 'Laser-linked satellites carry light through vacuum, about 47% faster, on straighter paths, plus the climb to orbit and back.', flows: [{ path: ['src', 'fiber', 'dst'] }, { path: ['src', 'sat', 'dst'], tone: 'warn' }], badges: { sat: '~3.3 µs/km' } },
      { who: 'compare', tone: 'up', msg: 'Over long distances the satellite path can win, even counting the slant range up and down.', status: up('Shorter delay wins'), links: { 'src|sat': 'changed', 'sat|dst': 'changed' } },
      { who: 'BDP', msg: 'Bandwidth × delay is the data in flight needed to fill the pipe: a longer path needs a bigger TCP window or more buffer.', flows: [{ path: ['src', 'fiber', 'dst'], n: 4 }, { path: ['src', 'sat', 'dst'], tone: 'warn', n: 3 }] },
    ]),
  },

  'hw-4-switch-security': {
    caption: 'Animated from the assignment brief: 802.1X port-based access control. My write-up is not in the local files yet.',
    nodes: {
      pc: { x: 110, y: 250, label: 'Supplicant PC', kind: 'host' },
      radius: { x: 410, y: 52, label: 'RADIUS server', kind: 'server' },
      rogue: { x: 410, y: 250, label: 'unknown device', kind: 'host' },
    },
    links: [['pc', 'sw', 'data', '802.1X port'], ['sw', 'radius', 'mgmt', 'RADIUS'], ['rogue', 'sw']],
    steps: steps([
      { who: 'closed', msg: 'The access port starts closed: only EAPOL authentication frames get through.', links: { 'pc|sw': 'off' }, flows: [{ path: ['pc', 'sw'], tone: 'control', n: 1 }] },
      { who: 'relay', msg: 'The switch relays the credentials to the RADIUS server.', flows: [{ path: ['pc', 'sw', 'radius'], tone: 'control', n: 1 }] },
      { who: 'accept', tone: 'up', msg: 'RADIUS answers Access-Accept and the switch opens the port.', status: up('Authorized'), links: { 'pc|sw': 'up' }, flows: [{ path: ['radius', 'sw'], tone: 'up', n: 1 }, { path: ['pc', 'sw'] }] },
      { who: 'blocked', tone: 'down', msg: 'A device that never authenticates stays blocked on its port.', links: { 'rogue|sw': 'down' }, flows: [{ path: ['pc', 'sw'] }, { path: ['rogue', 'sw'], tone: 'attack', n: 1 }] },
    ]),
  },

  'hw-1-clos': {
    ownTopology: true,
    caption: 'Simplified: two pods of the design, two switches per tier. The real design used more of each.',
    nodes: {
      core: { x: 260, y: 36, label: 'core', kind: 'switch' },
      b1: { x: 160, y: 92, label: 'block 1', kind: 'switch' },
      b2: { x: 360, y: 92, label: 'block 2', kind: 'switch' },
      a1: { x: 90, y: 152, label: 'agg', kind: 'switch' },
      a2: { x: 200, y: 152, label: 'agg', kind: 'switch' },
      a3: { x: 320, y: 152, label: 'agg', kind: 'switch' },
      a4: { x: 430, y: 152, label: 'agg', kind: 'switch' },
      e1: { x: 90, y: 212, label: 'edge', kind: 'switch' },
      e2: { x: 200, y: 212, label: 'edge', kind: 'switch' },
      e3: { x: 320, y: 212, label: 'edge', kind: 'switch' },
      e4: { x: 430, y: 212, label: 'edge', kind: 'switch' },
      h1: { x: 90, y: 270, label: 'host', kind: 'host' },
      h4: { x: 430, y: 270, label: 'host', kind: 'host' },
    },
    links: [['core', 'b1'], ['core', 'b2'], ['b1', 'a1'], ['b1', 'a2'], ['b2', 'a3'], ['b2', 'a4'], ['a1', 'e1'], ['a1', 'e2'], ['a2', 'e1'], ['a2', 'e2'], ['a3', 'e3'], ['a3', 'e4'], ['a4', 'e3'], ['a4', 'e4'], ['e1', 'h1'], ['e4', 'h4']],
    base: { status: up('Non-blocking'), flows: [] },
    groups: [{ x: 50, y: 128, w: 190, h: 112, label: 'pod', tone: 'plain' }, { x: 280, y: 128, w: 190, h: 112, label: 'pod', tone: 'plain' }],
    steps: steps([
      { who: 'up', msg: 'A flow starts at a host and goes up to its edge switch, which has half its ports facing hosts and half facing up.', flows: [{ path: ['h1', 'e1'] }] },
      { who: 'ECMP', msg: 'The edge hashes the flow onto one of its equal-cost uplinks to the aggregation tier.', flows: [{ path: ['h1', 'e1', 'a1'] }, { path: ['h1', 'e1', 'a2'], tone: 'up', n: 1 }] },
      { who: 'core', msg: 'The destination is in another block, so the flow climbs to a block spine and then to the core.', flows: [{ path: ['h1', 'e1', 'a1', 'b1', 'core'] }] },
      { who: 'down', tone: 'up', msg: 'It descends through the other block\u2019s spine, aggregation and edge switches to the destination host.', status: up('Delivered'), flows: [{ path: ['h1', 'e1', 'a1', 'b1', 'core', 'b2', 'a4', 'e4', 'h4'] }] },
      { who: 'failure', tone: 'down', msg: 'A link is removed. The flow re-hashes onto another equal-cost path, and with every tier non-blocking there is no bottleneck.', status: warn('Re-hashed'), links: { 'a1|e1': 'down' }, flows: [{ path: ['h1', 'e1', 'a2', 'b1', 'core', 'b2', 'a3', 'e4', 'h4'] }] },
    ]),
  },

  'hw-1-5-fb-clos': {
    ownTopology: true,
    caption: 'Simplified from Facebook\u2019s fabric: two of the pods, four fabric switches each, one spine switch per plane.',
    nodes: {
      ...Object.fromEntries([1, 2, 3, 4].map((i) => [`P${i}`, { x: 125 + (i - 1) * 90, y: 42, label: `plane ${i}`, kind: 'switch' }])),
      ...Object.fromEntries([1, 2, 3, 4].map((i) => [`f1${i}`, { x: 44 + (i - 1) * 58, y: 138, label: `fsw${i}`, kind: 'switch' }])),
      ...Object.fromEntries([1, 2, 3, 4].map((i) => [`f2${i}`, { x: 302 + (i - 1) * 58, y: 138, label: `fsw${i}`, kind: 'switch' }])),
      t1: { x: 131, y: 212, label: 'ToR (pod 1)', kind: 'switch' },
      t2: { x: 389, y: 212, label: 'ToR (pod 20)', kind: 'switch' },
      sa: { x: 131, y: 270, label: 'server A', kind: 'server' },
      sb: { x: 389, y: 270, label: 'server B', kind: 'server' },
    },
    links: [
      ...[1, 2, 3, 4].flatMap((i) => [[`P${i}`, `f1${i}`], [`P${i}`, `f2${i}`], ['t1', `f1${i}`], ['t2', `f2${i}`]]),
      ['t1', 'sa'], ['t2', 'sb'],
    ],
    steps: steps([
      { who: 'ToR', msg: 'Server A sends to server B in another pod. Its ToR has four uplinks, one to each fabric switch in the pod.', flows: [{ path: ['sa', 't1'] }] },
      { who: 'hash', msg: 'The ToR hashes each flow across the four fabric switches, and each fabric switch sits in its own spine plane.', flows: [1, 2, 3, 4].map((i) => ({ path: ['sa', 't1', `f1${i}`, `P${i}`, `f2${i}`, 't2', 'sb'], n: 1, tone: i === 2 ? 'warn' : undefined })) },
      { who: 'plane', msg: 'A flow stays in its plane: up to that plane\u2019s spine and down to the same-numbered fabric switch in the destination pod.', flows: [{ path: ['sa', 't1', 'f12', 'P2', 'f22', 't2', 'sb'], tone: 'warn' }], links: { 'P2|f12': 'changed', 'P2|f22': 'changed' } },
      { who: 'drain', tone: 'down', msg: 'Plane 2 is drained for maintenance. The other three planes carry the traffic and nothing goes down.', status: warn('3 of 4 planes'), nodes: { P2: 'down' }, links: { 'P2|f12': 'off', 'P2|f22': 'off', 't1|f12': 'off', 't2|f22': 'off' }, flows: [1, 3, 4].map((i) => ({ path: ['sa', 't1', `f1${i}`, `P${i}`, `f2${i}`, 't2', 'sb'], n: 1 })) },
      { who: 'scale', tone: 'up', msg: 'The design grows by adding pods for compute or spine switches for capacity, without touching the rest.', status: up('Scales out'), nodes: { P2: 'ok' }, links: { 'P2|f12': 'up', 'P2|f22': 'up', 't1|f12': 'up', 't2|f22': 'up' } },
    ]),
  },
};
