import type { Metadata, Viewport } from 'next'
import { Alice } from 'next/font/google'
import { SITE_CONFIG } from '@/lib/constants'
import { organizationSchema, localBusinessSchema, websiteSchema, composeTitle, composeDescription } from '@/lib/metadata'
import ThemeProvider from '@/components/shared/ThemeProvider'
import PublicChrome from '@/components/layout/PublicChrome'
import GoogleAnalytics from '@/components/shared/GoogleAnalytics'
import WebVitalsReporter from '@/components/shared/WebVitalsReporter'
import './globals.css'

// Self-hosted at build time. Previously loaded with a CSS @import inside
// globals.css, which is the slowest possible path: the browser had to fetch
// and parse the stylesheet before it could even discover the font request,
// serialising two round trips on the critical path. next/font also emits
// size-adjust fallback metrics, removing the layout shift on swap.
const alice = Alice({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-alice',
  fallback: ['Georgia', 'serif'],
})

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0f1c' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: composeTitle(SITE_CONFIG.name),
    // Short suffix: the previous `${fullName}` template added 43 characters to
    // every page that does not call generatePageMetadata, pushing them past the
    // SERP truncation point.
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: composeDescription(SITE_CONFIG.description),
  keywords: SITE_CONFIG.defaultKeywords.join(', '),
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: SITE_CONFIG.url,
    languages: {
      'en-KE': SITE_CONFIG.url,
      'x-default': SITE_CONFIG.url,
    },
  },
  openGraph: {
    type: 'website',
    locale: SITE_CONFIG.locale,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.fullName,
    title: `${SITE_CONFIG.fullName} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    images: [
      {
        url: `${SITE_CONFIG.url}/og-image.png`,
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.fullName,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.fullName} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    images: [`${SITE_CONFIG.url}/og-image.png`],
    site: SITE_CONFIG.twitterHandle,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={alice.variable} suppressHydrationWarning>
      <head>
        {/* Inline script to prevent theme flashing */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const stored = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const theme = stored || (prefersDark ? 'dark' : 'light');
                  document.documentElement.dataset.theme = theme;
                  document.documentElement.style.colorScheme = theme;
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })()
            `,
          }}
        />
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema()),
          }}
        />
        {/* WebSite SearchAction Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema()),
          }}
        />
        {/* Local Business Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema()),
          }}
        />
        {/* Fonts are self-hosted via next/font — no third-party origin to
            preconnect to. Only the API origin is worth a hint now. */}
        <link rel="dns-prefetch" href={SITE_CONFIG.apiUrl} />
      </head>
      <body className="font-sans antialiased bg-surface text-gray-900 transition-colors duration-300 ease-in-out">
        {/* Google Analytics 4 — script injected via component to avoid duplicate tags */}
        <GoogleAnalytics />
        {/* Web Vitals → GA4 reporter (renders nothing, side-effect only) */}
        <WebVitalsReporter />
        <ThemeProvider>
          <PublicChrome>
            {children}
          </PublicChrome>
        </ThemeProvider>
      </body>
    </html>
  )
}
