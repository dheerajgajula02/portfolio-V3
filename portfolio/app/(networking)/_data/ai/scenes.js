import { hol, rdma, incast, ecmp, conga, multiplane, optics, b4 } from './fabric.js';

// One clock drives packet movement, device states, and the seekable event log.
// Every path names the physical or logical hops used in that phase.
const node = (label, x, y, kind = 'server') => ({label, x, y, kind});
const sw = (label, x, y) => node(label, x, y, 'switch');
const flow = (route, tone = 'traffic', n = 3, speed = 1.3) => ({path: route.split(' '), tone, n, speed});
const event = (who, msg, label, flows, badges = {}, tone = 'up', changes = {}) =>
  ({who, msg, status: {label, tone}, flows, badges, tone, ...changes});
function scene(id, title, nodes, edges, idle, steps, base = {}) {
  return {
    id, tab: title, title, nodes, links: edges.split(' ').map(pair => pair.split('-')),
    base: {status: {label: 'Ready', tone: 'up'}, ...base}, idle,
    steps: steps.map((step, i) => ({...step, t: (i+1)*4600})), end: (steps.length+1)*4600,
  };
}
const paths = {
  tx: node('NIC A',63,150), a:sw('Path A',260,55), b:sw('Path B',260,154),
  c:sw('Path C',260,253), rx:node('NIC B',457,150),
};
const fan = 'tx-a tx-b tx-c a-rx b-rx c-rx';
const spread = [flow('tx a rx'),flow('tx b rx','warn'),flow('tx c rx','up')];
const lanes = ['a','b','c','d'];
const workers = Object.fromEntries(lanes.map((id,i)=>[id,node('GPU '+i,74,49+i*68)]));
const training = scene('training','A barrier across four ranks',
  {...workers, s:sw('Fabric',255,150), end:node('Barrier',440,150)}, 'a-s b-s c-s d-s s-end',
  'Four ranks finish compute together. Each owes one contribution before the next step can begin.', [
    event('Exchange','Three contributions travel at full rate. The amber transfer gets half the bandwidth.','In flight',
      lanes.map(id=>flow(id+' s end',id==='d'?'warn':'traffic',3,id==='d'?0.75:1.5)),{d:'½ rate'},'warn'),
    event('4 ms','The first three ranks are ready but still depend on the fourth.','3 of 4',
      [flow('d s end','warn',2,0.75)],{a:'wait',b:'wait',c:'wait',d:'sending',end:'blocked'},'warn'),
    event('8 ms','The last contribution arrives. All four ranks can start the next compute step.','4 of 4',
      lanes.map(id=>flow('end s '+id,'up',1)),{a:'run',b:'run',c:'run',d:'run',end:'released'}),
  ]);
const ringNodes = {a:node('GPU 0',112,76),b:node('GPU 1',408,76),c:node('GPU 2',408,239),d:node('GPU 3',112,239)};
const ring = ['a b','b c','c d','d a'].map(p=>flow(p,'traffic',2));
const collective = scene('ring','Ring all-reduce',ringNodes,'a-b b-c c-d d-a',
  'Each GPU splits its local gradient into four shards. Follow shard A clockwise.',[
    event('Reduce','GPU 0 sends A to GPU 1, which adds its own contribution. Other shards move in parallel.','Round 1',[flow('a b')],{a:'A₀',b:'A₀ + A₁'}),
    event('Scatter','Two more hops complete the sum for A at GPU 3. Each GPU now owns a different finished shard.','One sum each',[flow('b c'),flow('c d')],{a:'ΣB',b:'ΣC',c:'ΣD',d:'ΣA'}),
    event('Gather','Each GPU forwards a completed shard, then forwards the one it just received. No further addition is needed.','Sharing',ring),
    event('Result','After three gather rounds every GPU holds the same complete result.','Synchronized',[],Object.fromEntries(lanes.map(id=>[id,'A B C D']))),
  ]);
