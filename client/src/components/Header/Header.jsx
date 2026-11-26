import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, Cpu, LayoutGrid, ShoppingCart, ShieldCheck, Newspaper,
  User, LogOut, ClipboardList, Shield, Menu, X, ChevronDown, UserCircle, Heart, Bell, Search, Sun, Moon, Monitor, Check, Package, Gift, Zap, Loader2
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCompare } from '../../context/CompareContext.jsx'
import { useNotification } from '../../context/NotificationContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { getProducts } from '../../services/product.service.js'
import { formatPrice } from '../../utils/formatPrice.js'
import aiBuildLogo from '../../assets/images/ai_build_logo.jpg'

const NAV_LINKS = [
  { to: '/products', label: 'Sản phẩm',  icon: LayoutGrid },
  { to: '/builder',  label: 'PC Builder', icon: Cpu        },
  { to: '/news',     label: 'Tin tức',    icon: Newspaper  },
  { to: '/warranty', label: 'Bảo hành',   icon: ShieldCheck},
]

export default function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { compareItems } = useCompare()
  const { notifications, setNotifications } = useNotification()
  const { theme, setTheme, resolvedTheme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)
  const [notiOpen,    setNotiOpen]    = useState(false)
  const [activeLink,  setActiveLink]  = useState(location.pathname)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  const userMenuRef = useRef(null)
  const themeMenuRef = useRef(null)

  /* ── Live Product Search Debounce ── */
  useEffect(() => {
    const query = searchQuery.trim()
    if (!query) {
      setSearchResults([])
      setSearchLoading(false)
      return
    }

    setSearchLoading(true)
    const timer = setTimeout(() => {
      getProducts({ q: query })
        .then((items) => {
          setSearchResults(Array.isArray(items) ? items.slice(0, 6) : [])
        })
        .catch(() => setSearchResults([]))
        .finally(() => setSearchLoading(false))
    }, 200)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    navigate(`/products?q=${encodeURIComponent(query)}`)
    setSearchFocused(false)
  }

  const handleSelectProduct = (product) => {
    navigate(`/products/${product.id}`)
    setSearchFocused(false)
    setSearchQuery('')
  }

  /* ── Scroll-based glassmorphic transition ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Track active nav link ── */
  useEffect(() => {
    setActiveLink(location.pathname)
    setMobileOpen(false)
  }, [location.pathname])

  /* ── Close user & theme dropdowns on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const isActive = (path) => {
    if (path === '/products') return activeLink.startsWith('/products')
    if (path === '/news') return activeLink.startsWith('/news')
    return activeLink === path
  }

  return (
    <>
      <header
        className={`navbar ${scrolled ? 'navbar-scrolled' : 'navbar-top'}`}
      >
        <div className="page-container">
          <div className="flex h-16 items-center justify-between gap-2">

            {/* ── Logo (AI BUILD — Smart PC Store & AI Advisor) ── */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
              <div className="relative h-9 w-9 rounded-xl overflow-hidden border border-cyan-500/40 shadow-sm bg-slate-950 shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src={aiBuildLogo}
                  alt="AI BUILD — Smart PC Store & AI Advisor"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="leading-tight hidden sm:block">
                <span className="block text-sm font-black text-slate-900 dark:text-white tracking-tight whitespace-nowrap">
                  AI <span className="text-indigo-600 dark:text-cyan-400">BUILD</span>
                </span>
                <span className="block text-[8px] font-bold text-slate-500 dark:text-slate-400 tracking-[0.06em] uppercase whitespace-nowrap">
                  Smart PC & AI
                </span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-0.5 relative flex-shrink-0">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => {
                const active = isActive(to)
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`nav-link !px-2 !py-1.5 !text-xs font-semibold ${active ? 'nav-link-active' : ''}`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                    {/* Animated sliding underline */}
                    {active && (
                      <motion.span
                        layoutId="activeNavUnderline"
                        className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* ── Right Controls ── */}
            <div className="flex items-center gap-1 flex-shrink-0 min-w-0">

              {/* Vòng quay may mắn */}
              <button
                onClick={() => window.dispatchEvent(new Event('openSpinWheel'))}
                className="hidden xl:inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white rounded-xl px-2.5 py-1.5 transition-all whitespace-nowrap flex-shrink-0 border border-indigo-200/70 dark:border-indigo-800/70 shadow-sm cursor-pointer"
                title="Săn voucher ưu đãi"
              >
                <Gift className="h-3.5 w-3.5 shrink-0" />
                <span>Voucher</span>
              </button>

              {/* Search */}
              <div className="relative hidden md:block z-50 flex-shrink">
                <form onSubmit={handleSearchSubmit} className="flex items-center bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-full px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
                  <Search className="h-3.5 w-3.5 text-slate-400 mr-1.5 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Tìm sản phẩm..." 
                    className="bg-transparent border-none outline-none text-xs w-20 md:w-24 lg:w-24 xl:w-28 2xl:w-36 focus:w-28 lg:focus:w-32 xl:focus:w-36 2xl:focus:w-44 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-200"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  />
                  {searchLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500 ml-1 shrink-0" />}
                  {searchQuery && !searchLoading && (
                    <button 
                      type="button" 
                      onClick={() => { setSearchQuery(''); setSearchResults([]); }}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white ml-1"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </form>

                <AnimatePresence>
                  {searchFocused && searchQuery.trim().length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 8, scale: 0.98 }} 
                      animate={{ opacity: 1, y: 0, scale: 1 }} 
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-0 mt-2 w-80 xl:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 p-2"
                    >
                      <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Sản phẩm gợi ý</span>
                        {searchLoading && <span className="text-[10px] text-indigo-600 dark:text-indigo-400">Đang tìm...</span>}
                      </div>

                      {searchLoading && searchResults.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-indigo-500" /> Đang tải kết quả...
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div className="py-4 px-2 text-center text-xs text-slate-500 dark:text-slate-400">
                          Không tìm thấy sản phẩm nào khớp với "{searchQuery}"
                        </div>
                      ) : (
                        <div className="max-h-[300px] overflow-y-auto space-y-1">
                          {searchResults.map((p) => (
                            <div 
                              key={p.id} 
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectProduct(p);
                              }}
                              className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-800/70 rounded-xl cursor-pointer transition-colors group"
                            >
                              <div className="w-11 h-11 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0 overflow-hidden p-1 border border-slate-200 dark:border-slate-700 group-hover:border-indigo-300 dark:group-hover:border-indigo-600">
                                {p.imageUrls?.[0] ? (
                                  <img src={p.imageUrls[0]} alt={p.name} className="w-full h-full object-contain" />
                                ) : (
                                  <Package className="h-5 w-5 text-indigo-500" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                  {p.name}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-black font-mono">
                                    {formatPrice(p.price)}
                                  </span>
                                  <span className="badge badge-neutral text-[10px] py-0 px-1.5 uppercase">
                                    {p.category}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* View all results button */}
                      <div className="pt-2 mt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSearchSubmit(e);
                          }}
                          className="w-full py-2 px-3 text-xs font-bold text-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Search className="h-3.5 w-3.5" /> Xem tất cả kết quả cho "{searchQuery}"
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Selector (Light / Dark / System) */}
              <div className="relative flex-shrink-0" ref={themeMenuRef}>
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((v) => !v)}
                  className="relative flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all cursor-pointer shadow-xs"
                  title="Chọn chủ đề giao diện (Sáng / Tối / Tự động)"
                  aria-label="Chọn chủ đề giao diện"
                >
                  {theme === 'dark' ? (
                    <Moon className="h-4 w-4 text-indigo-400" />
                  ) : theme === 'light' ? (
                    <Sun className="h-4 w-4 text-amber-500" />
                  ) : (
                    <Monitor className="h-4 w-4 text-cyan-500" />
                  )}
                  <span className="hidden 2xl:inline text-[11px] font-bold">
                    {theme === 'dark' ? 'Tối' : theme === 'light' ? 'Sáng' : 'Tự động'}
                  </span>
                  <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${themeMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {themeMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card-hover p-1.5 z-50"
                    >
                      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Chủ đề giao diện
                      </div>
                      {[
                        { key: 'light', label: 'Giao diện Sáng', icon: Sun, color: 'text-amber-500' },
                        { key: 'dark', label: 'Giao diện Tối', icon: Moon, color: 'text-indigo-400' },
                        { key: 'system', label: 'Theo hệ thống', icon: Monitor, color: 'text-cyan-500' },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setTheme(item.key);
                            setThemeMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            theme === item.key
                              ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <item.icon className={`h-4 w-4 ${item.color}`} />
                            <span>{item.label}</span>
                          </div>
                          {theme === item.key && <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Compare */}
              <Link
                to="/compare"
                className="nav-icon-btn hidden sm:flex"
                title="So sánh sản phẩm"
                aria-label="So sánh"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18 3v18"/><path d="M6 3v18"/><path d="m15 6 3-3 3 3"/><path d="m3 18 3 3 3-3"/></svg>
                {(compareItems || []).length > 0 && (
                  <motion.span
                    key={(compareItems || []).length}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white shadow-sm pointer-events-none"
                  >
                    {(compareItems || []).length}
                  </motion.span>
                )}
              </Link>

              {/* Notifications */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => { setNotiOpen(v => !v); if ((notifications || []).some(n => n.unread)) setNotifications((notifications || []).map(n => ({...n, unread: false}))) }}
                  className="nav-icon-btn"
                  title="Thông báo"
                  aria-label="Thông báo"
                >
                  <Bell className="h-4 w-4" />
                  {(notifications || []).some(n => n.unread) && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
                  )}
                </button>
                <AnimatePresence>
                  {notiOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card-hover p-3 z-50"
                    >
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Thông báo</h4>
                      {(notifications || []).length === 0 ? <p className="text-xs text-slate-500 dark:text-slate-400">Chưa có thông báo nào</p> : (
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {(notifications || []).map(n => (
                            <div key={n.id} className="p-2 bg-slate-50 dark:bg-slate-800/80 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                              {n.text || n.message}
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="nav-icon-btn"
                title="Danh sách yêu thích"
                aria-label="Yêu thích"
              >
                <Heart className="h-4 w-4" />
                {wishlistCount > 0 && (
                  <motion.span
                    key={wishlistCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm pointer-events-none"
                  >
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </motion.span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="nav-icon-btn text-ink-muted hover:text-brand hover:bg-brand-50"
                title="Giỏ hàng"
                aria-label="Giỏ hàng"
              >
                <ShoppingCart className="h-4 w-4" />
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1,   opacity: 1 }}
                    className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white shadow-sm pointer-events-none"
                  >
                    {count > 9 ? '9+' : count}
                  </motion.span>
                )}
              </Link>

              {/* User Menu or Auth buttons */}
              {user ? (
                <div className="relative flex-shrink-0" ref={userMenuRef}>
                  <button
                    id="user-menu-btn"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="btn btn-outline btn-sm flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold px-2.5 py-1.5 h-9"
                  >
                    <User className="h-3.5 w-3.5 text-brand shrink-0" />
                    <span className="hidden sm:inline max-w-[90px] xl:max-w-[120px] truncate">
                      {user.fullName || user.email}
                    </span>
                    <ChevronDown className={`h-3 w-3 transition-transform shrink-0 ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -8 }}
                        animate={{ opacity: 1, scale: 1,    y: 0  }}
                        exit={{    opacity: 0, scale: 0.95, y: -8 }}
                        transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                        className="absolute right-0 top-full mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900
                                   border border-slate-200 dark:border-slate-800 shadow-card-hover p-1.5 z-50"
                      >
                        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.email}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wide">{user.role}</p>
                        </div>
                        <Link to="/profile"
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => setUserMenuOpen(false)}>
                          <UserCircle className="h-4 w-4" /> Hồ sơ cá nhân
                        </Link>
                        <Link to="/orders"
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => setUserMenuOpen(false)}>
                          <ClipboardList className="h-4 w-4" /> Đơn hàng của tôi
                        </Link>
                        {user.role === 'admin' && (
                          <Link to="/admin"
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                            onClick={() => setUserMenuOpen(false)}>
                            <Shield className="h-4 w-4" /> Quản trị Admin
                          </Link>
                        )}
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); navigate('/') }}
                          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm
                                     text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors mt-1 border-t border-slate-100 dark:border-slate-800 pt-2"
                        >
                          <LogOut className="h-4 w-4" /> Đăng xuất
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
                  <Link to="/login"    className="btn btn-ghost btn-sm whitespace-nowrap text-xs font-semibold !px-2.5 !py-1.5 h-8">Đăng nhập</Link>
                  <Link to="/register" className="btn btn-primary btn-sm whitespace-nowrap text-xs font-semibold !px-3 !py-1.5 h-8 shadow-brand-sm">Đăng ký</Link>
                </div>
              )}

              {/* Mobile toggle */}
              <button
                className="lg:hidden nav-icon-btn"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{    opacity: 0, height: 0      }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="lg:hidden overflow-hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              <nav className="page-container py-3 space-y-2">
                <form onSubmit={(e) => { handleSearchSubmit(e); setMobileOpen(false); }} className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Tìm kiếm sản phẩm..." 
                    className="bg-transparent border-none outline-none text-sm w-full text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </form>

                {/* Quick actions for mobile */}
                <div className="pt-1 pb-1">
                  <button
                    onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event('openSpinWheel')); }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl"
                  >
                    <Gift className="h-4 w-4" /> Vòng quay Voucher
                  </button>
                </div>

                <div className="pb-1">
                  <div className="p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl flex items-center gap-1">
                    {[
                      { key: 'light', label: 'Sáng', icon: Sun, color: 'text-amber-500' },
                      { key: 'dark', label: 'Tối', icon: Moon, color: 'text-indigo-400' },
                      { key: 'system', label: 'Hệ thống', icon: Monitor, color: 'text-cyan-500' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setTheme(item.key)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          theme === item.key
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pb-1">
                  <Link
                    to="/compare"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl"
                  >
                    <span>So sánh sản phẩm</span>
                    {(compareItems || []).length > 0 && (
                      <span className="badge badge-brand text-[10px] py-0 px-1.5">
                        {(compareItems || []).length}
                      </span>
                    )}
                  </Link>
                </div>

                {NAV_LINKS.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors
                      ${isActive(to) ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </Link>
                ))}
                <div className="divider !my-2" />
                {user ? (
                  <>
                    <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <UserCircle className="h-4 w-4" /> Hồ sơ cá nhân
                    </Link>
                    <Link to="/orders" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <ClipboardList className="h-4 w-4" /> Đơn hàng
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <Shield className="h-4 w-4" /> Quản trị Admin
                      </Link>
                    )}
                    <button onClick={() => { logout(); setMobileOpen(false); navigate('/') }} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40">
                      <LogOut className="h-4 w-4" /> Đăng xuất
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <Link to="/login"    onClick={() => setMobileOpen(false)} className="btn btn-outline flex-1 text-center py-2 text-sm">Đăng nhập</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary flex-1 text-center py-2 text-sm">Đăng ký</Link>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer so content doesn't hide under sticky navbar */}
      <div className="h-16" />
    </>
  )
}
