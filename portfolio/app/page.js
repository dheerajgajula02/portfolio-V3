// Portfolio v3 — automated deploy via Jenkins CI/CD
const EXPERIENCE = [
  {
    role: 'Production Engineer Intern — Network',
    org: 'Meta',
    period: 'May 2026 – Aug 2026',
    loc: 'Menlo Park, CA · Internship',
    bullets: [
      'Event-driven multi-agent orchestration with MCP for autonomous RCA of WhatsApp calling incidents — ~50% cut in on-call triage time.',
      'Cross-product performance platform (20+ agents, anomaly detection, fan-out) over WhatsApp / Instagram / Facebook / CDN at billion-user scale with SEV-scoped reporting.',
    ],
  },
  {
    role: 'Software Engineer I',
    org: 'Versa Networks',
    period: 'Jun 2024 – Aug 2025',
    loc: 'Bangalore, IN',
    bullets: [
      'High-throughput Go + Cassandra services at 30k req/s (3k sustained), Prometheus + Grafana. Python / BigQuery pipelines over VirusTotal feeds.',
      'Threat model: −9% FP, −15% FN; RL sliding-window threshold tuning. Docker / K8s → GCP, zero-downtime.',
    ],
  },
  {
    role: 'Software Engineer Intern',
    org: 'Versa Networks',
    period: 'Feb 2024 – Jun 2024',
    loc: 'Bangalore, IN',
    bullets: [
      'Device-usage analytics across enterprise appliances — billing turnaround 7 days → <1 hour. FSM-based anomaly detection on director logs; MongoDB / Pydantic, Flask / FastAPI, Docker Compose.',
    ],
  },
];

const OTHER_EXPERIENCE = [
  {
    role: 'ML Research Intern',
    org: 'AppSynergies (Minglewise)',
    period: 'Jan 2024 – Mar 2024',
    loc: 'Remote',
    bullets: ['Fraud / fake-profile −35% (3-model ensemble); NER on bios, ResNet + DeepFace for image checks, FastAPI on Cloud Run.'],
  },
  {
    role: 'Research Intern — Project Niramaya',
    org: 'IIT Bhilai',
    period: 'Apr 2023 – Jan 2024',
    loc: 'Remote',
    bullets: ['Alt. credit scoring from transactional SMS (NER / RNN, K-Means 78%), DeepFace + OpenCV liveness, Flask on EC2 + NGINX.'],
  },
  {
    role: 'Project Intern',
    org: 'AutoSky Aerospace, IISc',
    period: 'Nov 2023 – Dec 2023',
    loc: 'Bangalore, IN',
    bullets: ['Low-light drone detection — custom histogram equalisation on YOLOv8, +20% nighttime accuracy.'],
  },
  {
    role: 'Software Development Intern',
    org: 'Brane Enterprises',
    period: 'Jul 2022 – Aug 2022',
    loc: 'Remote',
    bullets: ['FastAPI + Redis backend for automated ML-model validation pipelines.'],
  },
  {
    role: 'ML Apprentice',
    org: 'Amazon — Summer School',
    period: 'Jun 2022 – Dec 2022',
    loc: 'Remote',
    bullets: ['Selected for competitive apprenticeship; intensive training in ML, DL and industrial AI.'],
  },
];

