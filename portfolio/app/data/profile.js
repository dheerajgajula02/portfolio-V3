// Everything the page says lives here. Facts come from the resume and CV;
// nothing is added that isn't on one of them.

export const profile = {
  name: 'Dheeraj Gajula',
  role: 'Network & infrastructure engineer',
  location: 'Boulder, Colorado',
  status: 'M.S. Network Engineering, CU Boulder — graduating May 2027',
  email: 'dheeraj.cuboulder@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/dheerajgajula/',
    github: 'https://github.com/dheerajgajula02',
    resume: '/dheeraj_gajula_resume.pdf',
  },
};

export const numbers = [
  { value: '50%', label: 'less on-call triage time', where: 'Meta' },
  { value: '30k+', label: 'requests per second served', where: 'Versa Networks' },
  { value: '20+', label: 'agents in one monitoring platform', where: 'Meta' },
  { value: '7d → 1h', label: 'billing turnaround', where: 'Versa Networks' },
];

// "The loop": how the work fits together, from intent to incident and back.
// Each stage carries a small artifact in the stack actually used there.
// Snippets are illustrative examples of the kind of code, not production code.
export const stages = [
  {
    id: 'design',
    name: 'Design',
    verb: 'Design the network',
    where: 'CU Boulder network labs',
    detail:
      'Redundant enterprise and ISP topologies: VLANs, STP, HSRP, multi-area OSPF, MPLS with RSVP-TE, IPsec over dual-stack IPv4/IPv6.',
    file: 'core-1.ios',
    code: `interface Vlan10
 standby 10 ip 10.10.0.1
 standby 10 priority 110
 standby 10 preempt
!
router ospf 1
 network 10.10.0.0 0.0.0.255 area 0
 network 10.20.0.0 0.0.0.255 area 1`,
  },
  {
    id: 'template',
    name: 'Template',
    verb: 'Turn it into code',
    where: 'Network Automation Lab',
    detail:
      'Jinja2 templates and YAML data generate every router config, so nobody types configuration into a CLI by hand.',
    file: 'bgp.j2',
    code: `router bgp {{ asn }}
 bgp router-id {{ router_id }}
{% for n in neighbors %}
 neighbor {{ n.ip }} remote-as {{ n.asn }}
 neighbor {{ n.ip }} description {{ n.name }}
{% endfor %}`,
  },
  {
    id: 'test',
    name: 'Test',
    verb: 'Test before it ships',
    where: 'GitHub + Jenkins CI',
    detail:
      'Every change goes through CI: lint the data, render the templates, diff against the running config, and only then deploy.',
    file: 'jenkins · #128',
    code: `✓ lint      yaml + jinja2
✓ render    6 devices
✓ diff      +4 −1 lines vs running
✓ verify    bgp/ospf adjacencies
→ deploy    on merge`,
  },
  {
    id: 'deploy',
    name: 'Deploy',
    verb: 'Push it safely',
    where: 'Netmiko · NAPALM · Ansible',
    detail:
      'Python and Ansible push the rendered config to Cisco routers, then check BGP and OSPF state device by device.',
    file: 'push.py',
    code: `driver = napalm.get_network_driver("ios")
with driver(host, user, secret) as dev:
    dev.load_merge_candidate(config=rendered)
    print(dev.compare_config())
    dev.commit_config()
    peers = dev.get_bgp_neighbors()["global"]["peers"]
    assert all(p["is_up"] for p in peers.values())`,
  },
  {
    id: 'observe',
    name: 'Observe',
    verb: 'Measure everything',
    where: 'Versa Networks',
    detail:
      'Go + Cassandra services at 30,000+ requests per second, appliance telemetry modelled in MongoDB, everything exported to Prometheus and Grafana.',
    file: 'promql',
    code: `sum(rate(http_requests_total{svc="api"}[1m]))
  → 30k+ req/s at peak

histogram_quantile(0.99,
  rate(http_request_duration_seconds_bucket[5m]))`,
  },
  {
    id: 'diagnose',
    name: 'Diagnose',
    verb: 'Let agents find the cause',
    where: 'Meta',
    detail:
      'Event-driven multi-agent orchestration over MCP reads the telemetry and proposes a root cause. On-call triage time fell by 50%.',
    file: 'mcp · tool call',
    code: `{
  "tool": "get_interface_counters",
  "args": { "device": "spine-2", "port": "et3" },
  "result": { "crc_errors": "rising", "oper": "up" }
}
→ rca-agent: degraded optic on spine-2:et3`,
  },
];

