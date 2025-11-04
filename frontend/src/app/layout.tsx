import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Gen AI Recruitment Assistant',
  description: 'AI-powered job application assistant',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white shadow-sm border-b">
          <div className="container py-4">
            <h1 className="text-2xl font-bold text-primary-600">
              AI Job Apply
            </h1>
          </div>
        </nav>
        <main className="min-h-screen py-8">
          {children}
        </main>
        <footer className="bg-white border-t py-6 mt-12">
          <div className="container text-center text-gray-600 text-sm">
            Gen AI Recruitment Assistant
          </div>
        </footer>
      </body>
    </html>
  )
}
