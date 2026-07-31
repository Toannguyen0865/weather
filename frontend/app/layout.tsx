import type { Metadata } from 'next'
import './globals.css'
import ThemeToggle from '../components/ThemeToggle'

export const metadata: Metadata = {
  title: 'Weather Dashboard',
  description: 'A premium weather dashboard application',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <div style={{ flex: 1 }}>
          {children}
        </div>
        <footer style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)', fontSize: '0.9rem', borderTop: '1px solid var(--glass-border)', background: 'var(--glass-bg)' }}>
          <p>&copy; {new Date().getFullYear()} Weather Dashboard. Created with ❤️</p>
        </footer>
        <ThemeToggle />
      </body>
    </html>
  )
}
