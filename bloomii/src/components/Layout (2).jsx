import { useLocation } from 'react-router-dom'
import { Header } from './Header.jsx'
import { Footer } from './Footer.jsx'
import { Toast } from './ui.jsx'

const BARE_ROUTES = ['/login', '/signup', '/forgot']

export function Layout({ children }) {
  const location = useLocation()
  const bare = BARE_ROUTES.includes(location.pathname)

  if (bare) {
    return (
      <main className="main main-bare">
        {children}
        <Toast />
      </main>
    )
  }

  return (
    <div className="site">
      <Header />
      <main className="main">{children}</main>
      <Footer />
      <Toast />
    </div>
  )
}
