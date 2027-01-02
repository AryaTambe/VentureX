import { Chakra_Petch, Inter, Orbitron } from 'next/font/google'
import '@/index.css'

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'swap',
})

const chakraPetch = Chakra_Petch({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-chakra-petch',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata = {
  title: 'Venture X | E-Cell × KIIC',
  description: 'Explore Venture X events by E-Cell and KIIC.',
  openGraph: {
    title: 'Venture X | E-Cell × KIIC',
    description: 'Explore Venture X events by E-Cell and KIIC.',
    siteName: 'Venture X',
    type: 'website',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#050506',
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${orbitron.variable} ${chakraPetch.variable} ${inter.variable}`}
    >
      <body className="bg-bg-primary text-text-primary antialiased selection:bg-brand-crimson/35 selection:text-white">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
