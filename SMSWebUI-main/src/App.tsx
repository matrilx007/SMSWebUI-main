import { BrowserRouter as Router } from 'react-router-dom'
import { AppRouter } from '@/router'
import { ThemeProvider } from '@/components/custom/theme-provider'
import { AuthProvider } from '@/contexts/auth-context'
import { Toaster } from '@/components/ui/sonner'

function App() {
  const basename = import.meta.env.BASE_URL || '/'

  return (
    <div className="font-sans antialiased" style={{ fontFamily: 'var(--font-inter)' }}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <AuthProvider>
          <Router basename={basename}>
            <AppRouter />
          </Router>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </div>
  )
}

export default App
