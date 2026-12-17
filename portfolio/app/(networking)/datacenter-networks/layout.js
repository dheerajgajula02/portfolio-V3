import NetworkShell from '../_components/NetworkShell';
import { course } from '../_data/dcn/course';
import { rackBands, labOwners } from '../_data/dcn/content';

export const metadata = {
  title: { default: course.title, template: '%s — Dheeraj Gajula' },
  description: course.lede,
  openGraph: {title: 'Datacenter Networks — Dheeraj Gajula', url: '/datacenter-networks', type: 'website'},
};

export default function Layout({children}) {
  return (
    <NetworkShell base="/datacenter-networks" title={course.title} bands={rackBands} owner={labOwners}>
      {children}
    </NetworkShell>
  );
}
