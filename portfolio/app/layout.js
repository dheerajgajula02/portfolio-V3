import './globals.css';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';

const display = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});

const sans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400', '500'],
});

const description =
  'Network and infrastructure engineer. M.S. Network Engineering at CU Boulder; Production Engineer (Network) intern at Meta; previously Software Engineer at Versa Networks. Routing, automation, high-throughput services and multi-agent systems.';

export const metadata = {
  metadataBase: new URL('https://dheerajgajula.com'),
  title: 'Dheeraj Gajula — Network & Infrastructure Engineer',
  description,
  authors: [{ name: 'Dheeraj Gajula', url: 'https://dheerajgajula.com' }],
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'Dheeraj Gajula',
    description: 'Network and infrastructure engineer. Master’s student at CU Boulder, previously at Meta and Versa Networks.',
    url: 'https://dheerajgajula.com',
    siteName: 'dheerajgajula.com',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#081225',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
