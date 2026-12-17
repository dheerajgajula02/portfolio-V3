import NetworkShell from '../_components/NetworkShell';
import { bands } from '../_data/ai/topics';

export const metadata = {
  title: { default: 'AI Networking — Dheeraj Gajula', template: '%s — Dheeraj Gajula' },
  description: 'GPU collectives, RDMA, Ultra Ethernet and OpenAI’s MRC, explained through interactive packet walkthroughs.',
  openGraph: {title: 'AI Networking — Dheeraj Gajula', url: '/ai-networking', type: 'website'},
};

export default function Layout({children}) {
  return (
    <NetworkShell base="/ai-networking" title="AI Networking" bands={bands}>
      {children}
    </NetworkShell>
  );
}
