// Illustrations of the three roles, using the same playback clock as the labs.
const pathA = { path: ['a', 'l1', 's1', 'l3', 'c'], n: 3 };
const pathB = { path: ['b', 'l2', 's2', 'l3', 'c'], n: 3 };
const spare = { path: ['b', 'l2', 's1', 'l3', 'c'], n: 4 };

export const workScenes = [
  {
    id: 'triage', title: 'Finding a failing optic',
    caption: 'Illustration of the incident triage I built at Meta. The network and readings are examples.',
    nodes: {
      s1: { x: 148, y: 50, label: 'spine-1', kind: 'router' },
      s2: { x: 372, y: 50, label: 'spine-2', kind: 'router' },
      l1: { x: 67, y: 161, label: 'leaf-1', kind: 'switch' },
      l2: { x: 195, y: 161, label: 'leaf-2', kind: 'switch' },
      l3: { x: 325, y: 161, label: 'leaf-3', kind: 'switch' },
      l4: { x: 453, y: 161, label: 'leaf-4', kind: 'switch' },
      a: { x: 67, y: 251, label: 'host A', kind: 'host' },
      b: { x: 195, y: 251, label: 'host B', kind: 'host' },
      c: { x: 325, y: 251, label: 'host C', kind: 'host' },
      d: { x: 453, y: 251, label: 'host D', kind: 'host' },
      agent: { x: 466, y: 50, label: 'MCP', kind: 'ctrl' },
    },
    links: [
      ...['s1','s2'].flatMap(s => ['l1','l2','l3','l4'].map(l => [s,l])),
      ['l1','a'], ['l2','b'], ['l3','c'], ['l4','d'], ['s2','agent','ctrl'],
    ],
    base: { status: { label: 'Healthy', tone: 'up' }, flows: [pathA, pathB] },
    idle: 'Both spines carry traffic. All eight uplinks are healthy.',
    steps: [
      { t: 2400, who: 'Monitor', tone: 'down', msg: 'Leaf 3 reports 3.1% packet loss.', status: { label: 'Packet loss', tone: 'down' }, links: { 's2|l3': 'down' }, nodes: { l3: 'down' }, flows: [pathA] },
      { t: 4600, who: 'Orchestrator', msg: 'Three agents investigate the same incident over MCP.', nodes: { agent: 'hot' }, flows: [pathA, { path: ['agent','s2'], tone: 'control' }] },
      { t: 7000, who: 'Telemetry', tone: 'agent', msg: 'CRC errors are climbing on spine-2, port et3.', nodes: { s2: 'down' } },
      { t: 9300, who: 'Topology', msg: 'Only one uplink is affected. Spine 1 can carry both flows.', links: { 's1|l3': 'active' } },
      { t: 11600, who: 'Diagnosis', tone: 'agent', msg: 'The counters and path point to a degraded optic on et3.' },
      { t: 13900, who: 'Mitigation', msg: 'Drain et3 and shift the affected traffic to spine 1.', flows: [pathA, spare], links: { 's2|l3': 'off', 's1|l3': 'changed' }, nodes: { s2: 'idle', l3: 'ok' }, status: { label: 'Rerouting', tone: 'warn' } },
      { t: 16200, who: 'Check', tone: 'up', msg: 'Loss returns to 0%. The on-call engineer gets the incident report.', status: { label: 'Resolved', tone: 'up' }, nodes: { agent: 'ok' } },
    ],
    end: 21200,
  },
  {
    id: 'autoscale', title: 'Autoscaling the Go API',
    caption: 'Illustration of my autoscaling work at Versa. Traffic levels and instance counts are examples.',
    base: { status: { label: 'Steady', tone: 'up' }, scale: { traffic: 1, serving: 1 } },
    idle: 'One API instance handles the initial traffic. The bars show its load.',
    steps: [
      {
        t: 2500, who: 'Traffic', tone: 'warn', msg: 'Requests double. The first instance is now busy.',
        status: { label: 'High load', tone: 'warn' }, scale: { traffic: 2, serving: 1 },
      },
      {
        t: 4900, who: 'Scale out', msg: 'The autoscaler starts a second instance. The first keeps serving requests.',
        status: { label: 'Scaling out', tone: 'warn' }, scale: { traffic: 2, serving: 1, starting: 1 },
      },
      {
        t: 7700, who: 'Ready', tone: 'up', msg: 'The second instance is ready. The load balancer splits requests between both.',
        status: { label: 'Balanced', tone: 'up' }, scale: { traffic: 2, serving: 2 },
      },
      {
        t: 10500, who: 'Traffic', tone: 'warn', msg: 'Traffic doubles again. Both instances are running at high load.',
        status: { label: 'High load', tone: 'warn' }, scale: { traffic: 4, serving: 2 },
      },
      {
        t: 12800, who: 'Scale out', msg: 'Two more instances start. Only the ready pair receives traffic.',
        status: { label: 'Scaling out', tone: 'warn' }, scale: { traffic: 4, serving: 2, starting: 2 },
      },
      {
        t: 15400, who: 'Balanced', tone: 'up', msg: 'Four instances share four times the traffic. Load per instance is back to baseline.',
        status: { label: 'Balanced', tone: 'up' }, scale: { traffic: 4, serving: 4 },
      },
    ],
    end: 19900,
  },
  {
    id: 'billing', title: 'From device logs to billing',
    caption: 'Illustration of the usage pipeline I automated during my Versa internship.',
    nodes: {
      a: { x: 72, y: 67, label: 'Device A', kind: 'host' },
      b: { x: 72, y: 228, label: 'Device B', kind: 'host' },
      logs: { x: 200, y: 148, label: 'Logs', kind: 'svc' },
      state: { x: 345, y: 148, label: 'State machine', kind: 'router' },
      anomaly: { x: 446, y: 50, label: 'Anomalies', kind: 'ctrl' },
      usage: { x: 446, y: 248, label: 'Usage', kind: 'svc' },
    },
    links: [['a','logs'],['b','logs'],['logs','state'],['state','anomaly'],['state','usage']],
    base: { status: { label: 'Collecting', tone: 'up' }, flows: [{ path: ['a','logs'] },{ path: ['b','logs'] }] },
    idle: 'Appliances produce inconsistent records of device usage.',
    steps: [
      { t: 2000, who: 'Ingest', msg: 'Python collects the device events for processing.', nodes: { logs: 'changed' }, flows: ['a','b'].map(id => ({ path: [id,'logs','state'] })) },
      { t: 4600, who: 'Validation', tone: 'warn', msg: 'The state machine flags inconsistent transitions.', nodes: { anomaly: 'hot' }, flows: [{ path: ['logs','state','anomaly'], tone: 'warn' }], status: { label: 'Checking', tone: 'warn' } },
      { t: 7200, who: 'Usage', msg: 'Track each device’s state to calculate billable usage.', nodes: { usage: 'ok' }, flows: [{ path: ['logs','state','usage'], tone: 'up' }] },
      { t: 9600, who: 'Billing', tone: 'up', msg: 'The automated run finishes in under an hour, down from seven days.', status: { label: 'Under 1 hour', tone: 'up' } },
    ],
    end: 14500,
  },
];
