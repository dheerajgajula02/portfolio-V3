// Turns a lab's topology (content/<course>/labs/<slug>.json) into a replay
// scene: the lab's own devices and links, narrated step by step.
// Hand-tuned flows/states per lab live in app/data/<course>/labScenes.js.

const KIND = {
  spine: 'switch', leaf: 'switch', core: 'switch', access: 'switch', switch: 'switch',
  router: 'router', lb: 'lb', server: 'server', vm: 'host', host: 'host', client: 'client',
  storage: 'storage', cloud: 'svc', svc: 'svc', ctrl: 'ctrl',
};
const LINK = { peer: 'peer', uplink: 'data', access: 'data', mgmt: 'mgmt', wan: 'data', virtual: 'ctrl' };

// Drop link labels that would sit on a device box or on another label.
const nodeW = (n) => n.w ?? Math.max(n.kind === 'host' ? 38 : 46, n.label.length * 6.9 + 20);
const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
function clearLabels(nodes, links) {
  const boxes = Object.values(nodes).map((n) => ({ x0: n.x - nodeW(n) / 2 - 2, x1: n.x + nodeW(n) / 2 + 2, y0: n.y - 14, y1: n.y + 14 }));
  const placed = [];
  return links.map(([a, b, kind, label]) => {
    if (!label) return [a, b, kind];
    const x = (nodes[a].x + nodes[b].x) / 2;
    const y = (nodes[a].y + nodes[b].y) / 2 - 5;
    const w = label.length * 6.1;
    const box = { x0: x - w / 2 - 2, x1: x + w / 2 + 2, y0: y - 10, y1: y + 3 };
    if (boxes.some((o) => overlaps(box, o)) || placed.some((o) => overlaps(box, o))) return [a, b, kind];
    placed.push(box);
    return [a, b, kind, label];
  });
}

const clip = (s, n = 150) => (s && s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);

export function labScene(lab, override = {}) {
  const topo = lab.topology || { nodes: [], links: [] };
  if (!topo.nodes?.length) return null;
  const xs = topo.nodes.map((n) => n.x ?? 50);
  const ys = topo.nodes.map((n) => n.y ?? 50);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const sx = (x) => (x1 === x0 ? 260 : 56 + ((x - x0) / (x1 - x0)) * 408);
  const sy = (y) => (y1 === y0 ? 150 : 48 + ((y - y0) / (y1 - y0)) * 214);

  const nodes = {};
  for (const n of topo.nodes) {
    nodes[n.id] = { x: Math.round(sx(n.x ?? 50)), y: Math.round(sy(n.y ?? 50)), label: n.label || n.id, kind: KIND[n.role] || 'switch' };
  }
  const links = (topo.links || [])
    .filter((l) => nodes[l.a] && nodes[l.b])
    .map((l) => [l.a, l.b, LINK[l.kind] || 'data', l.label && l.label.length <= 14 ? l.label : undefined]);

  const steps = (lab.steps || []).slice(0, 10).map((st, i) => ({
    t: 2400 * (i + 1),
    who: `step ${i + 1}`,
    msg: clip(st.title && st.detail ? `${st.title}: ${st.detail}` : st.title || st.detail),
  }));

  const allNodes = override.ownTopology ? override.nodes : { ...nodes, ...(override.nodes || {}) };
  const allLinks = clearLabels(allNodes, (override.links || links).filter(([a, b]) => allNodes[a] && allNodes[b]));

  return {
    id: `lab-${lab.slug}`,
    tab: lab.number || lab.title,
    question: lab.title,
    title: lab.number,
    caption: override.caption || (override.steps
      ? 'The lab topology, animated from the lab write-up. Simplified: one box can stand for a group of devices.'
      : 'The lab topology, narrated step by step. Device roles and links come from the lab write-up.'),
    nodes: allNodes,
    links: allLinks,
    groups: override.groups,
    labelDx: override.labelDx,
    base: { status: { label: 'Lab topology', tone: 'up' }, flows: [], ...(override.base || {}) },
    idle: clip(lab.objective, 170) || 'Lab topology',
    steps: override.steps || steps,
    end: override.end || (override.steps || steps).length * 2400 + 3000,
  };
}
