import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag, ChevronDown, ChevronUp, MapPin, Phone,
  CheckCircle2, AlertCircle, Package, Search, Download, Printer, CreditCard
} from 'lucide-react'
import { getAdminOrders, updateOrderStatus } from '../../services/admin.service.js'
import { formatPrice } from '../../utils/formatPrice.js'
import { AdminLayout } from './Dashboard.jsx'
import { fadeSlideUp, staggerContainer, slideFromRight, EASE_PREMIUM } from '../../utils/motion.js'
import { useToast } from '../../context/ToastContext.jsx'
import api from '../../services/api.js'
import InvoiceModal from '../../components/InvoiceModal/InvoiceModal.jsx'

const PAYMENT_BADGES = {
  cod:   { cls: 'bg-emerald-100 text-emerald-800 border border-emerald-200', label: 'COD' },
  bank:  { cls: 'bg-indigo-100 text-indigo-800 border border-indigo-200',   label: 'VietQR' },
  momo:  { cls: 'bg-pink-100 text-pink-800 border border-pink-200',       label: 'MoMo' },
  vnpay: { cls: 'bg-blue-100 text-blue-800 border border-blue-200',       label: 'VNPay' },
}

const STATUS_TABS = [
  { value: '',           label: 'Tất cả' },
  { value: 'pending',    label: 'Chờ xử lý' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipped',    label: 'Đang giao' },
  { value: 'delivered',  label: 'Đã giao' },
  { value: 'cancelled',  label: 'Đã hủy' },
]

const STATUS_OPTIONS = [
  { value: 'pending',    label: 'Chờ xử lý' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipped',    label: 'Đang giao' },
  { value: 'delivered',  label: 'Đã giao' },
  { value: 'cancelled',  label: 'Đã hủy' },
]

function StatusBadge({ status }) {
  const map = {
    pending:    { cls: 'badge badge-warning',  label: 'Chờ xử lý' },
    processing: { cls: 'badge badge-brand',    label: 'Đang xử lý' },
    shipped:    { cls: 'badge badge-neutral',  label: 'Đang giao' },
    delivered:  { cls: 'badge badge-success',  label: 'Đã giao' },
    cancelled:  { cls: 'badge badge-danger',   label: 'Đã hủy' },
  }
  const { cls, label } = map[status] || { cls: 'badge badge-neutral', label: status || 'Chờ xử lý' }
  return <span className={cls}>{label}</span>
}

function truncate(str, len = 36) {
  if (!str) return '—'
  return str.length > len ? str.slice(0, len) + '…' : str
}

function OrderRow({ order, onStatusChange }) {
  const [expanded, setExpanded] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [localStatus, setLocalStatus] = useState(order.status || 'pending')
  const [showInvoice, setShowInvoice] = useState(false)

  const handleStatusChange = async (newStatus) => {
    setUpdating(true)
    try {
      await updateOrderStatus(order.id, newStatus)
      setLocalStatus(newStatus)
      onStatusChange(order.id, newStatus)
    } catch {
      // ignore
    } finally {
      setUpdating(false)
    }
  }

  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('vi-VN')
    : '—'

  return (
    <>
      <tr
        className="cursor-pointer hover:bg-surface-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <td className="font-mono text-xs text-ink-muted">#{order.id}</td>
        <td className="text-sm font-medium text-ink">{order.userFullName || (order.userId ? `Khách #${order.userId}` : '—')}</td>
        <td className="text-sm text-ink-muted">{order.phone || '—'}</td>
        <td
          className="max-w-[160px] truncate text-sm text-ink-muted"
          title={order.shippingAddress}
        >
          {truncate(order.shippingAddress, 30)}
        </td>
        <td className="text-sm font-semibold text-brand">
          {order.totalPrice ? formatPrice(order.totalPrice) : '—'}
        </td>
        <td className="text-xs font-semibold">
          {(() => {
            const pb = PAYMENT_BADGES[order.paymentMethod] || { cls: 'bg-slate-100 text-slate-700', label: order.paymentMethod?.toUpperCase() || 'COD' }
            return (
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${pb.cls}`}>
                {pb.label}
              </span>
            )
          })()}
        </td>
        <td className="text-sm text-ink">{(order.items || []).length}</td>
        <td onClick={e => e.stopPropagation()}>
          <select
            value={localStatus}
            onChange={e => handleStatusChange(e.target.value)}
            disabled={updating}
            className="input py-1 px-2 text-xs h-8 w-36"
            onClick={e => e.stopPropagation()}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </td>
        <td className="text-xs text-ink-muted">{createdDate}</td>
        <td>
          <span className="text-ink-faint">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </td>
      </tr>

      {/* Expanded detail row */}
      <AnimatePresence>
        {expanded && (
          <tr>
            <td colSpan={10} className="p-0">
              <motion.div
                variants={slideFromRight}
                initial="hidden"
                animate="show"
                exit="exit"
                className="border-t border-surface-200 bg-surface-50 px-6 py-4"
              >
                <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
                  {order.phone && (
                    <span className="flex items-center gap-1.5 text-ink-muted">
                      <Phone className="h-3.5 w-3.5" /> {order.phone}
                    </span>
                  )}
                  {order.shippingAddress && (
                    <span className="flex items-center gap-1.5 text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" /> {order.shippingAddress}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <CreditCard className="h-3.5 w-3.5 text-brand" /> Thanh toán: <strong>{PAYMENT_BADGES[order.paymentMethod]?.label || order.paymentMethod || 'COD'}</strong>
                  </span>
                </div>
                {(order.note || order.notes) && (
                  <div className="mb-4 text-sm text-ink-muted bg-white p-3 rounded-lg border border-surface-200">
                    <span className="font-semibold text-ink">Ghi chú:</span> {order.note || order.notes}
                  </div>
                )}
                {(order.items || []).length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">
                      Danh sách sản phẩm
                    </p>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-xl border border-surface-200 bg-white px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-100">
                            <Package className="h-4 w-4 text-ink-faint" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-ink">{item.productName || `Sản phẩm #${item.productId}`}</p>
                            <p className="text-xs text-ink-muted">
                              {item.unitPrice ? formatPrice(item.unitPrice) : ''} × {item.qty || 1}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-brand">
                          {item.subtotal ? formatPrice(item.subtotal) : formatPrice(Number(item.unitPrice || 0) * Number(item.qty || 1))}
                        </p>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 mt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setShowInvoice(true)
                        }}
                        className="btn btn-outline btn-sm gap-1.5 bg-white text-brand border-brand-200 hover:bg-brand-50 shadow-xs"
                      >
                        <Printer className="h-3.5 w-3.5" /> Xem & In hóa đơn VAT
                      </button>
                      <p className="text-sm font-bold text-ink">
                        Tổng: <span className="text-brand">{formatPrice(order.totalPrice || 0)}</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-ink-muted">Không có thông tin sản phẩm.</p>
                )}
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>

      <InvoiceModal
        isOpen={showInvoice}
        onClose={() => setShowInvoice(false)}
        order={order}
      />
    </>
  )
}

export default function ManageOrder() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('')
  const [search, setSearch] = useState('')
  const { addToast } = useToast()

  useEffect(() => {
    setLoading(true)
    getAdminOrders()
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
  }

  const filtered = useMemo(() => {
    let result = tab ? orders.filter(o => o.status === tab) : orders
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(o =>
        o.phone?.toLowerCase().includes(q) ||
        o.shippingAddress?.toLowerCase().includes(q) ||
        String(o.id).includes(q)
      )
    }
    return result
  }, [orders, tab, search])

  const tabCounts = useMemo(() =>
    STATUS_TABS.reduce((acc, t) => {
      acc[t.value] = t.value === '' ? orders.length : orders.filter(o => o.status === t.value).length
      return acc
    }, {}),
    [orders]
  )

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/admin/orders/export-csv', { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.download = `orders_${new Date().toISOString().slice(0,10)}.csv`
      link.click()
      URL.revokeObjectURL(url)
      addToast('Xuất CSV thành công', 'success')
    } catch {
      addToast('Xuất CSV thất bại', 'error')
    }
  }

  return (
    <AdminLayout>
      {/* Header */}
      <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="section-eyebrow">Quản trị</p>
            <h1 className="section-title mt-0">Quản lý đơn hàng</h1>
            <p className="text-ink-muted">{orders.length} đơn hàng trong hệ thống</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Tìm theo ID, SĐT, địa chỉ..." className="input pl-9 w-full" />
            </div>
            <button type="button" onClick={handleExportCSV} className="btn btn-outline gap-2">
              <Download className="h-4 w-4" /> Xuất CSV
            </button>
          </div>
        </div>
      </motion.div>

      {/* Status filter tabs */}
      <motion.div
        variants={fadeSlideUp}
        initial="hidden"
        animate="show"
        className="mb-5 flex items-center gap-1 overflow-x-auto rounded-2xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-sm"
      >
        {STATUS_TABS.map(t => {
          const active = tab === t.value
          const count  = tabCounts[t.value] || 0
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-150
                ${active
                  ? 'bg-brand text-white shadow-md shadow-indigo-200 dark:shadow-none'
                  : 'text-ink-muted dark:text-slate-400 hover:bg-surface-50 dark:hover:bg-slate-800 hover:text-ink dark:hover:text-white'
                }`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold
                ${active ? 'bg-white/20 text-white' : 'bg-surface-100 dark:bg-slate-800 text-ink-muted dark:text-slate-400'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </motion.div>

      {/* Table */}
      <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="card p-0 overflow-hidden overflow-x-auto">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton shimmer h-12 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-ink-muted">
            <ShoppingBag className="h-10 w-10 opacity-30" />
            <p className="text-sm">Không có đơn hàng nào.</p>
          </div>
        ) : (
          <table className="data-table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>Khách hàng</th>
                <th>SĐT</th>
                <th>Địa chỉ</th>
                <th>Tổng tiền</th>
                <th>PTTT</th>
                <th>SP</th>
                <th>Trạng thái</th>
                <th>Ngày</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </AdminLayout>
  )
}