const cluster = scene('cluster','Two servers, two rails',{
  a:node('GPU 0',75,78),b:node('GPU 1',75,234),c:node('GPU 2',445,78),d:node('GPU 3',445,234),
  r:sw('Rail 0',260,78),s:sw('Rail 1',260,234)},'a-b c-d a-r r-c b-s s-d',
  'Each column of GPUs belongs to one server. The two horizontal rails connect the servers.',[
    event('Scale up','Local peers exchange shards through the internal GPU interconnect.','Local',[flow('a b'),flow('c d')],{a:'Server A',c:'Server B'}),
    event('Scale out','Corresponding peers on different servers use their adapters and separate rails.','Parallel rails',[flow('a r c'),flow('b s d','up')]),
    event('Cross rail','GPU 0 can reach GPU 3 by sending to its local peer first. This mapping spends local bandwidth to stay on rail 1.','Two stages',[flow('a b s d','warn')],{b:'relay'},'warn'),
  ]);
const write = scene('write','A one-sided RDMA Write',{
  a:node('Buffer A',68,72),b:node('NIC A',68,232),c:sw('IP fabric',260,232),d:node('NIC B',452,232),e:node('Buffer B',452,72)
},'a-b b-c c-d d-e','Both hosts register buffers. The destination shares its address and remote access key with the initiator.',[
  event('Post','The application posts a Write work request to the send queue. The adapter reads the local payload.','Work queued',[flow('a b')],{b:'send queue',e:'registered'}),
  event('RoCEv2','The adapter segments the data and sends it over UDP/IP. The receiving adapter validates the key and address.','On the wire',[flow('b c d')],{b:'UDP 4791',d:'check key'}),
  event('Place','The destination adapter writes the payload into the registered buffer. No remote CPU copy is needed.','Direct placement',[flow('d e','up')],{d:null,e:'written'}),
  event('ACK','The receiver acknowledges the reliable transfer. The remote application can use a separate notification to coordinate consumption.','Acknowledged',[flow('d c b','control',2)],{b:'completion'}),
]);
const spray = scene('spray','One message, three paths',paths,fan,
  'A sender numbers three packets and distributes them over paths with different delays.',[
    event('Spray','Packet 2 enters the slower middle path. Packets 1 and 3 can both arrive first.','Unequal delays',
      [flow('tx a rx','traffic',1),flow('tx b rx','warn',1,0.6),flow('tx c rx','up',1)],{a:'1',b:'2',c:'3'}),
    event('Place','The receiver records the positions of packets 1 and 3. It keeps a gap open for 2.','Gap at 2',[flow('b rx','warn',1)],{rx:'1 · 3'},'warn'),
    event('Finish','The delayed packet fills the gap. Reordering alone did not require retransmission.','Complete',[],{rx:'1 2 3'}),
  ]);
const mrc = scene('mrc','Path loss and selective repair',paths,fan,
  'One reliable connection uses multiple paths. Packet 2 takes B. Packets 1 and 3 use A and C.',[
    event('Loss','Path B fails. The receiver can still place the data that arrives over A and C.','B unavailable',[spread[0],spread[2]],{rx:'1 · 3',b:'loss'},'down',{nodes:{b:'down'},links:{'b|rx':'down'}}),
    event('Detect','The missing packet is declared lost. With no trimming signal, the sender stops selecting B.','B excluded',[flow('rx a tx','control',1)],{tx:'avoid B'},'warn'),
    event('Repair','The sender retransmits only packet 2 over C. The receiver keeps the payloads it already has.','Retry 2',[flow('tx c rx','up',2)],{c:'retry 2',rx:'1 · 3'}),
    event('Probe','The transfer completes. A separate probe tests B before it can carry data again.','Data complete',[flow('tx b','control',1)],{b:'probe',rx:'1 2 3',c:null}),
  ],{flows:spread});
const ecn = scene('ecn','A congested path',paths,fan,
  'Each entropy value identifies a path on a plane. The sender tracks the health of those choices.',[
    event('Mark','An internal switch marks a packet on path B. The full payload still reaches the receiver.','ECN on B',spread,{b:'marked',rx:'data + CE'},'warn'),
    event('Echo','Feedback associates the mark with the affected path. The return packet can take another route.','Feedback',[flow('rx a tx','control',1)],{tx:'B busy',rx:null},'warn'),
    event('Rebalance','The sender temporarily avoids B for new packets. This mark alone gives it no reason to retransmit the delivered payload.','A and C',[spread[0],spread[2]],{b:'cooling',tx:null}),
  ],{flows:spread});
