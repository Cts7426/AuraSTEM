import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, FlaskConical, MessageSquare, Home, Microscope } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/')
    } catch (err) {
      console.error('Lỗi đăng xuất:', err)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon"><Microscope size={20} /></div>
          <span>AuraSTEM</span>
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/bang-dieu-khien" className={`btn btn-ghost ${location.pathname === '/bang-dieu-khien' ? 'active' : ''}`}>
                <MessageSquare size={18} />
                Trò chuyện
              </Link>
              <Link to="/phong-lab" className={`btn btn-ghost ${location.pathname === '/phong-lab' ? 'active' : ''}`}>
                <FlaskConical size={18} />
                Phòng Lab
              </Link>

              <div className="navbar-user">
                <span className="navbar-user-name">
                  {user.displayName || user.email}
                </span>
                <div className="navbar-avatar">
                  {getInitials(user.displayName || user.email)}
                </div>
                <button onClick={handleLogout} className="btn btn-ghost" title="Đăng xuất">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/" className="btn btn-ghost">
                <Home size={18} />
                Trang chủ
              </Link>
              <Link to="/dang-nhap" className="btn btn-primary btn-sm">
                Đăng nhập
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
