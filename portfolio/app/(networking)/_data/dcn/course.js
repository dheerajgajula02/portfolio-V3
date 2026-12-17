// Course metadata and the concept map for CSCI 5260.

export const course = {
  slug: 'dcn',
  code: 'CSCI 5260',
  title: 'Datacenter Networks',
  school: 'University of Colorado Boulder',
  program: 'M.S. Network Engineering',
  lede:
    'How datacenter networks are built and run, from spanning tree and first-hop redundancy to leaf-spine fabrics, BGP, overlays, load balancing, QoS and storage networks. Lectures paired with hands-on labs on Arista, Cisco and Brocade gear.',
};

export const concepts = {
  'dc-fundamentals': { label: 'DC fundamentals', layer: 'fabric', scene: 'facility', short: 'Power, cooling, PUE, propagation delay and DC tiers.' },
  'clos-fabric': { label: 'Leaf-spine / Clos', layer: 'fabric', scene: 'clos', short: 'Every leaf connects to every spine; scale out, not up.' },
  ecmp: { label: 'ECMP', layer: 'fabric', scene: 'clos', short: 'Hashing flows over equal-cost paths.' },
  switching: { label: 'Ethernet switching', layer: 'l2', scene: 'switching', short: 'MAC learning, flooding, VLANs and trunks.' },
  stp: { label: 'Spanning tree', layer: 'l2', scene: 'stp', short: 'STP, RSTP, MST, and the fabrics that replaced them.' },
  mlag: { label: 'MLAG / LACP', layer: 'l2', scene: 'mlag', short: 'Dual-homing without blocked links.' },
  fhrp: { label: 'First-hop redundancy', layer: 'l3', scene: 'fhrp', short: 'HSRP, VRRP and GLBP gateway failover.' },
  'ospf-dc': { label: 'OSPF in the DC', layer: 'l3', scene: 'bgp', short: 'Link-state routing inside the fabric.' },
  'bgp-dc': { label: 'BGP in the DC', layer: 'l3', scene: 'bgp', short: 'eBGP leaf-spine, multipath, RFC 7938.' },
  'vxlan-evpn': { label: 'VXLAN / EVPN', layer: 'virtual', scene: 'vxlan', short: 'Layer 2 segments over a routed underlay.' },
  'mpls-vpn': { label: 'MPLS VPN', layer: 'virtual', scene: null, short: 'Label switching and L3VPNs.' },
  'vm-networking': { label: 'VM networking', layer: 'virtual', scene: 'vmware', short: 'vSwitches, NIC teaming, vMotion.' },
  slb: { label: 'Server load balancing', layer: 'services', scene: 'slb', short: 'VIPs, health checks, NAT and DSR.' },
  qos: { label: 'QoS', layer: 'services', scene: 'qos', short: 'Classification, queuing, LLQ, WRED.' },
  'switch-security': { label: 'Switch security', layer: 'services', scene: 'security', short: 'DHCP snooping, DAI, port security, 802.1X.' },
  'storage-san': { label: 'Storage networks', layer: 'storage', scene: 'san', short: 'Fibre Channel, zoning, LUN masking, iSCSI, FCoE.' },
  'chassis-ha': { label: 'Chassis redundancy', layer: 'l2', scene: 'mlag', short: 'Dual supervisors, NSF/SSO.' },
  ipv6: { label: 'IPv6', layer: 'l3', scene: null, short: 'IPv6 in the datacenter.' },
};