const trim = scene('trim','Congestion and packet trimming',{
  tx:node('Sender',63,150),s:sw('Switch',260,150),rx:node('Receiver',454,150)
},'tx-s s-rx','A burst reaches a switch that supports trimming. Its data queue has run out of room.',[
  event('Trim','The switch removes the payload and forwards the small header at high priority.','Header only',[flow('tx s','warn'),flow('s rx','control',1)],{s:'queue full',rx:'header'},'warn'),
  event('NACK','The receiver identifies the missing payload from the header and requests a retransmission.','Loss signaled',[flow('rx s tx','control',2)],{rx:'NACK',tx:'repair'},'warn'),
  event('Retry','The sender can react to congestion and retry the missing payload without treating the link as failed.','Recovered',[flow('tx s rx','up')],{s:'draining',rx:'payload',tx:null}),
]);
const uet = scene('uet','From operation to packets',{
  app:node('Write',58,150),sem:node('Semantics',180,150),p:node('Delivery',329,150),
  cc:node('Congestion',329,55),sec:node('Security',329,249),wire:sw('Fabric',462,150)
},'app-sem sem-p p-cc p-sec p-wire','A fabric endpoint accepts a write operation. The blocks show responsibilities inside the endpoint.',[
  event('Semantics','The endpoint identifies the target memory and the operation requested by the application.','Write',[flow('app sem')],{sem:'target'}),
  event('Delivery','The packet delivery service tracks which parts of this operation have arrived and which need repair.','Track progress',[flow('sem p')],{p:'context'}),
  event('Policy','Congestion management limits data in flight. Security can protect packets before they cross the fabric.','Window open',[flow('cc p','control'),flow('p sec','control')],{cc:'budget'}),
  event('Send','Packets can travel over different paths. The delivery mode determines what must happen before completion.','In flight',[flow('p wire','up')],{p:'sent'}),
]);
const delivery = scene('delivery','Reliable unordered delivery',{
  tx:node('Sender',69,150),r:node('Receiver',252,150),
  a:node('Chunk 1',440,56),b:node('Chunk 2',440,154),c:node('Chunk 3',440,252)
},'tx-r r-a r-b r-c','The receiver has space for three chunks. The delivery context tracks which have arrived.',[
  event('3 arrives','Chunk 3 arrives first. The receiver records it without waiting for chunk 1.','1 of 3',[flow('tx r c')],{c:'present'}),
  event('1 arrives','Chunk 1 arrives. The remaining gap is at position 2.','2 of 3',[flow('tx r a')],{a:'present',b:'missing'},'warn'),
  event('Feedback','Selective feedback tells the sender what arrived. After detecting loss it can repair just the missing packet.','Repair 2',[flow('r tx','control')],{tx:'retry 2'}),
  event('Complete','The receiver fills position 2. All required chunks are present even though they arrived out of order.','3 of 3',[flow('tx r b','up')],{b:'present',tx:null,r:'complete'}),
]);
const credits = scene('credits','Two feedback loops',{
  a:node('Sender A',66,65),b:node('Sender B',66,235),s:sw('Fabric',254,150),r:node('Receiver',451,150)
},'a-s b-s s-r','Two streams share one destination. The fabric and the receiving adapter have different limits.',[
  event('Burst','Both senders inject at full rate. Queueing grows on the shared path.','Queue rising',[flow('a s r'),flow('b s r','warn')],{s:'ECN marks'},'warn'),
  event('NSCC','Congestion marks with elevated round-trip time tell the sender to reduce its sending window.','Network signal',[flow('r s a','control')],{a:'smaller window',s:'delay'}),
  event('RCCC','The receiving endpoint can grant credits across the competing senders to protect the destination.','Grants',[flow('r s a','up',1),flow('r s b','up',1)],{r:'credits',s:null,a:'grant',b:'grant'}),
  event('Pace','Where both controls apply, each sender must respect its network window and its receiver allowance.','Paced',[flow('a s r','up',1),flow('b s r','up',1)],{r:'draining'}),
]);
const retry = scene('retry','Local replay across one hop',{
  a:node('Source',55,150),b:sw('Leaf',185,150),c:sw('Spine',335,150),d:node('Target',463,150)
},'a-b b-c c-d','On a link with retry enabled, the transmitter retains a copy until its neighbor acknowledges the frame.',[
  event('Error','The spine detects a bad frame on the leaf-to-spine link.','Bad frame',[flow('b c','attack',1)],{b:'saved copy',c:'CRC error'},'down'),
  event('Feedback','The adjacent ports exchange link-local feedback. The source is outside this exchange.','Local feedback',[flow('c b','control',1)],{c:'retry'}),
  event('Replay','The leaf sends its buffered copy again. The repaired frame continues toward the target.','Recovered',[flow('b c d','up')],{c:'valid',b:null}),
]);
const steering = scene('steering','A compressed SRv6 route',{
  a:node('NIC',50,150),b:sw('Leaf',167,150),c:sw('Spine 1',305,65),d:sw('Spine 2',305,235),e:sw('Exit',458,150)
},'a-b b-c b-d c-e d-e','The sender encodes a sequence of forwarding instructions. The numbers below are illustrative port choices.',[
  event('Encode','The first instruction selects uplink 1 at the leaf. The next selects port 7 at the spine.','Route 1 · 7',[flow('a b')],{b:'1 → 7'}),
  event('Advance','The leaf forwards to spine 1. The next active instruction now points toward the exit.','Port 7',[flow('b c e')],{b:null,c:'7'}),
  event('Change','A later packet carries 2 then 7. The same leaf table sends this packet to spine 2.','Route 2 · 7',[flow('a b d e','up')],{b:'2 → 7',c:null,d:'7'}),
]);
const compare = scene('compare','From flow pinning to multipath',paths,fan,
  'Consider a large write over three equal-cost paths. The transport decides how much reordering is acceptable.',[
    event('RoCEv2','A conventional flow sticks to its hash choice to preserve packet order.','One path',[flow('tx b rx')],{b:'one flow'}),
    event('MRC','The sender spreads a reliable connection across paths. The receiver places data by address.','Multipath',spread,{b:null,rx:'place data'}),
    event('UET','For a reliable unordered operation the endpoint can vary entropy across packets. The actual path depends on the switch hash.','Vary entropy',[spread[0],spread[2]],{rx:'track gaps',tx:'entropy'}),
  ]);