const PROJECTS = [
  {
    name: 'Network Automation Lab',
    period: 'Jan 2026 – Present',
    stack: 'Python · Netmiko · NAPALM · Ansible · NETCONF · Jenkins',
    desc: 'Automated BGP / OSPF deployment and validation on Cisco routers. Flask tooling for config generation, diff checks and web provisioning; Ansible + Jinja2 + NETCONF workflows; SNMP / Wireshark / Scapy observability with GitHub / Jenkins CI.',
  },
  {
    name: 'Enterprise Network Labs',
    period: 'Sep 2025 – Present',
    stack: 'VLAN · STP/RSTP · HSRP · OSPF · MPLS / RSVP-TE · IPsec · IPv6',
    desc: 'Fault-tolerant multi-site topologies: VLANs, 802.1Q, STP / RSTP, HSRP; DHCP, NAT / PAT; multi-area OSPFv2/v3 with redistribution; MPLS / RSVP-TE traffic engineering; dual-stack IPsec and NAT-PT, verified via Wireshark / IOS.',
  },
  {
    name: 'Network Applications',
    period: 'Sep 2025 – Present',
    stack: 'C / C++ · POSIX · Sockets · PostgreSQL / SQLite',
    desc: 'Multithreaded TCP / UDP servers, HTTP proxy and custom UDP file-transfer. RFC-compliant parsing, pipelining, caching; POSIX threading, URL filtering, chat service, and chunked distributed FS with MD5 placement.',
  },
  {
    name: 'Schizo AI',
    period: 'Sep 2023 – Jan 2024',
    stack: 'ResNet · GradCAM · EEG · FastAPI',
    desc: 'ResNet on multi-channel EEG for early schizophrenia detection with GradCAM; ASR + CWT (Morse) denoising; lightweight cached inference on 8 GB RAM.',
  },
  {
    name: 'Green Guru',
    period: 'Oct 2022 – May 2023',
    stack: 'Random Forest · NLP · ResNet · CV',
    desc: 'Crop recommendation from geo / weather / soil; ANN / NLP advisory chatbot; ResNet leaf-disease classifier with remediation.',
  },
  {
    name: 'Tenali — SIH 2022 Winner (DRDO, PS NR-1174)',
    period: 'May 2022 – Aug 2022',
    stack: 'NLP · TF-IDF · Hugging Face · LLM',
    desc: 'Legal-assistance engine: precedent matching via TF-IDF / cosine, ANN urgency classifier and LLM summarisation. Winner, Smart India Hackathon (DRDO track).',
  },
];

const HIGHLIGHTS = [
  { cls: 'g-teal', value: '30k req/s', label: 'high-throughput Go + Cassandra services @ Versa Networks' },
  { cls: 'g-amber', value: '20+ agents', label: 'MCP orchestration platform over WhatsApp / IG / FB / CDN @ Meta' },
  { cls: 'g-blue', value: '~50%', label: 'cut in on-call triage via autonomous root-cause analysis' },
];

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/75 backdrop-blur">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between px-6 py-3.5">
        <a href="#" className="font-mono text-[11px] tracking-wide text-muted hover:text-ink">
          <span className="text-acc">❯</span> dg<span className="text-dim">@</span>boulder<span className="text-dim">:~$</span>
        </a>
        <nav className="hidden items-center gap-5 font-mono text-[11px] tracking-wide text-dim sm:flex">
          <a href="#experience" className="transition-colors hover:text-muted">
            <span className="text-acc/60">01</span> experience
          </a>
          <a href="#education" className="transition-colors hover:text-muted">
            <span className="text-acc/60">02</span> education
          </a>
          <a href="#projects" className="transition-colors hover:text-muted">
            <span className="text-acc/60">03</span> projects
          </a>
          <a href="#other" className="transition-colors hover:text-muted">
            <span className="text-acc/60">04</span> other
          </a>
          <a href="#stack" className="transition-colors hover:text-muted">
            <span className="text-acc/60">05</span> stack
          </a>
        </nav>
        <a
          href="/dheeraj_gajula_resume.pdf"
          target="_blank"
          className="rounded-lg border border-line bg-panel px-3.5 py-1.5 font-mono text-[11px] tracking-wide text-muted transition-colors hover:border-line2 hover:text-ink"
        >
          resume
        </a>
      </div>
    </header>
  );
}