// The self-test: who Dheeraj is, each claim paired with its receipt.
// Traits, each placed as a hop right after the section that backs it up.
export const traits = {
  deliver: {
    claim: 'I can make it happen',
    note: 'Production code at three companies. A 7-day billing run now takes under an hour.',
  },
  evidence: {
    claim: 'I don’t guess, I capture packets',
    note: 'Wireshark and tcpdump in every lab. My agents read telemetry before naming a cause.',
  },
  hard: {
    claim: 'I do hard things',
    note: 'I choose hard classes to challenge myself.',
  },
  learn: {
    claim: 'I learn',
    note: 'Machine learning, backend, networks, now agents. Each move began in a field I didn’t know yet.',
  },
  curious: {
    claim: 'I’m curious',
    note: 'Built services on top of networks, wanted to see underneath, went back to school for it.',
  },
};

export const work = [
  {
    org: 'Meta',
    title: 'Production Engineer — Network',
    kind: 'Internship',
    window: 'May – Aug 2026',
    place: 'Menlo Park, CA',
    lead: 'Built the agents that investigate network incidents so on-call engineers don’t start from zero.',
    bullets: [
      'Built event-driven multi-agent orchestration on MCP tooling for WhatsApp root-cause analysis, cutting on-call triage time by 50%.',
      'Designed a performance platform of 20+ agents with anomaly detection, monitoring WhatsApp, Instagram, Facebook and the CDN with automated reporting.',
      'Engineered an MCP abstraction layer between network infrastructure and AI systems for deterministic tool-calling workflows.',
    ],
    stack: ['MCP', 'Multi-agent systems', 'Python', 'Anomaly detection'],
  },
  {
    org: 'Versa Networks',
    title: 'Software Engineer I',
    kind: 'Full-time',
    window: 'Jun 2024 – Aug 2025',
    place: 'Bangalore, India',
    lead: 'I worked on autoscaling so Versa’s SD-WAN and security services could handle traffic spikes.',
    bullets: [
      'Developed high-concurrency REST APIs in Go and Cassandra serving 30,000+ requests per second, monitored with Prometheus and Grafana.',
      'Analysed VirusTotal threat-feed data with Python and BigQuery and predicted threat patterns with ML models.',
      'Containerised backend microservices with Docker and Kubernetes and deployed the pipelines to GCP.',
    ],
    stack: ['Go', 'Cassandra', 'BigQuery', 'Docker', 'Kubernetes', 'GCP'],
  },
  {
    org: 'Versa Networks',
    title: 'Software Engineer Intern',
    kind: 'Internship',
    window: 'Feb – Jun 2024',
    place: 'Bangalore, India',
    lead: 'Turned messy appliance logs into numbers the business could bill from.',
    bullets: [
      'Automated device-usage tracking, reducing billing turnaround from 7 days to under an hour.',
      'Built anomaly detection over inconsistent logs, using state machines to track device state.',
      'Modelled director-log telemetry with MongoDB and Python and surfaced health metrics in Prometheus.',
      'Shipped Flask and FastAPI microservices with Docker Compose.',
    ],
    stack: ['Python', 'MongoDB', 'FastAPI', 'Flask', 'Prometheus'],
  },
];