const radix = scene('radix','Port budget at line rate',{
  a:sw('Tomahawk 5',113,83),b:sw('Tomahawk 6',113,226),
  c:node('800G ports',403,83),d:node('400G ports',403,226)
},'a-c a-d b-c','Radix counts ports. Start with the switch bandwidth and divide by the speed of a port.',[
  event('51.2T','51,200 Gb/s divided by 800 Gb/s gives 64 ports.','64 ports',[flow('a c')],{a:'51.2 Tb/s',c:'64 × 800G'}),
  event('Breakout','Halving port speed doubles the theoretical port count on the same chip.','128 ports',[flow('a d','warn',6)],{c:null,d:'128 × 400G'}),
  event('102.4T','Tomahawk 6 doubles the bandwidth budget. The same 128 ports can now run at 800 Gb/s.','128 faster ports',[flow('b c','up',6)],{a:null,d:null,b:'102.4 Tb/s',c:'128 × 800G'}),
]);
const reliability = scene('reliability','Finding a degraded link',paths,fan,
  'All three paths are up. Only one intermittently drops packets. The diagram shows an illustrative probe sequence.',[
    event('Probe','Send probes on known paths and compare results with interface error counters.','Testing',lanes.slice(0,3).map(id=>flow('tx '+id+' rx','control',1))),
    event('Isolate','Loss correlates with errors on the middle path. The link still reports up.','B suspect',[spread[0],flow('tx b','attack'),spread[2]],{b:'CRC rising'},'warn'),
    event('Drain','Exclude B from data placement while continuing to test it. Check whether the slow tail improves.','A and C',[spread[0],spread[2],flow('tx b','control',1)],{b:'probe only'},'warn',{links:{'b|rx':'off'}}),
    event('Restore','After repair and successful probes, gradually return traffic to the recovered path.','All paths',spread,{b:'healthy'},'up',{links:{'b|rx':'up'}}),
  ],{flows:spread});
export const scenarios = {
  'ai-traffic':[training], collectives:[collective], 'cluster-anatomy':[cluster], rdma:[write],
  pfc:[hol], 'congestion-control':[rdma], incast:[incast,credits], 'ecmp-ai':[ecmp],
  'load-balancing':[conga], spraying:[spray], uec:[uet], 'uet-transport':[delivery],
  'uet-congestion':[credits,trim], 'ue-link':[retry], mrc:[mrc,ecn,trim,steering],
  'srv6-sonic':[steering], transports:[compare], 'switch-silicon':[radix],
  multiplane:[multiplane], optics:[optics], reliability:[reliability], hyperscale:[b4],
};
