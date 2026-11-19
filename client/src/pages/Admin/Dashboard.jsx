import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Package, ShoppingBag, Users,
  TrendingUp, ArrowUpRight, Clock, CheckCircle2,
  XCircle, AlertCircle, DollarSign, BarChart3, ChevronRight
} from 'lucide-react'
import { getAdminOrders, getAdminUsers } from '../../services/admin.service.js'
import { getProducts } from '../../services/product.service.js'
import { formatPrice } from '../../utils/formatPrice.js'
import { fadeSlideUp, staggerContainer } from '../../utils/motion.js'

/* ── Admin nav config ────────────────────────────────────────────────── */
const NAV_LINKS = [
  { to: '/admin',          label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/admin/analytics',label: 'Phân tích',    icon: BarChart3 },
  { to: '/admin/products', label: 'Sản phẩm',     icon: Package },
  { to: '/admin/orders',   label: 'Đơn hàng',     icon: ShoppingBag },
  { to: '/admin/users',    label: 'Người dùng',   icon: Users },
  { to: '/admin/coupons',  label: 'Mã giảm giá',  icon: ShoppingBag },
  { to: '/admin/reviews',  label: 'Đánh giá',     icon: LayoutDashboard },
  { to: '/admin/support',  label: 'Hỗ trợ',       icon: AlertCircle },
]

/* ── Reusable AdminLayout with sidebar ──────────────────────────────── */
export function AdminLayout({ children }) {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-surface-50 dark:bg-slate-950 text-ink dark:text-slate-100 transition-colors">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
        <div className="sticky top-16 p-4">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-ink-faint dark:text-slate-400">
            Quản trị viên
          </p>
          <nav className="space-y-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => {
              const active = pathname === to
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150
                    ${active
                      ? 'bg-brand text-white shadow-sm shadow-indigo-200 dark:shadow-none'
                      : 'text-ink-muted dark:text-slate-400 hover:bg-surface-50 dark:hover:bg-slate-800 hover:text-ink dark:hover:text-white'
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-8">
        {children}
      </main>
    </div>
  )
}

/* ── Status badge helper ─────────────────────────────────────────────── */
function OrderStatusBadge({ status }) {
  const map = {
    pending:    { cls: 'badge badge-warning',  label: 'Chờ xử lý' },
    processing: { cls: 'badge badge-brand',    label: 'Đang xử lý' },
    shipped:    { cls: 'badge badge-neutral',   label: 'Đang giao' },
    delivered:  { cls: 'badge badge-success',  label: 'Đã giao' },
    cancelled:  { cls: 'badge badge-danger',   label: 'Đã hủy' },
  }
  const { cls, label } = map[status] || { cls: 'badge badge-neutral', label: status }
  return <span className={cls}>{label}</span>
}

/* ── Stat card ───────────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, trend, color = 'brand' }) {
  const colorMap = {
    brand:   'bg-brand-50 dark:bg-brand-950/60 text-brand dark:text-brand-300',
    success: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    warning: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
    info:    'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400',
  }
  return (
    <motion.div variants={fadeSlideUp} className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold text-ink dark:text-white">{value}</p>
          {trend && (
            <p className="mt-1 flex items-center gap-1 text-xs text-positive-700 dark:text-emerald-400">
              <ArrowUpRight className="h-3.5 w-3.5" />{trend}
            </p>
          )}
        </div>
        <div className={`rounded-xl p-2.5 ${colorMap[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const [orders,   setOrders]   = useState([])
  const [users,    setUsers]    = useState([])
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([getAdminOrders(), getAdminUsers(), getProducts()])
      .then(([o, u, p]) => { setOrders(o); setUsers(u); setProducts(p) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  /* Derived stats */
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0)

  const avgOrderValue = orders.length > 0
    ? Math.round(totalRevenue / orders.length)
    : 0

  const recentOrders = [...orders].slice(-5).reverse()

  const activityFeed = [
    ...orders.slice(-3).map(o => ({
      id: `order-${o.id}`,
      icon: ShoppingBag,
      color: 'text-brand',
      bg: 'bg-brand-50',
      text: `Đơn hàng #${o.id} được tạo`,
      time: o.createdAt ? new Date(o.createdAt).toLocaleDateString('vi-VN') : 'Vừa xong',
    })),
    ...users.slice(-2).map(u => ({
      id: `user-${u.id}`,
      icon: Users,
      color: 'text-positive-700',
      bg: 'bg-emerald-50',
      text: `Khách hàng ${u.fullName || u.email} đăng ký`,
      time: u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : 'Gần đây',
    })),
  ]

  return (
    <AdminLayout>
      {/* Header */}
      <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mb-8">
        <p className="section-eyebrow">Tổng quan</p>
        <h1 className="section-title mt-0">Admin Dashboard</h1>
        <p className="text-ink-muted">Hoạt động cửa hàng và hiệu suất bán hàng trong thời gian thực.</p>
      </motion.div>

      {/* Stats grid */}
      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        <StatCard
          label="Đơn hàng"
          value={loading ? '—' : orders.length}
          icon={ShoppingBag}
          trend="Tổng số đơn"
          color="brand"
        />
        <StatCard
          label="Khách hàng"
          value={loading ? '—' : users.length}
          icon={Users}
          trend="Đã đăng ký"
          color="success"
        />
        <StatCard
          label="Sản phẩm"
          value={loading ? '—' : products.length}
          icon={Package}
          trend="Trong kho"
          color="info"
        />
        <StatCard
          label="Doanh thu"
          value={loading ? '—' : totalRevenue > 0 ? (totalRevenue / 1_000_000).toFixed(1) + 'M ₫' : 'N/A'}
          icon={DollarSign}
          trend="Tổng cộng"
          color="warning"
        />
        <StatCard
          label="TB đơn hàng"
          value={loading ? '—' : avgOrderValue > 0 ? (avgOrderValue / 1_000_000).toFixed(1) + 'M ₫' : 'N/A'}
          icon={BarChart3}
          trend="Giá trị trung bình"
          color="brand"
        />
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Recent orders table */}
        <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200 dark:border-slate-800">
            <h3 className="font-bold text-ink dark:text-white">Đơn hàng gần đây</h3>
            <Link to="/admin/orders" className="flex items-center gap-1 text-xs font-medium text-brand hover:underline">
              Xem tất cả <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1,2,3].map(i => <div key={i} className="skeleton shimmer h-10 rounded-lg" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-ink-muted dark:text-slate-400">Chưa có đơn hàng nào.</p>
          ) : (
            <table className="data-table w-full">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Khách hàng</th>
                  <th>Sản phẩm</th>
                  <th>Trạng thái</th>
                  <th>Ngày</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-surface-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="font-mono text-xs text-ink-muted dark:text-slate-400">#{order.id}</td>
                    <td className="text-sm font-medium text-ink dark:text-slate-100">
                      {order.userFullName || users.find(u => String(u.id) === String(order.userId))?.fullName || (order.userId ? `Khách #${order.userId}` : '—')}
                    </td>
                    <td className="text-sm text-ink-muted dark:text-slate-400">{(order.items || []).length} sản phẩm</td>
                    <td><OrderStatusBadge status={order.status} /></td>
                    <td className="text-xs text-ink-muted dark:text-slate-400">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>

        {/* Activity feed */}
        <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="card p-5">
          <h3 className="mb-4 font-bold text-ink dark:text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand" /> Hoạt động gần đây
          </h3>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3,4].map(i => <div key={i} className="skeleton shimmer h-12 rounded-lg" />)}
            </div>
          ) : activityFeed.length === 0 ? (
            <p className="text-sm text-ink-muted dark:text-slate-400">Chưa có hoạt động nào.</p>
          ) : (
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              {activityFeed.map(item => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.id}
                    variants={fadeSlideUp}
                    className="flex items-start gap-3 rounded-xl p-2 hover:bg-surface-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.bg} dark:bg-opacity-20`}>
                      <Icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink dark:text-slate-200 leading-snug">{item.text}</p>
                      <p className="mt-0.5 text-xs text-ink-faint dark:text-slate-400">{item.time}</p>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Low stock alert */}
      {(() => {
        const lowStock = products.filter(p => p.stock !== undefined && p.stock <= 5)
        return lowStock.length > 0 ? (
          <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mt-8">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="h-5 w-5 text-warning-700" />
              <h2 className="text-base font-bold text-ink">Cảnh báo tồn kho thấp</h2>
              <span className="badge badge-warning">{lowStock.length} sản phẩm</span>
            </div>
            <div className="card p-0 overflow-hidden">
              <table className="data-table w-full">
                <thead><tr><th>Sản phẩm</th><th>SKU</th><th>Danh mục</th><th>Tồn kho</th></tr></thead>
                <tbody>
                  {lowStock.slice(0, 10).map(p => (
                    <tr key={p.id} className="hover:bg-surface-50">
                      <td className="font-medium text-ink">{p.name}</td>
                      <td className="font-mono text-xs text-ink-muted">{p.sku}</td>
                      <td>{p.category}</td>
                      <td>
                        <span className={`font-bold ${p.stock === 0 ? 'text-red-600' : 'text-warning-700'}`}>
                          {p.stock === 0 ? 'Hết hàng' : `Còn ${p.stock}`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : null
      })()}

      {/* Revenue chart - SVG bar chart */}
      {(() => {
        // Group orders by month (last 6 months)
        const now = new Date()
        const months = Array.from({ length: 6 }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
          return { year: d.getFullYear(), month: d.getMonth(), label: d.toLocaleString('vi-VN', { month: 'short', year: '2-digit' }) }
        })
        const monthRevenue = months.map(m => {
          const total = orders.filter(o => {
            if (!o.createdAt) return false
            const d = new Date(o.createdAt)
            return d.getFullYear() === m.year && d.getMonth() === m.month && o.status !== 'cancelled'
          }).reduce((s, o) => s + Number(o.totalPrice || 0), 0)
          return { ...m, total }
        })
        const maxVal = Math.max(...monthRevenue.map(m => m.total), 1)
        const W = 480, H = 160, PAD = { top: 10, right: 10, bottom: 30, left: 60 }
        const barW = (W - PAD.left - PAD.right) / months.length * 0.6
        const barGap = (W - PAD.left - PAD.right) / months.length

        return (
          <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mt-8 card p-5">
            <h2 className="text-base font-bold text-ink mb-4">Doanh thu 6 tháng gần nhất</h2>
            <svg viewBox={`0 0 ${W} ${H + PAD.top + PAD.bottom}`} className="w-full" style={{ maxHeight: 220 }}>
              {/* Y axis labels */}
              {[0, 0.25, 0.5, 0.75, 1].map(pct => {
                const y = PAD.top + H - pct * H
                const val = (maxVal * pct / 1e6).toFixed(1)
                return (
                  <g key={pct}>
                    <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y} stroke="#e9ecef" strokeWidth="1" />
                    <text x={PAD.left - 8} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10">{val}M</text>
                  </g>
                )
              })}
              {/* Bars */}
              {monthRevenue.map((m, i) => {
                const barH = (m.total / maxVal) * H
                const x = PAD.left + i * barGap + (barGap - barW) / 2
                const y = PAD.top + H - barH
                return (
                  <g key={i}>
                    <rect x={x} y={y} width={barW} height={barH}
                      fill={m.total > 0 ? '#4f46e5' : '#e9ecef'} rx="4"
                      opacity={m.total > 0 ? 0.85 : 0.5} />
                    <text x={x + barW / 2} y={PAD.top + H + 18} textAnchor="middle" fill="#64748b" fontSize="10">
                      {m.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </motion.div>
        )
      })()}
    </AdminLayout>
  )
}
