import { useEffect, useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag, Package, MapPin, Phone, Clock,
  ChevronDown, ChevronUp, CheckCircle2, Truck,
  AlertCircle, XCircle, RefreshCw, ArrowRight, Printer,
  RotateCcw, ShieldCheck, Search, Filter, ShoppingCart, Check
} from 'lucide-react'
import { getMyOrders, cancelOrder } from '../services/order.service.js'
import { formatPrice } from '../utils/formatPrice.js'
import Loading from '../components/Loading/Loading.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { fadeSlideUp, staggerContainer, EASE_PREMIUM } from '../utils/motion.js'
import InvoiceModal from '../components/InvoiceModal/InvoiceModal.jsx'

const STATUS_MAP = {
  pending:    { label: 'Chờ xử lý',  cls: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800', icon: Clock },
  processing: { label: 'Đang xử lý', cls: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',       icon: RefreshCw },
  shipped:    { label: 'Đang giao',  cls: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800', icon: Truck },
  delivered:  { label: 'Đã giao',    cls: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', icon: CheckCircle2 },
  cancelled:  { label: 'Đã hủy',     cls: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',     icon: XCircle },
}

const PAYMENT_LABELS = {
  cod:   'Thanh toán khi nhận hàng (COD)',
  bank:  'Chuyển khoản Ngân hàng (QR)',
  momo:  'Ví Điện tử MoMo',
  vnpay: 'Cổng thanh toán VNPAY-QR',
}

function OrderTimeline({ status }) {
  const steps = [
    { key: 'pending', label: 'Đặt hàng' },
    { key: 'processing', label: 'Xác nhận & Đóng gói' },
    { key: 'shipped', label: 'Đang vận chuyển' },
    { key: 'delivered', label: 'Giao thành công' },
  ]

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
        <XCircle className="h-4 w-4 shrink-0" />
        <span>Đơn hàng này đã bị hủy bỏ.</span>
      </div>
    )
  }

  const orderIndex = {
    pending: 0,
    processing: 1,
    shipped: 2,
    delivered: 3,
  }[status] ?? 0

  return (
    <div className="py-2">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 w-full bg-surface-200 dark:bg-slate-700 -z-0" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand transition-all duration-500 -z-0"
          style={{ width: `${(orderIndex / (steps.length - 1)) * 100}%` }}
        />
        {steps.map((st, idx) => {
          const isDone = idx <= orderIndex
          const isCurrent = idx === orderIndex
          return (
            <div key={st.key} className="flex flex-col items-center z-10">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-all ${
                  isDone
                    ? 'border-brand bg-brand text-white shadow-sm'
                    : 'border-surface-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-ink-muted dark:text-slate-400'
                } ${isCurrent ? 'ring-4 ring-brand/20' : ''}`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span
                className={`mt-1.5 text-[11px] font-semibold text-center whitespace-nowrap ${
                  isDone ? 'text-ink dark:text-white font-bold' : 'text-ink-muted dark:text-slate-400'
                }`}
              >
                {st.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function OrderCard({ order, onStatusChange }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const { add } = useCart()
  const [expanded, setExpanded] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [localStatus, setLocalStatus] = useState(order.status || 'pending')
  const [showInvoice, setShowInvoice] = useState(false)

  const meta = STATUS_MAP[localStatus] || { label: localStatus || 'Chờ xử lý', cls: 'bg-surface-100 text-ink-muted', icon: Clock }
  const StatusIcon = meta.icon
  const canCancel = localStatus === 'pending' || localStatus === 'processing'

  const handleCancel = async (e) => {
    e.stopPropagation()
    if (!window.confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${order.id}?`)) return
    setCancelling(true)
    try {
      const updated = await cancelOrder(order.id)
      setLocalStatus(updated.status)
      onStatusChange?.(order.id, updated.status)
      addToast('Đã hủy đơn hàng thành công', 'info')
    } catch (e) {
      addToast(e?.response?.data?.detail || 'Hủy đơn thất bại', 'error')
    } finally {
      setCancelling(false)
    }
  }

  const handleReorder = (e) => {
    e.stopPropagation()
    if (!order.items || order.items.length === 0) return
    let count = 0
    order.items.forEach(item => {
      add({
        id: item.productId,
        name: item.productName || `Sản phẩm #${item.productId}`,
        price: item.unitPrice,
      }, item.qty || 1)
      count++
    })
    addToast(`Đã thêm lại ${count} sản phẩm vào giỏ hàng`, 'success')
  }

  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    : '—'

  return (
    <>
      <motion.div variants={fadeSlideUp} className="card overflow-hidden transition-all duration-200 hover:shadow-md">
        {/* Header click to expand */}
        {/* Header click to expand */}
        <div
          className="flex flex-wrap items-center gap-3.5 p-5 cursor-pointer hover:bg-surface-50/70 dark:hover:bg-slate-800/40 transition-colors"
          onClick={() => setExpanded(e => !e)}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-100 dark:border-brand-900 text-brand dark:text-brand-300">
            <ShoppingBag className="h-5 w-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-ink dark:text-white text-sm sm:text-base">Đơn hàng #{order.id}</span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.cls}`}>
                <StatusIcon className="h-3 w-3" />
                {meta.label}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">Ngày đặt: {createdDate}</p>
          </div>

          <div className="text-right">
            <p className="text-base sm:text-lg font-black text-brand dark:text-cyan-400 tracking-tight">
              {formatPrice(order.totalPrice || 0)}
            </p>
            <p className="text-xs text-ink-muted dark:text-slate-400">{order.items?.length || 0} sản phẩm</p>
          </div>

          <span className="text-ink-faint dark:text-slate-400 ml-2 p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-slate-800">
            {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </span>
        </div>

        {/* Expanded Details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="overflow-hidden"
            >
              <div className="border-t border-surface-100 dark:border-slate-800 px-5 pb-5 pt-4 space-y-4">
                {/* Visual Order Step Timeline */}
                <div className="bg-surface-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-surface-100 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-slate-400 mb-3">
                    Tiến độ vận chuyển đơn hàng
                  </p>
                  <OrderTimeline status={localStatus} />
                </div>

                {/* Recipient & Shipping Information */}
                <div className="grid sm:grid-cols-2 gap-3 text-xs bg-surface-50/60 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-surface-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    {order.phone && (
                      <span className="flex items-center gap-2 text-ink dark:text-slate-200">
                        <Phone className="h-3.5 w-3.5 text-brand shrink-0" />
                        <span className="font-semibold">SĐT nhận hàng:</span> {order.phone}
                      </span>
                    )}
                    {order.shippingAddress && (
                      <span className="flex items-start gap-2 text-ink dark:text-slate-200">
                        <MapPin className="h-3.5 w-3.5 text-brand shrink-0 mt-0.5" />
                        <span><span className="font-semibold">Địa chỉ:</span> {order.shippingAddress}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 sm:text-right">
                    {order.paymentMethod && (
                      <div>
                        <span className="text-ink-muted dark:text-slate-400 font-medium">Hình thức: </span>
                        <span className="font-bold text-ink dark:text-white">
                          {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
                        </span>
                      </div>
                    )}
                    {order.couponCode && (
                      <div>
                        <span className="text-ink-muted dark:text-slate-400 font-medium">Mã giảm giá áp dụng: </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                          {order.couponCode}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {order.notes && (
                  <div className="text-xs text-ink-muted dark:text-slate-400 bg-surface-50 dark:bg-slate-800/50 p-3 rounded-xl border border-surface-100 dark:border-slate-800">
                    <span className="font-bold text-ink dark:text-white">Ghi chú giao hàng:</span> {order.notes}
                  </div>
                )}

                {/* Product List */}
                {(order.items || []).length > 0 && (
                  <div>
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-slate-400">
                      Chi tiết sản phẩm ({order.items.length})
                    </p>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-xl border border-surface-100 dark:border-slate-800 bg-surface-50 dark:bg-slate-800/40 px-4 py-2.5"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-surface-200 dark:border-slate-700">
                              <Package className="h-4 w-4 text-brand dark:text-cyan-400" />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-bold text-ink dark:text-white">
                                {item.productName || `Sản phẩm #${item.productId}`}
                              </p>
                              <p className="text-[11px] text-ink-muted dark:text-slate-400">
                                {formatPrice(item.unitPrice)} × {item.qty} chiếc
                              </p>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm font-black text-brand dark:text-cyan-400">
                            {formatPrice(item.subtotal || item.unitPrice * item.qty)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Total breakdown */}
                <div className="flex items-center justify-between border-t border-surface-100 dark:border-slate-800 pt-3">
                  <span className="text-sm font-bold text-ink dark:text-white">Tổng thanh toán đơn hàng</span>
                  <span className="text-lg font-black text-brand dark:text-cyan-400">{formatPrice(order.totalPrice || 0)}</span>
                </div>

                {/* Action Buttons Toolbar */}
                <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowInvoice(true)
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-brand-200 dark:border-brand-900 bg-brand-50/80 dark:bg-brand-950/60 px-3.5 py-2 text-xs font-bold text-brand dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900 transition-all shadow-xs"
                    title="Mở và in Hóa đơn Bán hàng kiêm Phiếu Xuất kho chuẩn thực tế"
                  >
                    <Printer className="h-3.5 w-3.5 text-brand dark:text-cyan-400" /> Xem & In hóa đơn VAT
                  </button>

                  <button
                    type="button"
                    onClick={handleReorder}
                    className="flex items-center gap-1.5 rounded-xl border border-surface-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-ink dark:text-slate-200 hover:text-brand dark:hover:text-cyan-400 hover:border-brand-300 transition-colors shadow-xs"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> Mua lại đơn này
                  </button>

                  {localStatus === 'delivered' && (
                    <>
                      <Link
                        to={`/warranty?q=${order.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 rounded-xl border border-surface-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-ink dark:text-slate-200 hover:text-brand dark:hover:text-cyan-400 hover:border-brand-200 transition-colors shadow-xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-brand dark:text-cyan-400" /> Tra cứu BH
                      </Link>
                      <Link
                        to={`/support?orderId=${order.id}&type=doi-tra`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 rounded-xl border border-brand-200 dark:border-brand-900 bg-brand-50 dark:bg-brand-950 px-3 py-2 text-xs font-semibold text-brand dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900 transition-colors shadow-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Đổi trả / Hỗ trợ
                      </Link>
                    </>
                  )}

                  {canCancel && (
                    <button
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-60 shadow-xs"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancelling ? 'Đang xử lý...' : 'Hủy đơn hàng'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Realistic Sales Invoice Modal */}
      <InvoiceModal
        isOpen={showInvoice}
        onClose={() => setShowInvoice(false)}
        order={order}
        currentUser={user}
      />
    </>
  )
}

export default function OrderHistory() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  const [searchQuery, setSearchQuery] = useState('')

  const fetchOrders = () => {
    getMyOrders()
      .then(data => {
        setOrders(data || [])
        setError(null)
      })
      .catch(() => setError('Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.'))
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(prev => (prev || []).map(o => o.id === orderId ? { ...o, status: newStatus } : o))
  }

  // Count orders per status
  const counts = useMemo(() => {
    const list = orders || []
    return {
      all: list.length,
      pending: list.filter(o => o.status === 'pending').length,
      processing: list.filter(o => o.status === 'processing').length,
      shipped: list.filter(o => o.status === 'shipped').length,
      delivered: list.filter(o => o.status === 'delivered').length,
      cancelled: list.filter(o => o.status === 'cancelled').length,
    }
  }, [orders])

  // Filtered orders
  const filteredOrders = useMemo(() => {
    let list = orders ? [...orders].reverse() : []
    if (statusFilter !== 'all') {
      list = list.filter(o => o.status === statusFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(o =>
        String(o.id).toLowerCase().includes(q) ||
        (o.phone || '').includes(q) ||
        (o.shippingAddress || '').toLowerCase().includes(q) ||
        (o.items || []).some(it => (it.productName || '').toLowerCase().includes(q))
      )
    }
    return list
  }, [orders, statusFilter, searchQuery])

  if (!orders && !error) return <Loading />

  return (
    <div className="page-container py-8">
      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_PREMIUM }}
        className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-slate-800 pb-5"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-100 dark:border-brand-900 text-brand dark:text-brand-300 shadow-sm">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-ink dark:text-white tracking-tight">Lịch sử đơn hàng</h1>
            <p className="text-xs text-ink-muted dark:text-slate-400">
              Quản lý tiến độ đơn hàng, tải hóa đơn VAT và tra cứu bảo hành thiết bị
            </p>
          </div>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-surface-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-ink dark:text-slate-200 hover:text-brand dark:hover:text-cyan-400 hover:border-brand-300 transition-colors shadow-xs"
        >
          <RefreshCw className="h-3.5 w-3.5 text-brand dark:text-cyan-400" /> Cập nhật trạng thái
        </button>
      </motion.div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 p-4 text-xs font-semibold text-red-700 dark:text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {orders && (
        <>
          {/* Status Filter Tabs & Search Bar */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 bg-surface-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-surface-200 dark:border-slate-800">
                {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'pending', label: 'Chờ xử lý' },
                  { key: 'processing', label: 'Đang xử lý' },
                  { key: 'shipped', label: 'Đang giao' },
                  { key: 'delivered', label: 'Đã giao' },
                  { key: 'cancelled', label: 'Đã hủy' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      statusFilter === tab.key
                        ? 'bg-white dark:bg-slate-800 text-brand dark:text-cyan-400 shadow-sm'
                        : 'text-ink-muted dark:text-slate-400 hover:text-ink dark:hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      statusFilter === tab.key ? 'bg-brand-50 dark:bg-brand-950 text-brand dark:text-cyan-400' : 'bg-surface-200 dark:bg-slate-800 text-ink-muted dark:text-slate-400'
                    }`}>
                      {counts[tab.key] || 0}
                    </span>
                  </button>
                ))}
              </div>

              {/* Order Search Bar */}
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint dark:text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm mã đơn, SĐT, máy..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-ink dark:text-white placeholder:text-ink-faint dark:placeholder:text-slate-400 focus:border-brand dark:focus:border-cyan-400 focus:outline-none shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Orders List / Empty State */}
          {filteredOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center py-16 text-center max-w-sm mx-auto"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-surface-100 dark:bg-slate-900 border border-surface-200 dark:border-slate-800">
                <ShoppingBag className="h-9 w-9 text-ink-faint dark:text-slate-500 opacity-40" />
              </div>
              <h2 className="text-lg font-black text-ink dark:text-white">Không tìm thấy đơn hàng nào</h2>
              <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
                {statusFilter !== 'all' || searchQuery
                  ? 'Không có đơn nào khớp với bộ lọc hiện tại. Hãy thử chọn mục khác.'
                  : 'Bạn chưa có đơn mua hàng nào. Hãy khám phá ngay hôm nay!'}
              </p>
              {statusFilter !== 'all' || searchQuery ? (
                <button
                  type="button"
                  onClick={() => { setStatusFilter('all'); setSearchQuery('') }}
                  className="btn btn-secondary mt-4 text-xs"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              ) : (
                <Link to="/products" className="btn btn-primary mt-6 text-xs inline-flex items-center gap-1.5 shadow-md shadow-brand/20">
                  Khám phá kho Laptop <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </motion.div>
          ) : (
            <motion.div variants={staggerContainer(0.06)} initial="hidden" animate="show" className="space-y-3.5">
              {filteredOrders.map(order => (
                <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
              ))}
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}
