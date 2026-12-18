import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import "./globals.css";
export const metadata: Metadata = {
  title: 'Htet Aung Khant — Backend engineer & systems builder',
  description: 'I build dependable APIs, connected products, and the systems behind the experience.',
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
