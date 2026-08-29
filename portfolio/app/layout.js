import './globals.css';

export const metadata = {
  title: 'Dheeraj Gajula — Network Systems',
  description:
    'M.S. Network Engineering @ CU Boulder. Previously Production Engineer Intern (Network) @ Meta · SWE @ Versa Networks. Network automation, distributed systems, agentic orchestration.',
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'Dheeraj Gajula — Network Systems',
    description: 'Network automation · Distributed systems · Agentic orchestration — BGP to MCP.',
    url: 'https://dheerajgajula.com',
    siteName: 'dheerajgajula.com',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
