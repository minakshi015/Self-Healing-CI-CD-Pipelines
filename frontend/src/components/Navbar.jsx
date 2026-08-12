import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar({ user }) {
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => location.pathname === path

  const handleNavClick = (path) => {
    if (path === '/') {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/')
      }
      return
    }

    if (location.pathname === '/') {
      if (path === '/about') {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      if (path === '/contact') {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }

    navigate(path)
  }

  const getInitial = () => {
    if (user?.username) return user.username[0].toUpperCase()
    if (user?.email) return user.email[0].toUpperCase()
    return 'U'
  }

  const getName = () => {
    if (user?.username) return user.username
    if (user?.email) return user.email.split('@')[0]
    return 'User'
  }

  return (
    <>
      <nav className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-50 shadow-sm">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#4f46e5] rounded-xl flex items-center justify-center shadow-sm">
              <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">AutoHeal CI/CD</span>
          </Link>

          <div className="absolute inset-x-0 flex justify-center pointer-events-none">
            <div className="flex items-center gap-8 pointer-events-auto">
              {[
                { label: 'Home', path: '/' },
                { label: 'About', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <button
                  key={link.path}
                  onClick={() => handleNavClick(link.path)}
                  className={`text-sm font-medium transition-colors cursor-pointer ${
                    isActive(link.path) ? 'text-[#4f46e5]' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-800">{getName()}</div>
                  <div className="text-xs text-green-600">Connected</div>
                </div>
                <div className="w-9 h-9 bg-[#4f46e5] rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                  {getInitial()}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </nav>

    </>
  )
}