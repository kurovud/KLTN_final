import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, Cpu, LayoutGrid, ShoppingCart, ShieldCheck,
  User, LogOut, ClipboardList, Shield, Menu, X, ChevronDown, UserCircle, Heart, Bell, Search, Sun, Moon, Package, Gift, Zap, Loader2
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCompare } from '../../context/CompareContext.jsx'
import { useNotification } from '../../context/NotificationContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { getProducts } from '../../services/product.service.js'
import { formatPrice } from '../../utils/formatPrice.js'

const NAV_LINKS = [
  { to: '/products', label: 'Sản phẩm',  icon: LayoutGrid },
  { to: '/builder',  label: 'PC Builder', icon: Cpu        },
  { to: '/chatbot',  label: 'Chat AI',    icon: Bot        },
  { to: '/warranty', label: 'Bảo hành',   icon: ShieldCheck},
]

export default function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { compareItems } = useCompare()
  const { notifications, setNotifications } = useNotification()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notiOpen,    setNotiOpen]    = useState(false)
  const [activeLink,  setActiveLink]  = useState(location.pathname)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  const userMenuRef = useRef(null)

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

  /* ── Close user dropdown on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const isActive = (path) => {
    if (path === '/products') return activeLink.startsWith('/products')
    return activeLink === path
  }

  return (
    <>
      <header
        className={`navbar ${scrolled ? 'navbar-scrolled' : 'navbar-top'}`}
      >
        <div className="page-container">
          <div className="flex h-16 items-center justify-between gap-2 lg:gap-4">

            {/* ── Logo ── */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white text-sm font-black shadow-brand-md select-none">
                LA
              </div>
              <div className="leading-tight hidden xs:block">
                <span className="block text-base font-black text-ink tracking-tight">
                  LAPTOPAI
                </span>
                <span className="block text-[10px] font-semibold text-ink-faint tracking-[0.2em] uppercase">
                  TechShop AI
                </span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 relative flex-shrink-0">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => {
                const active = isActive(to)
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`nav-link px-2.5 py-1.5 text-xs xl:text-sm font-semibold ${active ? 'nav-link-active' : ''}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                    {/* Animated sliding underline */}
                    {active && (
                      <motion.span
                        layoutId="activeNavUnderline"
                        className="absolute bottom-0 left-2.5 right-2.5 h-0.5 rounded-full bg-brand"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* ── Right Controls ── */}
            <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">

              {/* Vòng quay may mắn */}
              <button
                onClick={() => window.dispatchEvent(new Event('openSpinWheel'))}
                className="hidden xl:inline-flex items-center gap-1.5 text-xs font-bold text-brand bg-brand-50 hover:bg-brand hover:text-white rounded-xl px-2.5 py-1.5 transition-all whitespace-nowrap flex-shrink-0 border border-brand-200/50 shadow-sm"
                title="Vòng quay may mắn"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Vòng quay</span>
              </button>

              {/* Tư vấn chọn máy */}
              <button
                onClick={() => window.dispatchEvent(new Event('openSpecQuiz'))}
                className="hidden 2xl:inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-500 hover:text-white rounded-xl px-2.5 py-1.5 transition-all whitespace-nowrap flex-shrink-0 border border-amber-200/50 shadow-sm"
                title="Tư vấn chọn cấu hình máy"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Tư vấn</span>
              </button>

              {/* Search */}
              <div className="relative hidden md:block z-50 flex-shrink-0">
                <form onSubmit={handleSearchSubmit} className="flex items-center bg-surface-100 rounded-full px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-brand focus-within:bg-white transition-all">
                  <Search className="h-3.5 w-3.5 text-ink-muted mr-1.5 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Tìm kiếm sản phẩm..." 
                    className="bg-transparent border-none outline-none text-xs w-28 md:w-36 lg:w-44 xl:w-56 focus:w-48 lg:focus:w-56 xl:focus:w-64 text-ink placeholder:text-ink-faint transition-all duration-200"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  />
                  {searchLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-brand ml-1 shrink-0" />}
                  {searchQuery && !searchLoading && (
                    <button 
                      type="button" 
                      onClick={() => { setSearchQuery(''); setSearchResults([]); }}
                      className="text-ink-faint hover:text-ink ml-1"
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
                      className="absolute top-full left-0 mt-2 w-80 xl:w-96 bg-white rounded-2xl shadow-card-hover border border-surface-200 overflow-hidden z-50 p-2"
                    >
                      <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-surface-100">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Gợi ý sản phẩm</span>
                        {searchLoading && <span className="text-[10px] text-brand">Đang tìm...</span>}
                      </div>

                      {searchLoading && searchResults.length === 0 ? (
                        <div className="py-4 text-center text-xs text-ink-muted flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-brand" /> Đang tải kết quả...
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div className="py-4 px-2 text-center text-xs text-ink-muted">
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
                              className="flex items-center gap-3 p-2 hover:bg-surface-50 rounded-xl cursor-pointer transition-colors group"
                            >
                              <div className="w-11 h-11 bg-surface-100 rounded-lg flex items-center justify-center shrink-0 overflow-hidden p-1 border border-surface-200 group-hover:border-brand-200">
                                {p.imageUrls?.[0] ? (
                                  <img src={p.imageUrls[0]} alt={p.name} className="w-full h-full object-contain mix-blend-multiply" />
                                ) : (
                                  <Package className="h-5 w-5 text-brand" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-ink truncate group-hover:text-brand transition-colors">
                                  {p.name}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-brand font-black">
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
                      <div className="pt-2 mt-1 border-t border-surface-100">
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSearchSubmit(e);
                          }}
                          className="w-full py-2 px-3 text-xs font-bold text-center text-brand hover:bg-brand-50 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Search className="h-3.5 w-3.5" /> Xem tất cả kết quả cho "{searchQuery}"
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Toggle Pill */}
              <button
                onClick={toggleTheme}
                className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all cursor-pointer shadow-xs"
                title={theme === 'dark' ? 'Đang bật Giao diện Tối — Nhấn để đổi sang Sáng' : 'Đang bật Giao diện Sáng — Nhấn để đổi sang Tối'}
                aria-label="Đổi giao diện sáng/tối"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="hidden xl:inline text-[11px] font-bold">Sáng</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-indigo-600" />
                    <span className="hidden xl:inline text-[11px] font-bold">Tối</span>
                  </>
                )}
              </button>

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
                <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0 ml-1">
                  <Link to="/login"    className="btn btn-ghost btn-sm whitespace-nowrap text-xs font-semibold px-3 py-1.5 h-9">Đăng nhập</Link>
                  <Link to="/register" className="btn btn-primary btn-sm whitespace-nowrap text-xs font-semibold px-3.5 py-1.5 h-9 shadow-brand-sm">Đăng ký</Link>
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
                <div className="grid grid-cols-2 gap-2 pt-1 pb-1">
                  <button
                    onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event('openSpinWheel')); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl"
                  >
                    <Gift className="h-4 w-4" /> Vòng quay
                  </button>
                  <button
                    onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event('openSpecQuiz')); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 rounded-xl"
                  >
                    <Zap className="h-4 w-4" /> Tư vấn cấu hình
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pb-1">
                  <Link
                    to="/compare"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl"
                  >
                    <span>So sánh</span>
                    {(compareItems || []).length > 0 && (
                      <span className="badge badge-brand text-[10px] py-0 px-1.5">
                        {(compareItems || []).length}
                      </span>
                    )}
                  </Link>
                  <button
                    onClick={toggleTheme}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl"
                  >
                    {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
                    <span>{theme === 'dark' ? 'Chế độ Sáng' : 'Chế độ Tối'}</span>
                  </button>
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