// The course as a series of topics, in the order they build on each other.
// Each topic: its animations (scene ids), what I took away, the labs filed
// under it, and why the course moves on to the next topic (the flow chart).
export const topics = [
  {
    id: 'foundations', short: 'Fundamentals', title: 'Datacenter fundamentals', concepts: ['dc-fundamentals'], scenes: ['facility'], labs: ['hw-0-prop-delay'],
    what: 'Power, cooling and distance set the budget before any switch is chosen, and east-west traffic between servers now dwarfs north-south traffic to users.',
    learned: [
      'PUE = total facility power ÷ IT power. Power delivery and cooling, not switches, usually decide how big a hall can grow.',
      'Light in fiber covers about 5 µs per km, so distance alone sets a latency floor; bandwidth × delay is how much data is in flight.',
    ],
    next: 'Inside the hall, servers first meet the network at Layer 2',
  },
  {
    id: 'layer2', short: 'Layer 2 and MLAG', title: 'Layer 2: switching, spanning tree, MLAG', concepts: ['switching', 'stp', 'mlag', 'chassis-ha'], scenes: ['switching', 'stp', 'mlag'], labs: ['lab-1-switching', 'lab-2-mlag'],
    what: 'Switches learn and flood; redundant links create loops; spanning tree breaks them by blocking, and MLAG gets the blocked bandwidth back.',
    learned: [
      'STP elects the lowest bridge ID as root and blocks redundant ports. RSTP keeps alternate ports ready, so it converges in about a second instead of 30–50 s.',
      'MLAG peers present one LACP system ID, so a dual-homed server uses both links; split-brain protection matters when the peer link fails.',
    ],
    next: 'Hosts also need a default gateway that survives a router failure',
  },
  {
    id: 'gateways', short: 'First-hop redundancy', title: 'First-hop redundancy', concepts: ['fhrp'], scenes: ['fhrp'], labs: ['lab-3-fhrp'],
    what: 'HSRP, VRRP and GLBP let two routers share one virtual gateway, so hosts never notice when one of them dies.',
    learned: [
      'Hosts keep one virtual IP and MAC; the standby takes over when hellos stop (HSRP hold time 10 s by default) and a gratuitous ARP repoints the switches.',
      'Priority and preempt decide who is active; interface tracking hands over when the active router loses its uplink.',
    ],
    next: 'One big Layer 2 domain does not scale to thousands of racks, so route at the top of rack',
  },
  {
    id: 'clos', short: 'Leaf-spine and ECMP', title: 'Leaf-spine fabrics and ECMP', concepts: ['clos-fabric', 'ecmp'], scenes: ['clos', 'ecmp'], labs: ['hw-1-clos', 'hw-1-5-fb-clos'],
    what: 'A folded Clos connects every leaf to every spine, so capacity grows by adding switches and every link carries traffic through ECMP.',
    learned: [
      'Any two servers are leaf → spine → leaf apart; oversubscription is host bandwidth ÷ uplink bandwidth, and adding spines scales the fabric out.',
      'Per-flow hashing can put two elephant flows on one link while others idle, and identical hashes at every tier make it worse (polarization).',
    ],
    next: 'Pick a routing protocol to run across the fabric',
  },
  {
    id: 'routing', short: 'BGP and OSPF', title: 'BGP and OSPF in the fabric', concepts: ['bgp-dc', 'ospf-dc'], scenes: ['bgp'], labs: ['lab-0-review', 'lab-4-bgp-lb'],
    what: 'Large fabrics run eBGP hop by hop (RFC 7938): one protocol from rack to WAN, with multipath for ECMP and AS paths for loop prevention.',
    learned: [
      'Give each leaf a private ASN and the spines a shared one; with maximum-paths, equal AS-path routes through every spine are all installed.',
      'OSPF suits smaller fabrics, but flooding and SPF work grow with every switch, while BGP keeps failures local.',
    ],
    next: 'Tenants and moving VMs need more than one flat routed network',
  },
  {
    id: 'overlays', short: 'MPLS, VXLAN, EVPN', title: 'Overlays: MPLS VPN, VXLAN, EVPN', concepts: ['mpls-vpn', 'vxlan-evpn'], scenes: ['mpls', 'vxlan'], labs: ['hw-1-5-gns'],
    what: 'Overlays give tenants private networks on a shared underlay: MPLS VPNs with labels, VXLAN with UDP tunnels, and EVPN as the BGP control plane for both.',
    learned: [
      'An MPLS VPN packet carries two labels: the outer one reaches the egress PE, the inner one picks the customer VRF there; RDs keep identical prefixes apart.',
      'VXLAN wraps Ethernet in UDP with a 24-bit VNI, and EVPN advertises MAC/IP over BGP instead of flood-and-learn.',
    ],
    next: 'Virtual machines live on top of these overlays',
  },
  {
    id: 'virtualization', short: 'Virtualization', title: 'Virtualized datacenters', concepts: ['vm-networking'], scenes: ['vmware', 'overlaydb', 'twosite'], labs: ['lab-5-vmware-lb', 'midterm-practical'],
    what: 'Hypervisor switches, NIC teaming, live migration and controller databases: the network inside the server, and what it demands from the fabric.',
    learned: [
      'vMotion keeps a VM\u2019s IP and MAC, so its subnet must exist wherever it lands: a stretched VLAN or an L2 overlay.',
      'Cloud vSwitches replace ARP flooding with a database mapping each virtual MAC to its host\u2019s underlay IP (VMware NSX, Google Andromeda).',
    ],
    next: 'Applications must scale and survive across many servers',
  },
  {
    id: 'loadbalancing', short: 'Load balancing', title: 'Server load balancing', concepts: ['slb'], scenes: ['slb'], labs: ['lab-5-vmware-lb'],
    what: 'A load balancer owns a virtual IP, spreads connections over real servers and hides failures behind health checks.',
    learned: [
      'The SLB NATs each connection to a healthy real server and removes servers that fail their L4/L7 health checks.',
      'Replies must return through it (or use direct server return), and a standby pair needs symmetric state to fail over cleanly.',
    ],
    next: 'When links congest, decide who waits and who is dropped',
  },
  {
    id: 'qos', short: 'Quality of service', title: 'Quality of service', concepts: ['qos'], scenes: ['delay', 'qos', 'tcpsync', 'policer'], labs: ['hw-5-wred', 'lab-7-qos1', 'lab-8-qos2'],
    what: 'Only queuing delay is under your control. QoS classifies and marks at the edge, then queues, schedules, drops and polices per class.',
    learned: [
      'Mark DSCP at the trust boundary, give voice a policed strict-priority queue (LLQ) and share the rest with CBWFQ.',
      'WRED drops (or ECN-marks) early and at random, avoiding TCP global sync; a two-rate policer passes, re-marks or drops against CIR and PIR.',
    ],
    next: 'Lock down the access edge',
  },
  {
    id: 'security', short: 'Access security', title: 'Access security', concepts: ['switch-security'], scenes: ['security'], labs: ['hw-4-switch-security'],
    what: 'First-hop security on the access switch: who may plug in, which DHCP and ARP messages to trust, and encrypting the link itself.',
    learned: [
      'DHCP snooping builds a binding table from trusted-port leases; dynamic ARP inspection uses it to drop spoofed ARPs.',
      '802.1X keeps a port closed until the device authenticates, and MACsec encrypts traffic hop by hop on the wire.',
    ],
    next: 'Storage traffic cannot tolerate drops',
  },
  {
    id: 'storage', short: 'Storage networks', title: 'Storage networks', concepts: ['storage-san'], scenes: ['san'], labs: [],
    what: 'Block storage over Fibre Channel, iSCSI and FCoE: separate fabrics, strict access control, and a network that never drops.',
    learned: [
      'FC SANs run two separate fabrics (A/B) with multipath I/O; zoning on the switch and LUN masking on the array control who sees which disks.',
      'FC is lossless by design (buffer-to-buffer credits), so carrying it over Ethernet needs PFC and DCB.',
    ],
  },
];

// Bands of consecutive topics, shown as groups in the rack sidebar.
export const bands = [
  { label: 'Inside the rack', topics: ['foundations', 'layer2', 'gateways'] },
  { label: 'The fabric', topics: ['clos', 'routing'] },
  { label: 'Tenants and VMs', topics: ['overlays', 'virtualization', 'loadbalancing'] },
  { label: 'Policy at the edge', topics: ['qos', 'security'] },
  { label: 'Storage', topics: ['storage'] },
];

export const conceptLabel = (id) => concepts[id]?.label ?? id.replace(/-/g, ' ');