function Terminal() {
  const steps = [
    ['1', 'cu-boulder', '2025–27'],
    ['2', 'meta', '2026 intern'],
    ['3', 'versa-networks', '2024–25'],
    ['4', 'iit-bhilai', '2023–24'],
  ];
  return (
    <div className="terminal-glow overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line bg-panel2 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6159]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28CA42]" />
        </div>
        <span className="font-mono text-[11px] tracking-wide text-dim">dg@boulder — zsh</span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-acc/80">
          <span className="h-1.5 w-1.5 rounded-full bg-acc" />
          up
        </span>
      </div>
      <div className="grid-dots p-5 font-mono text-[11px] leading-6 sm:text-[11.5px]">
        <div className="text-dim">
          <span className="text-acc">❯</span> cat ~/profile
        </div>
        <div className="mt-3 grid grid-cols-[70px_1fr] gap-x-4 gap-y-1">
          <span className="text-dim">name</span> <span className="text-ink">Dheeraj Gajula</span>
          <span className="text-dim">current</span> <span className="text-ink">MS in Computer Science (Network Engineering) @ CU Boulder — 2025–27</span>
          <span className="text-dim">prev</span> <span className="text-muted">Prod. Engineer Intern (Network) @ Meta — 2026</span>
          <span className="text-dim"></span> <span className="text-muted">SWE @ Versa Networks — 2024–25</span>
          <span className="text-dim">focus</span> <span className="text-muted">network automation · dist. systems · MCP agents</span>
          <span className="text-dim">loc</span> <span className="text-muted">based in united states</span>
        </div>
        <div className="mt-4 text-dim">
          <span className="text-acc">❯</span> traceroute ~/career
        </div>
        <div className="mt-2 space-y-1">
          {steps.map(([n, host, ttl]) => (
            <div key={n} className="grid grid-cols-[28px_1fr_88px]">
              <span className="text-dim">[{n}]</span>
              <span className="text-muted">{host}</span>
              <span className="text-right text-dim">{ttl}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-dim">
          <span className="text-acc">❯</span> <span className="inline-block h-3 w-2 animate-pulse bg-ink/80" />
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-[1080px] px-6 pb-16 pt-14 sm:pt-20">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_440px]">
        <div>
          <div className="mb-5 flex">
            <div className="relative -rotate-[1.1deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[0_0_0_1px_rgba(167,139,250,0.04)_inset,0_2px_16px_rgba(0,0,0,0.25)]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-acc shadow-[0_0_6px_rgba(167,139,250,0.55)]" />
              <span className="font-mono text-[11px] tracking-wide text-dim">
                skill<span className="text-acc">:</span>
              </span>
              <span className="relative font-mono text-[11.5px] tracking-wide text-ink">
                I can make it happen
                <svg
                  className="absolute -bottom-[5px] left-0 h-[6px] w-full text-acc/60"
                  viewBox="0 0 120 6"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M1 3.5 Q 30 0.5, 60 3.2 T 119 2.8"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.95"
                  />
                </svg>
              </span>
              <svg
                width="80"
                height="100"
                viewBox="0 0 80 100"
                fill="none"
                className="pointer-events-none absolute left-[calc(100%-6px)] top-[6px] text-acc"
                aria-hidden
              >
                <path
                  d="M 2 12 C 28 2, 68 36, 36 85"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.95"
                />
                <path
                  d="M 44.5 79.5 L 36 85 L 37.5 75"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.95"
                />
              </svg>
            </div>
          </div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-acc/90">
            SOFTWARE AND NETWORK SYSTEMS
          </p>
          <h1 className="mt-5 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[36px] lg:text-[36px]">
            Hey, I&rsquo;m Dheeraj
            <br />
            <span className="text-dim">— a </span>
            <span className="text-acc">network software engineer</span>.
          </h1>
          <p className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-muted">
            M.S. Computer Science (Network Engineering) @ CU Boulder. Previously{' '}
            <span className="text-ink">Production Engineer Intern (Network) @ Meta</span> and SWE @ Versa
            Networks.
          </p>
          <p className="mt-3 max-w-[56ch] text-[14px] leading-relaxed text-dim">
            I build where packets meet platforms — from BGP / OSPF and Netmiko / NAPALM to
            high-concurrency Go services and event-driven multi-agent orchestration with MCP.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <a
              href="mailto:dheeraj.cuboulder@gmail.com"
              className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-line2"
            >
              email
            </a>
            <a
              href="https://github.com/dheerajgajula02"
              target="_blank"
              className="rounded-lg border border-line px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-line2 hover:text-ink"
            >
              github
            </a>
            <a
              href="https://www.linkedin.com/in/dheerajgajula/"
              target="_blank"
              className="rounded-lg border border-line px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-line2 hover:text-ink"
            >
              linkedin
            </a>
            <a
              href="/dheeraj_gajula_resume.pdf"
              target="_blank"
              className="rounded-lg bg-ink px-4 py-2 font-mono text-xs font-medium text-bg transition-colors hover:bg-white"
            >
              resume.pdf
            </a>
          </div>
          <p className="mt-4 font-mono text-[11px] text-acc">dheeraj.cuboulder@gmail.com</p>
        </div>
        <div className="lg:sticky lg:top-24">
          <Terminal />
        </div>
      </div>
    </section>
  );
}

function Highlights() {
  return (
    <section className="mx-auto max-w-[1080px] px-6 pb-16">
      <div className="grid gap-3 sm:grid-cols-3">
        {HIGHLIGHTS.map((h) => (
          <div key={h.value} className={`gcard ${h.cls} p-5`}>
            <div className="font-mono text-xl font-medium tracking-tight text-ink">{h.value}</div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{h.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionLabel({ n, title, path }) {
  return (
    <div className="mb-9 flex items-baseline justify-between border-b border-line pb-3">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[11px] tracking-widest text-acc/70">{n}</span>
        <h2 className="font-mono text-xs uppercase tracking-widest text-ink">{title}</h2>
      </div>
      <span className="hidden font-mono text-[11px] tracking-wide text-dim/70 sm:block">{path}</span>
    </div>
  );
}

function Experience() {
  return (
    <section id="experience" className="rise mx-auto max-w-[1080px] scroll-mt-20 px-6 py-16">
      <SectionLabel n="01" title="Experience" path="~/experience" />
      <div className="border-t border-line">
        {EXPERIENCE.map((e, i) => (
          <div
            key={e.org + e.role}
            className="group grid grid-cols-[36px_1fr] gap-x-4 border-b border-line py-7 transition-colors sm:grid-cols-[48px_1fr_auto] sm:gap-x-8"
          >
            <span className="pt-0.5 font-mono text-[12px] text-dim transition-colors group-hover:text-acc">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="text-[14.5px] font-medium leading-snug text-ink">
                {e.role} <span className="font-normal text-muted">— {e.org}</span>
              </h3>
              <p className="mt-1 font-mono text-[11px] text-dim sm:hidden">
                {e.period} · {e.loc}
              </p>
              <ul className="mt-3 space-y-1.5">
                {e.bullets.map((b, j) => (
                  <li
                    key={j}
                    className="border-l border-line pl-3 text-[13.5px] leading-relaxed text-muted transition-colors group-hover:border-line2"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hidden pt-0.5 text-right font-mono text-[11px] leading-relaxed text-dim sm:block">
              <div>{e.period}</div>
              <div>{e.loc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function OtherExperience() {
  return (
    <section id="other" className="relative rise mx-auto max-w-[1080px] scroll-mt-20 px-6 py-16">
      <div className="pointer-events-none mb-6 flex justify-start xl:absolute xl:-left-32 xl:bottom-20 xl:mb-0 2xl:-left-40">
        <div className="-rotate-[4deg] xl:-rotate-[25deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[0_0_0_1px_rgba(167,139,250,0.04)_inset,0_2px_16px_rgba(0,0,0,0.25)] backdrop-blur-[2px]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-acc shadow-[0_0_6px_rgba(167,139,250,0.55)]" />
          <span className="font-mono text-[11px] tracking-wide text-dim">
            skill<span className="text-acc">:</span>
          </span>
          <span className="relative font-mono text-[11.5px] tracking-wide text-ink">
            I&rsquo;m curious
            <svg
              className="absolute -bottom-[5px] left-0 h-[6px] w-full text-acc/60"
              viewBox="0 0 120 6"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden
            >
              <path
                d="M1 3.5 Q 30 0.5, 60 3.2 T 119 2.8"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.95"
              />
            </svg>
          </span>
        </div>
      </div>
      <SectionLabel n="04" title="Other Experience" path="~/experience/other" />
      <div className="border-t border-line">
        {OTHER_EXPERIENCE.map((e, i) => (
          <div
            key={e.org + e.role}
            className="group grid grid-cols-[36px_1fr] gap-x-4 border-b border-line py-7 transition-colors sm:grid-cols-[48px_1fr_auto] sm:gap-x-8"
          >
            <span className="pt-0.5 font-mono text-[12px] text-dim transition-colors group-hover:text-acc">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="text-[14.5px] font-medium leading-snug text-ink">
                {e.role} <span className="font-normal text-muted">— {e.org}</span>
              </h3>
              <p className="mt-1 font-mono text-[11px] text-dim sm:hidden">
                {e.period} · {e.loc}
              </p>
              <ul className="mt-3 space-y-1.5">
                {e.bullets.map((b, j) => (
                  <li
                    key={j}
                    className="border-l border-line pl-3 text-[13.5px] leading-relaxed text-muted transition-colors group-hover:border-line2"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hidden pt-0.5 text-right font-mono text-[11px] leading-relaxed text-dim sm:block">
              <div>{e.period}</div>
              <div>{e.loc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="relative rise mx-auto max-w-[1080px] scroll-mt-20 px-6 py-16">
      <div className="pointer-events-none mb-6 flex justify-end xl:absolute xl:-right-28 xl:top-44 xl:mb-0 2xl:-right-36">
        <div className="-rotate-[3deg] xl:-rotate-[22deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[0_0_0_1px_rgba(167,139,250,0.04)_inset,0_2px_16px_rgba(0,0,0,0.25)] backdrop-blur-[2px]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-acc shadow-[0_0_6px_rgba(167,139,250,0.55)]" />
          <span className="font-mono text-[11px] tracking-wide text-dim">
            skill<span className="text-acc">:</span>
          </span>
          <span className="relative font-mono text-[11.5px] tracking-wide text-ink">
            I learn
            <svg
              className="absolute -bottom-[5px] left-0 h-[6px] w-full text-acc/60"
              viewBox="0 0 120 6"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden
            >
              <path
                d="M1 3.5 Q 30 0.5, 60 3.2 T 119 2.8"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.95"
              />
            </svg>
          </span>
        </div>
      </div>
      <SectionLabel n="03" title="Projects" path="~/projects/*.lab" />
      <div className="grid gap-3 sm:grid-cols-2">
        {PROJECTS.map((p, i) => (
          <div
            key={p.name}
            className="lift rounded-xl border border-line bg-panel/40 p-5 hover:border-line2 hover:bg-panel/70"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="font-mono text-[13px] font-medium tracking-tight text-ink">
                <span className="mr-2 text-dim">[{String(i + 1).padStart(2, '0')}]</span>
                {p.name}
              </h3>
              <span className="font-mono text-[11px] text-dim">{p.period}</span>
            </div>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-dim">{p.stack}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stack() {
  return (
    <section id="stack" className="rise mx-auto max-w-[1080px] scroll-mt-20 px-6 py-16">
      <SectionLabel n="05" title="Stack" path="~/stack" />
      <div className="rounded-xl border border-line bg-panel/30 p-6 sm:p-7">
        <dl className="grid gap-x-10 gap-y-5 lg:grid-cols-2">
          {[
            ['Protocols', 'TCP/IP · IPv4/IPv6 · ARP · STP/RSTP · DNS · DHCP · NAT/PAT · RIP · EIGRP · OSPFv2/v3 · MPLS · RSVP-TE · IPsec · BGP · SDN'],
            ['Languages', 'Python · Go · C/C++ · Java · Bash · SQL (PostgreSQL) · HTML/CSS'],
            ['Data & Infra', 'PostgreSQL · BigQuery · Cassandra · MongoDB · InfluxDB · Redis · SQLite · Firebase · Linux · Docker · Kubernetes · GCP · AWS · NGINX · Prometheus · Grafana · Wireshark · GNS3'],
            ['Automation', 'IaC · Netmiko · NAPALM · Ansible · Jinja2 · NETCONF · Flask · FastAPI · Jenkins · CI/CD'],
            ['Agentic & ML', 'MCP · multi-agent orchestration · autonomous RCA · TensorFlow · PyTorch · scikit-learn · OpenCV · Hugging Face · GradCAM/LIME/SHAP · ResNet · DeepFace · YOLOv8'],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1.5">
              <dt className="font-mono text-[11px] uppercase tracking-widest text-dim">{k}</dt>
              <dd className="text-[13.5px] leading-relaxed text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education" className="relative rise mx-auto max-w-[1080px] scroll-mt-20 px-6 py-16">
      <div className="pointer-events-none mb-6 flex justify-start xl:absolute xl:-left-32 xl:top-0 xl:mb-0 2xl:-left-40">
        <div className="-rotate-[4deg] xl:-rotate-[24deg] inline-flex items-center gap-2 rounded-full border border-acc/20 bg-acc/[0.07] px-3.5 py-1.5 shadow-[0_0_0_1px_rgba(167,139,250,0.04)_inset,0_2px_16px_rgba(0,0,0,0.25)] backdrop-blur-[2px]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-acc shadow-[0_0_6px_rgba(167,139,250,0.55)]" />
          <span className="font-mono text-[11px] tracking-wide text-dim">
            skill<span className="text-acc">:</span>
          </span>
          <span className="relative font-mono text-[11.5px] tracking-wide text-ink">
            I do hard things
            <svg
              className="absolute -bottom-[5px] left-0 h-[6px] w-full text-acc/60"
              viewBox="0 0 120 6"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden
            >
              <path
                d="M1 3.5 Q 30 0.5, 60 3.2 T 119 2.8"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.95"
              />
            </svg>
          </span>
        </div>
      </div>
      <SectionLabel n="02" title="Education" path="~/education" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="lift rounded-xl border border-line bg-panel/30 p-6 hover:border-line2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[14px] font-medium text-ink">University of Colorado Boulder</h3>
            <span className="font-mono text-[11px] text-dim">Aug 2025 – May 2027</span>
          </div>
          <p className="mt-1 text-[13.5px] text-muted">M.S. Computer Science — Network Engineering · GPA 3.8 / 4.0</p>
          <div className="neon-coursework mt-3.5 flex flex-wrap gap-1.5 pl-4">
            {[
              'Enterprise Networks',
              'Network Systems',
              'Machine Learning',
              'Network Management & Automation',
              'IP Routing Protocols & Policies',
              'Software Defined Networking (SDN)',
              'Advanced Network Automation',
              'Data Center Networks',
            ].map((c) => (
              <span key={c} className="neon-pill">
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="lift rounded-xl border border-line bg-panel/30 p-6 hover:border-line2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[14px] font-medium text-ink">Dayananda Sagar College of Engineering</h3>
            <span className="font-mono text-[11px] text-dim">Nov 2020 – May 2024</span>
          </div>
          <p className="mt-1 text-[13.5px] text-muted">B.E. Computer Science & Engineering · 8.78 / 10.0 · Bangalore, IN</p>
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-dim">
            Data Structures & Algorithms · Database Systems · Operating Systems · Computer Networks · Cloud Computing · Automata Theory · Software Engineering · Machine Learning · Deep Learning · NLP · Computer Vision · Statistical Foundations for AI/ML · Linear Algebra · Probability & Statistics
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel/20 p-5">
          <h4 className="font-mono text-[11px] uppercase tracking-widest text-dim">Publication</h4>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
            <span className="font-medium text-ink">Explainable AI in the Context of Schizophrenia</span> — ICADDI, Jan 2024. GradCAM / LIME / SHAP over ResNet on ASR-denoised, CWT(Morse)-transformed EEG.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-panel/20 p-5">
          <h4 className="font-mono text-[11px] uppercase tracking-widest text-dim">Awards</h4>
          <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-muted">
            <li>
              <span className="text-ink">SIH 2022 — Winner</span> (DRDO, PS NR-1174) — Ministry of Education
            </li>
            <li>
              <span className="text-ink">UNESCO Hackathon — Finalist</span> (Top 200, Best Contributor)
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-6 font-mono text-[11px] leading-relaxed text-dim">
        Certifications — ServiceNow Certified Developer · Cyber Security (CDAC) · NLP (Infosys) · ML for All (UoL)
      </p>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-[1080px] px-6 pb-10 pt-6">
      <div className="flex flex-col gap-1 border-t border-line pt-6 font-mono text-[11px] leading-relaxed text-dim sm:flex-row sm:justify-between">
        <span>© 2026 Dheeraj Gajula · boulder, co</span>
        <span>dheerajgajula.com</span>
      </div>
    </footer>
  );
}

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Highlights />
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="h-px bg-line" />
        </div>
        <Experience />
        <Education />
        <Projects />
        <OtherExperience />
        <Stack />
      </main>
      <Footer />
    </>
  );
}
