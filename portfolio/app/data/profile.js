// Everything the page says lives here. Facts come from the resume and CV;
// nothing is added that isn't on one of them.

export const profile = {
  name: 'Dheeraj Gajula',
  role: 'Network & infrastructure engineer',
  location: 'Boulder, Colorado',
  status: 'Master’s at CU Boulder, graduating May 2027',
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
    verb: 'Start with the design',
    where: 'CU Boulder network labs',
    detail:
      'In my labs that meant enterprise and ISP networks with backup paths: VLANs, STP, HSRP, multi-area OSPF, MPLS with RSVP-TE, and IPsec over IPv4 and IPv6.',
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
    verb: 'Stop typing configs by hand',
    where: 'Network Automation Lab',
    detail:
      'Jinja2 templates and YAML files generate every router config, so nobody has to type one into a CLI.',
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
    verb: 'Test it before it ships',
    where: 'GitHub + Jenkins CI',
    detail:
      'CI lints the data, renders the configs and compares them to what’s running. It only deploys after that.',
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
    verb: 'Push it, then check it',
    where: 'Netmiko · NAPALM · Ansible',
    detail:
      'Python and Ansible push the config to the Cisco routers, then check BGP and OSPF on each one.',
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
    verb: 'Watch it run',
    where: 'Versa Networks',
    detail:
      'At Versa I worked on Go and Cassandra services that handled bursts up to 30,000 requests per second, with device telemetry in MongoDB and metrics in Prometheus and Grafana.',
    file: 'promql',
    code: `sum(rate(http_requests_total{svc="api"}[1m]))
  → 30k req/s at peak

histogram_quantile(0.99,
  rate(http_request_duration_seconds_bucket[5m]))`,
  },
  {
    id: 'diagnose',
    name: 'Diagnose',
    verb: 'Let agents take the first look',
    where: 'Meta',
    detail:
      'At Meta I built agents that read the telemetry over MCP and suggest a root cause. On-call triage time dropped by 50%.',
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
    lead: 'When a WhatsApp incident came in, the on-call engineer had to start digging from zero. I built agents that do the first round of digging for them.',
    bullets: [
      'Built event-driven agents, using MCP, that work out the root cause of WhatsApp incidents. On-call triage time dropped by 50%.',
      'Designed a monitoring platform with 20+ agents. It watches WhatsApp, Instagram, Facebook and the CDN, flags anomalies and writes the reports.',
      'Wrote the MCP layer between the network and the AI models, so the agents’ tool calls are predictable.',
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
      'Wrote REST APIs in Go and Cassandra that ran at about 3,000 requests per second and handled bursts up to 30,000. Monitored them with Prometheus and Grafana.',
      'Dug through VirusTotal threat data with Python and BigQuery, and used ML models to predict threat patterns.',
      'Packaged the backend services with Docker and Kubernetes and deployed the pipelines to GCP.',
    ],
    stack: ['Go', 'Cassandra', 'BigQuery', 'Docker', 'Kubernetes', 'GCP'],
  },
  {
    org: 'Versa Networks',
    title: 'Software Engineer Intern',
    kind: 'Internship',
    window: 'Feb – Jun 2024',
    place: 'Bangalore, India',
    lead: 'I turned messy appliance logs into usage numbers we could bill from.',
    bullets: [
      'Automated device usage tracking. A billing run went from 7 days to under an hour.',
      'The logs didn’t always agree with each other, so I used state machines to track each device and flag anything odd.',
      'Modeled the director logs with MongoDB and Python, and sent health metrics to Prometheus.',
      'Built small Flask and FastAPI services and shipped them with Docker Compose.',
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
      'A lab network that tests every change before it goes live. When something breaks, it tries fixed rules first and brings in an AI agent for the cases that need one.',
    notes: [
      {
        topic: 'Network design',
        body: 'Runs on Arista cEOS and FRR. eBGP to an ISP, OSPF and OSPFv3 in the core, RIP at the edge with redistribution, VRRP gateways, and stateful NAT with conntrackd keeping sessions in sync.',
      },
      {
        topic: 'Change validation', demo: 'change',
        body: 'Changes are written in YAML and Jinja2. Each one has to pass on three Containerlab setups before Jenkins pushes it with Netmiko. NetBox keeps track of the IP addresses.',
      },
      {
        topic: 'Telemetry', demo: 'flap',
        body: 'SNMP and gNMI go to Prometheus. Traps and syslog go to MongoDB. An alarm, a poll, a Grafana monitor or a ticket can start a diagnosis, which compares the network to its last known-good state.',
      },
      {
        topic: 'Diagnosis and repair', demo: 'ai-troubleshooting',
        body: '28 diagnosis rules and 13 repair rules cover the failures I already know about. When a case needs the AI, it looks through telemetry, recent changes and similar incidents, then tries a repair within set limits.',
      },
      {
        topic: 'Rollback safeguards',
        body: 'Repairs use the same lock as Jenkins, so the two can’t change the network at once. After a repair it checks that the original problem is gone, and rolls back if anything else broke. A person reviews new rules and monitors before they go live.',
      },
      {
        topic: 'Test coverage',
        body: '1,016 unit tests, plus a check I wrote that makes sure every tool and function is covered (46 tools and 369 functions).',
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
    summary: 'A place to train and test agents that troubleshoot networks. It builds a small leaf-spine network, breaks it in a repeatable way, and checks if the agent can fix it.',
    notes: [
      {
        topic: 'Fault scenarios', demo: 'leaf-isolation',
        body: 'Every run gets its own Containerlab network with a fault in it. The agent is only told the symptom. It has MCP tools to look at routing, send test traffic and make small repairs.',
      },
      {
        topic: 'Independent grading',
        body: 'The agent doesn’t grade itself. A separate checker looks at reachability, backup paths and config, and test traffic (voice and bulk) measures loss, throughput, delay and jitter.',
      },
      {
        topic: 'Episode history',
        body: 'Tool calls, network snapshots and verdicts are saved in TimescaleDB, so runs can be replayed, compared between models or used for fine-tuning.',
      },
      {
        topic: 'Benchmark results',
        body: 'Muse Spark 1.3 got all 30 repairs exactly right (ten faults, three tries each) and left the three healthy networks alone.',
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
      'Three labs on putting an LLM next to an SDN controller. It reads OpenFlow stats, turns plain English into policy and labels threats. A person can approve things before anything changes.',
    notes: [
      {
        topic: 'Flow analysis',
        body: 'A collector pulls flow and port stats from Ryu and Open vSwitch. An LLM explains them in text and JSON, and an MCP server gives other agents the same data.',
      },
      {
        topic: 'Policy validation', demo: 'nl-policy',
        body: 'You type a policy in plain English. Four MCP tools (block, allow, rate-limit, prioritize) turn it into a draft that passes a schema check, or tell you why it was rejected.',
      },
      {
        topic: 'Threat response', demo: 'closed-loop',
        body: 'Catches port scans, UDP floods and flows that shouldn’t be there. An LLM labels them, then they get dropped or rate-limited, either automatically or after a person approves.',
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
      'The basics I did before adding any AI: reading OpenFlow packet by packet, connecting controllers to switches across routed networks, and building small apps on top.',
    notes: [
      {
        topic: 'OpenFlow messages', demo: 'reactive',
        body: 'Captured OpenFlow 1.3 in Wireshark and decoded the handshake, PACKET_IN/OUT and FLOW_MOD, plus what it looks like when the versions don’t match.',
      },
      {
        topic: 'Hybrid topology',
        body: 'A Floodlight controller talking to Mininet switches through Cisco routers in GNS3.',
      },
      {
        topic: 'Routing and QoS',
        body: 'Routing, a firewall and QoS on Ryu through its REST API. I checked the VLAN flows in packet captures.',
      },
      {
        topic: 'Controller protection', demo: 'packet-in-flood',
        body: 'A fake switch floods the controller with PACKET_INs. My monitor catches it and blocks only that connection with iptables, so normal hosts are not affected.',
      },
      {
        topic: 'Operator controls', demo: 'webapp',
        body: 'A small Flask app that sets static routes and a default-deny firewall through Floodlight’s REST API.',
      },
      {
        topic: 'OSPF automation',
        body: 'Midterm: Python automation from OSPF in GNS3 all the way to Ryu, with a live PACKET_IN dashboard.',
      },
    ],
    stack: ['OpenFlow', 'Floodlight', 'Ryu', 'Mininet', 'GNS3', 'Wireshark', 'Flask'],
  },
  {
    name: 'Datacenter networks',
    course: 'CSCI 5260 Datacenter Networks',
    window: 'Fall 2026 — ongoing',
    scenes: 'dcn',
    summary: 'A semester of datacenter labs, some of it on real Arista switches. Switching and failover first, then tenants, access control and QoS.',
    notes: [
      {
        topic: 'Routing and switching',
        body: 'eBGP, iBGP, policy and multipath as a warm-up, then trunks, native VLANs and spanning tree timers on Arista switches.',
      },
      {
        topic: 'Link aggregation', demo: 'lag',
        body: 'Port-channels and MLAG. I pushed 150 Mb/s over links shaped to 50 Mb/s each to see how LACP spreads the flows, then looked at what MLAG does when it goes split-brain.',
      },
      {
        topic: 'Gateway failover',
        body: 'HSRP on two VLANs with load sharing and interface tracking. Then I moved it to VRRP in stages and lost about six seconds in total.',
      },
      {
        topic: 'Clos fabric design',
        body: 'Worked out propagation delay, designed Clos fabrics, and studied how Facebook builds its pods and spine planes.',
      },
      {
        topic: 'Tenant isolation', demo: 'mpls-vpn',
        body: 'An MPLS L3 VPN on eight GNS3 routers. The core runs no BGP, and the packet captures show the two customers stay separate.',
      },
      {
        topic: 'Access control', demo: 'dot1x',
        body: '802.1X for a hotel network. RADIUS puts you in a VLAN based on who you are, router ACLs decide what you can reach, and guests get a portal.',
      },
      {
        topic: 'Queuing and packet loss', demo: 'wred',
        body: 'Marked seven traffic classes, then tested priority queues, bandwidth shares, shaping and policing. In a separate test on Arista, the drops counted by the switch matched the loss iperf3 saw.',
      },
    ],
    stack: ['Arista EOS', 'LACP', 'MLAG', 'STP', 'HSRP', 'VRRP', 'MPLS', 'BGP VPNv4', '802.1X', 'DiffServ', 'WRED', 'GNS3', 'iperf3'],
  },
  {
    name: 'Network management system',
    course: 'CSCI 5180 Network Management & Automation',
    window: 'Spring 2026',
    scenes: 'netman',
    summary: 'A small system that looks after five Cisco routers. It watches them, backs them up, and undoes a change that breaks the network.',
    notes: [
      {
        topic: 'Device monitoring', demo: 'monitoring',
        body: 'A Python SNMP poller feeds a Prometheus exporter I wrote. Grafana shows CPU, memory, and traffic and errors for each interface.',
      },
      {
        topic: 'Configuration backups',
        body: 'A Flask and MongoDB service that moves each config through stages: beta, golden running, golden, plus a nightly copy.',
      },
      {
        topic: 'Automatic rollback', demo: 'rollback',
        body: 'Jenkins runs a ping test after every change. If it passes, the config is kept. If it fails, the old one goes back on. Every router also gets backed up at night.',
      },
      {
        topic: 'Provisioning',
        body: 'Router setup with Netmiko, NAPALM, Ansible, Jinja2 and NETCONF.',
      },
    ],
    stack: ['Python', 'SNMP', 'Prometheus', 'Grafana', 'Flask', 'MongoDB', 'Jenkins', 'Netmiko', 'NAPALM', 'Ansible', 'NETCONF'],
  },
  {
    name: 'Routing: enterprise to Internet',
    course: 'CSCI 5170 IP Routing Protocols & Policies · enterprise and ISP labs',
    window: '2025 — 2026',
    scenes: 'routing',
    summary: 'How routers pick a path, inside one network and between networks. Configured by hand on Cisco routers, then broken on purpose.',
    notes: [
      {
        topic: 'Route convergence', demo: 'rip',
        body: 'RIP, EIGRP and OSPFv2/v3 (single and multi-area) with redistribution. Failover times come from the debug logs.',
      },
      {
        topic: 'ISP policy', demo: 'isp-policy',
        body: 'An ISP edge with separate route-maps for customers, peers and transit, and communities that decide who gets which routes.',
      },
      {
        topic: 'Peering and transit',
        body: 'Some customers on static routes, some on eBGP, two upstream ASes for transit and peering, plus BGP path selection and filtering.',
      },
      {
        topic: 'Traffic engineering', demo: 'te',
        body: 'VLANs, trunks, STP/RSTP and HSRP, then MPLS with RSVP-TE tunnels to steer traffic.',
      },
      {
        topic: 'Dual-stack networks',
        body: 'IPv4 and IPv6 side by side, with IPsec tunnels and NAT-PT.',
      },
    ],
    stack: ['BGP', 'OSPF', 'RIP', 'EIGRP', 'Route-maps', 'MPLS', 'RSVP-TE', 'IPsec', 'IPv6', 'Cisco IOS'],
  },
  {
    name: 'Network applications in C/C++',
    course: 'CSCI 5273 Network Systems',
    window: 'Fall 2025',
    scenes: 'proxy',
    summary: 'Networking from the socket up, in C and C++: servers, a caching proxy, my own file transfer protocol and a small distributed file system.',
    notes: [
      {
        topic: 'Socket programming',
        body: 'Multithreaded TCP and UDP servers, and a file transfer protocol I built on top of UDP.',
      },
      {
        topic: 'Caching proxy', demo: 'cache',
        body: 'An HTTP proxy with pipelining, persistent connections, a cache keyed by MD5, prefetching and a URL blocklist.',
      },
      {
        topic: 'Distributed storage',
        body: 'Splits files into chunks, keeps extra copies, and uses an MD5 hash to pick where each chunk goes.',
      },
    ],
    stack: ['C / C++', 'POSIX threads', 'Sockets', 'HTTP', 'PostgreSQL'],
  },
];

// Before networking — the ML years. Kept, because they explain the agents.
export const earlier = [
  {
    name: 'Schizo AI',
    note: 'A ResNet that looks for early signs of schizophrenia in EEG signals and shows what it based the answer on. Presented at ICADDI 2024.',
    year: '2023–24',
  },
  {
    name: 'Tenali',
    note: 'A legal assistant to help courts get through their backlog. Won Smart India Hackathon 2022 on the DRDO track.',
    year: '2022',
  },
  {
    name: 'Green Guru',
    note: 'Tells farmers which crop to plant, and what’s wrong with a leaf from a photo.',
    year: '2022–23',
  },
];

export const roles = [
  { org: 'AppSynergies', title: 'ML Research Intern', year: '2024', note: 'Built models that cut fake profiles on a dating app by 35%.' },
  { org: 'IIT Bhilai', title: 'Research Intern', year: '2023–24', note: 'Credit scoring based on how people spend, so they could get loans without collateral.' },
  { org: 'AutoSky Aerospace (IISc)', title: 'Project Intern', year: '2023', note: 'Improved night-time object detection from drones by 20% with YOLOv8.' },
  { org: 'Brane Enterprises', title: 'Software Development Intern', year: '2022', note: 'A FastAPI and Redis backend that validates ML models in the background.' },
  { org: 'Amazon ML Summer School', title: 'ML Apprentice', year: '2022', note: 'Selected for the 2022 batch.' },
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