export const projects = [
  {
    name: 'Enterprise network automation & AI troubleshooting',
    course: 'CSCI 5840 Advanced Network Automation',
    window: '2026 — ongoing',
    scenes: 'automation',
    summary:
      'A dual-stack enterprise lab that validates changes before deployment, then uses telemetry, deterministic rules and an AI agent to diagnose and repair incidents.',
    notes: [
      {
        topic: 'Network design',
        body: 'Tiered design on Arista cEOS and FRR: eBGP to an ISP, OSPF/OSPFv3 core, RIP at the edge with redistribution, VRRP gateways, stateful NAT with conntrackd session sync.',
      },
      {
        topic: 'Change validation', demo: 'change',
        body: 'YAML and Jinja2 changes pass a three-case Containerlab validation matrix before Jenkins deploys them over Netmiko. NetBox tracks the lab’s IP address inventory.',
      },
      {
        topic: 'Telemetry', demo: 'flap',
        body: 'SNMP and gNMI feed Prometheus, while traps and syslog feed MongoDB. Alarms, polling, Grafana monitors and tickets can trigger a diagnosis against the last known-good state.',
      },
      {
        topic: 'Diagnosis and repair', demo: 'ai-troubleshooting',
        body: '28 diagnosis rules and 13 repair rules handle known failures. When a case needs the AI, it searches telemetry, changes and similar incidents before attempting a bounded repair.',
      },
      {
        topic: 'Rollback safeguards',
        body: 'Repairs run under the same change lock as Jenkins. The system checks that the original symptom cleared and rolls back if anything else breaks. Operators review new rules and monitors before activation.',
      },
      {
        topic: 'Test coverage',
        body: '1,016 unit tests behind a custom coverage gate: 46/46 tools and 369/369 functions covered.',
      },
    ],
    stack: ['Containerlab', 'Arista cEOS', 'FRR', 'Jenkins', 'Netmiko', 'Jinja2', 'gNMI', 'SNMP', 'Prometheus', 'Grafana', 'MongoDB', 'NetBox'],
  },
  {
    name: 'Network RL Environment',
    course: 'Meta Global AI Developer Hackathon',
    window: 'Oct–Nov 2026',
    scenes: 'networkRl',
    repository: 'https://github.com/dheerajgajula02/metaGlobalHack',
    summary: 'A repeatable environment for training and evaluating network troubleshooting agents on containerized FRR leaf-spine fabrics.',
    notes: [
      {
        topic: 'Fault scenarios', demo: 'leaf-isolation',
        body: 'Generate isolated Containerlab fabrics and repeatable fault scenarios, then give an agent a symptom and typed MCP tools to inspect routing, probe traffic and make scoped repairs.',
      },
      {
        topic: 'Independent grading',
        body: 'An independent grader checks reachability, path redundancy and configuration. Voice and bulk probes record loss, throughput, delay and jitter.',
      },
      {
        topic: 'Episode history',
        body: 'TimescaleDB records tool calls, network snapshots and verdicts for rollout replay, model comparison and fine-tuning on labeled episodes.',
      },
      {
        topic: 'Benchmark results',
        body: 'Muse Spark 1.3 made 30 exact repairs across three repeats of ten fault scenarios and left all three healthy controls untouched.',
      },
    ],
    stack: ['Containerlab', 'FRR', 'OSPF', 'BGP', 'ECMP', 'MCP', 'Muse Spark', 'TimescaleDB', 'Grafana'],
  },
  {
    name: 'AI in the SDN control loop',
    course: 'CSCI 5280 Software-Defined Networking · labs 6–8',
    window: 'Fall 2026',
    scenes: 'aiSdn',
    summary:
      'LLMs that read OpenFlow telemetry, turn plain English into validated policy and classify threats, with a human able to approve before anything changes.',
    notes: [
      {
        topic: 'Flow analysis',
        body: 'AI Flow Analyst: a collector pulls flow and port stats from Ryu and Open vSwitch, an LLM analyses them as text and structured JSON, and an MCP server exposes it all to agents.',
      },
      {
        topic: 'Policy validation', demo: 'nl-policy',
        body: 'Natural-language controller: four typed MCP tools (block, allow, rate-limit, prioritize) produce schema-validated policy drafts and structured rejections.',
      },
      {
        topic: 'Threat response', demo: 'closed-loop',
        body: 'Closed-loop response: detect port scans, UDP floods and unauthorized flows, classify them with an LLM, then drop or rate-limit in human-approval or automatic mode.',
      },
    ],
    stack: ['Ryu', 'OpenFlow 1.3', 'Mininet', 'Open vSwitch', 'MCP', 'LLMs', 'Python', 'MongoDB'],
  },
  {
    name: 'OpenFlow & SDN foundations',
    course: 'CSCI 5280 Software-Defined Networking · labs 1–5',
    window: 'Fall 2026',
    scenes: 'openflow',
    summary:
      'The groundwork under the AI work: OpenFlow down to the packet, controllers reaching switches across routed networks, and SDN apps people can operate.',
    notes: [
      {
        topic: 'OpenFlow messages', demo: 'reactive',
        body: 'Captured and decoded OpenFlow 1.3 handshakes, PACKET_IN/OUT and FLOW_MOD in Wireshark, including a version-mismatch failure.',
      },
      {
        topic: 'Hybrid topology',
        body: 'A hybrid network: a Floodlight controller reaching Mininet switches across GNS3 Cisco routers.',
      },
      {
        topic: 'Routing and QoS',
        body: 'REST-driven routing, firewall and QoS on Ryu, with VLAN flows verified from packet captures.',
      },
      {
        topic: 'Controller protection', demo: 'packet-in-flood',
        body: 'SDN security: caught a fake-switch PACKET_IN flood and auto-blocked only that connection with iptables, with host traffic unaffected.',
      },
      {
        topic: 'Operator controls', demo: 'webapp',
        body: 'A Flask operator app that drives static routing and a default-deny firewall through Floodlight’s REST API.',
      },
      {
        topic: 'OSPF automation',
        body: 'Midterm: Python automation from GNS3 OSPF to Ryu, with a live PACKET_IN dashboard.',
      },
    ],
    stack: ['OpenFlow', 'Floodlight', 'Ryu', 'Mininet', 'GNS3', 'Wireshark', 'Flask'],
  },
  {
    name: 'Datacenter networks',
    course: 'CSCI 5260 Datacenter Networks',
    window: 'Fall 2026 — ongoing',
    scenes: 'dcn',
    summary: 'A semester of datacenter networking labs, from switching and failover on Arista hardware to multi-tenant routing, access control and traffic engineering.',
    notes: [
      {
        topic: 'Routing and switching',
        body: 'BGP refresher: eBGP and iBGP adjacencies, policy and multipath forwarding. Arista switching: 802.1Q trunks, native VLANs and spanning-tree timers.',
      },
      {
        topic: 'Link aggregation', demo: 'lag',
        body: 'Port-channels and MLAG: LACP hashing tested with iperf3 (150 Mb/s across members shaped to 50 Mb/s each), MLAG peer-links and split-brain behaviour.',
      },
      {
        topic: 'Gateway failover',
        body: 'HSRP across two VLANs, with load sharing and interface tracking. Migrated to VRRP in stages and measured six seconds of total disruption.',
      },
      {
        topic: 'Clos fabric design',
        body: 'Modeled propagation delay and designed Clos fabrics, including a study of Facebook’s pod and independent spine-plane design.',
      },
      {
        topic: 'Tenant isolation', demo: 'mpls-vpn',
        body: 'MPLS L3 VPN on eight GNS3 routers: VPNv4 exchange with RD/RT design, a BGP-free core, and customer isolation verified in packet captures.',
      },
      {
        topic: 'Access control', demo: 'dot1x',
        body: '802.1X with RADIUS-assigned VLANs and per-role router ACLs for a hotel LAN, with a guest portal.',
      },
      {
        topic: 'Queuing and packet loss', demo: 'wred',
        body: 'Classified and marked seven traffic classes, then tested priority queues, bandwidth allocation, shaping and policing. A separate Arista WRED experiment matched switch drop counters to receiver-side iperf3 loss.',
      },
    ],
    stack: ['Arista EOS', 'LACP', 'MLAG', 'STP', 'HSRP', 'VRRP', 'MPLS', 'BGP VPNv4', '802.1X', 'DiffServ', 'WRED', 'GNS3', 'iperf3'],
  },
  {
    name: 'Network management system',
    course: 'CSCI 5180 Network Management & Automation',
    window: 'Spring 2026',
    scenes: 'netman',
    summary: 'A small NMS for a fleet of Cisco routers: it watches them, backs them up, and undoes changes that break the network.',
    notes: [
      {
        topic: 'Device monitoring', demo: 'monitoring',
        body: 'Async Python SNMP poller behind a custom Prometheus exporter, with Grafana dashboards for CPU, memory and per-interface traffic and errors.',
      },
      {
        topic: 'Configuration backups',
        body: 'Flask + MongoDB backup service with a staged lifecycle: beta, golden running, golden and nightly configs.',
      },
      {
        topic: 'Automatic rollback', demo: 'rollback',
        body: 'Jenkins pipelines: a ping test after every change that promotes or rolls back on its own, and a nightly backup of every router.',
      },
      {
        topic: 'Provisioning',
        body: 'Configuration and provisioning with Netmiko, NAPALM, Ansible, Jinja2 and NETCONF.',
      },
    ],
    stack: ['Python', 'SNMP', 'Prometheus', 'Grafana', 'Flask', 'MongoDB', 'Jenkins', 'Netmiko', 'NAPALM', 'Ansible', 'NETCONF'],
  },
  {
    name: 'Routing: enterprise to Internet',
    course: 'CSCI 5170 IP Routing Protocols & Policies · enterprise and ISP labs',
    window: '2025 — 2026',
    scenes: 'routing',
    summary: 'How routes get chosen inside a network and between networks, configured by hand on Cisco routers and then failed on purpose.',
    notes: [
      {
        topic: 'Route convergence', demo: 'rip',
        body: 'RIP, EIGRP and single- and multi-area OSPFv2/v3 with redistribution, with failover timed from debug logs.',
      },
      {
        topic: 'ISP policy', demo: 'isp-policy',
        body: 'An ISP edge: route-maps per relationship (customer, peer, transit) and communities that decide which routes go where.',
      },
      {
        topic: 'Peering and transit',
        body: 'Customers attached statically and over eBGP, transit and peering with two upstream ASes, and BGP path selection and filtering.',
      },
      {
        topic: 'Traffic engineering', demo: 'te',
        body: 'VLANs, trunking, STP/RSTP and HSRP; MPLS with RSVP-TE tunnels for traffic engineering.',
      },
      {
        topic: 'Dual-stack networks',
        body: 'Dual-stack IPv4/IPv6 with IPsec tunnels and NAT-PT.',
      },
    ],
    stack: ['BGP', 'OSPF', 'RIP', 'EIGRP', 'Route-maps', 'MPLS', 'RSVP-TE', 'IPsec', 'IPv6', 'Cisco IOS'],
  },
  {
    name: 'Network applications in C/C++',
    course: 'CSCI 5273 Network Systems',
    window: 'Fall 2025',
    scenes: 'proxy',
    summary: 'Protocol work from the socket up: servers, a caching proxy, a file-transfer protocol and a small distributed file system.',
    notes: [
      {
        topic: 'Socket programming',
        body: 'Multithreaded TCP/UDP servers and a custom UDP file-transfer protocol.',
      },
      {
        topic: 'Caching proxy', demo: 'cache',
        body: 'HTTP proxy with pipelining, persistent connections, MD5-keyed caching, prefetching and a URL blocklist.',
      },
      {
        topic: 'Distributed storage',
        body: 'Distributed file system with chunking, redundancy and MD5-based placement.',
      },
    ],
    stack: ['C / C++', 'POSIX threads', 'Sockets', 'HTTP', 'PostgreSQL'],
  },
];

