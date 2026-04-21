import type { Metadata } from 'next'
import Link from 'next/link'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'
export const metadata: Metadata = {
  title: 'CRM | Lead Pipeline',
  description: 'Sales lead management for consulting teams',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-stone-50 text-stone-900 antialiased">
        <nav className="border-b border-stone-200 bg-white px-6 py-4 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white" opacity="0.6"/>
                <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white" opacity="0.6"/>
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" opacity="0.3"/>
              </svg>
            </div>
            <span className="font-semibold text-stone-900 tracking-tight">Pipeline CRM</span>
          </Link>
          <span className="text-stone-300 text-sm">·</span>
          <span className="text-stone-500 text-sm">Consulting Team Workspace</span>
        </nav>
        <main className="min-h-screen">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  )
}