// Before networking — the ML years. Kept, because they explain the agents.
export const earlier = [
  {
    name: 'Schizo AI',
    note: 'Explainable ResNet over EEG signals for early schizophrenia detection. Published at ICADDI 2024.',
    year: '2023–24',
  },
  {
    name: 'Tenali',
    note: 'Legal-assistance engine for court backlogs. Won Smart India Hackathon 2022 on the DRDO track.',
    year: '2022',
  },
  {
    name: 'Green Guru',
    note: 'Crop recommendation and leaf-disease diagnosis for farmers.',
    year: '2022–23',
  },
];

export const roles = [
  { org: 'AppSynergies', title: 'ML Research Intern', year: '2024', note: 'Ensemble models that cut fake profiles by 35%.' },
  { org: 'IIT Bhilai', title: 'Research Intern', year: '2023–24', note: 'Alternative credit scoring from transaction data.' },
  { org: 'AutoSky Aerospace (IISc)', title: 'Project Intern', year: '2023', note: '+20% night-time detection with YOLOv8.' },
  { org: 'Brane Enterprises', title: 'Software Development Intern', year: '2022', note: 'Async ML validation backend with FastAPI and Redis.' },
  { org: 'Amazon ML Summer School', title: 'ML Apprentice', year: '2022', note: 'Competitive selection.' },
];

export const recognition = [
  { what: 'Winner', of: 'Smart India Hackathon 2022 — DRDO track', year: '2022' },
  { what: 'Finalist & Best Contributor', of: 'UNESCO India–Africa Hackathon', year: '2022' },
  { what: 'Paper', of: 'Explainable AI in the Context of Schizophrenia — ICADDI', year: '2024' },
];

export const toolbox = [
  { group: 'Protocols', items: ['TCP/IP', 'IPv4 / IPv6', 'BGP', 'OSPF', 'MPLS', 'RSVP-TE', 'STP / RSTP', 'DNS', 'DHCP', 'NAT', 'IPsec', 'SDN'] },
  { group: 'Automation', items: ['Netmiko', 'NAPALM', 'Ansible', 'Jinja2', 'NETCONF', 'Jenkins', 'CI/CD', 'IaC'] },
  { group: 'Languages', items: ['Python', 'Go', 'C / C++', 'Bash', 'SQL'] },
  { group: 'Data', items: ['Cassandra', 'PostgreSQL', 'MongoDB', 'InfluxDB', 'BigQuery', 'Redis'] },
  { group: 'Infrastructure', items: ['Linux', 'Docker', 'Kubernetes', 'GCP', 'AWS', 'NGINX', 'Prometheus', 'Grafana'] },
  { group: 'Agentic AI', items: ['MCP', 'Multi-agent systems', 'Orchestration', 'Autonomous RCA', 'Tool calling'] },
];

export const education = [
  {
    school: 'University of Colorado Boulder',
    degree: 'M.S. Network Engineering',
    window: '2025 – May 2027',
    gpa: '3.8',
    courses: 'Enterprise Networks · Network Systems · SDN · Datacenter Networks · Advanced Network Automation · Machine Learning',
  },
  {
    school: 'Dayananda Sagar College of Engineering',
    degree: 'B.E. Computer Science & Engineering',
    window: '2020 – 2024',
    gpa: '3.76',
    courses: 'Data Structures & Algorithms · Operating Systems · Computer Networks · Databases · Cloud Computing',
  },
];
