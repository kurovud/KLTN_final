import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { createOrder } from '../services/order.service.js'
import { validateCoupon } from '../services/coupon.service.js'
import { useNavigate, Link } from 'react-router-dom'
import { formatPrice } from '../utils/formatPrice.js'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '../context/ToastContext.jsx'
import {
  ShoppingBag, MapPin, Phone, Package, Tag, X,
  CheckCircle2, AlertCircle, ArrowRight, ShoppingCart,
  CreditCard, Banknote, Smartphone, PenTool, Gift
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { fadeSlideUp, EASE_PREMIUM } from '../utils/motion.js'

const PAYMENT_METHODS = [
  { value: 'cod',   label: 'Thanh toán khi nhận hàng (COD)', icon: Banknote },
  { value: 'bank',  label: 'Chuyển khoản ngân hàng',         icon: CreditCard },
  { value: 'momo',  label: 'Ví MoMo',                        icon: Smartphone },
  { value: 'vnpay', label: 'VNPay',                          icon: CreditCard },
]

function validate(phone, address) {
  const errs = {}
  if (!phone.trim()) errs.phone = 'Số điện thoại là bắt buộc'
  else if (!/^(0|\+84)[0-9]{8,10}$/.test(phone.replace(/\s/g, ''))) errs.phone = 'Số điện thoại không hợp lệ (VD: 0912345678)'
  if (!address.trim()) errs.address = 'Địa chỉ giao hàng là bắt buộc'
  else if (address.trim().length < 10) errs.address = 'Địa chỉ quá ngắn, vui lòng nhập đầy đủ'
  return errs
}

export default function Checkout() {
  const { items, total, clear } = useCart()
  const nav = useNavigate()
  const { addToast } = useToast()

  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [couponCode, setCouponCode] = useState('')
  const [couponData, setCouponData] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const { user } = useAuth()
  const [couponError, setCouponError] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState('')
  const [usePoints, setUsePoints] = useState(false)

  if (items.length === 0) {
    return (
      <div className="page-container py-16 flex flex-col items-center justify-center text-center min-h-[50vh]">
        <ShoppingCart className="h-16 w-16 text-slate-300 dark:text-slate-600 mb-4" />
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Giỏ hàng của bạn đang trống</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Bạn cần chọn ít nhất một sản phẩm trước khi tiến hành thanh toán.</p>
        <Link to="/products" className="btn btn-primary mt-6 shadow-md shadow-indigo-500/20">
          Khám phá sản phẩm <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  const totalQty = items.reduce((s, x) => s + x.qty, 0)
  const discountAmount = couponData?.discountAmount || 0
  const pointsDiscount = usePoints && user?.points ? Math.min(user.points * 1000, total - discountAmount) : 0
  const finalTotal = Math.max(0, total - discountAmount - pointsDiscount)

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    setCouponError('')
    setCouponData(null)
    try {
      const data = await validateCoupon(couponCode.trim(), total)
      setCouponData(data)
      addToast(`Áp dụng mã ${data.code} — giảm ${data.discountPercent}%!`, 'success')
    } catch (e) {
      setCouponError(e?.response?.data?.detail || 'Mã không hợp lệ')
    } finally {
      setCouponLoading(false)
    }
  }

  const removeCoupon = () => { setCouponData(null); setCouponCode(''); setCouponError('') }

  const onSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate(phone, address)
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setErrors({})
    setLoading(true)
    try {
      const payload = {
        shippingAddress: address,
        phone,
        paymentMethod,
        note: notes,
        usePoints: usePoints ? (user?.points || 0) : 0,
        couponCode: couponData?.code || null,
        items: items.map(x => ({ productId: x.product.id, qty: x.qty }))
      }
      const order = await createOrder(payload)
      clear()
      addToast('Đặt hàng thành công!', 'success')
      nav('/order-success', { state: { order } })
    } catch (e) {
      addToast(e?.response?.data?.detail || 'Đặt hàng thất bại. Vui lòng thử lại.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container py-8 sm:py-10">
      <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mb-8 flex items-center gap-3">
        <div className="icon-badge bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400">
          <ShoppingBag className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Thanh toán đơn hàng</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Xác nhận thông tin giao nhận và phương thức thanh toán an toàn</p>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.55fr] items-start">
        {/* LEFT — Form */}
        <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="space-y-5">
          {/* Shipping info */}
          <div className="card p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Thông tin giao hàng</h2>
            <form className="space-y-5" onSubmit={onSubmit}>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  <Phone className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Số điện thoại liên hệ <span className="text-rose-500">*</span>
                </label>
                <input className={`input ${errors.phone ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/30' : ''}`}
                  value={phone} onChange={e => { setPhone(e.target.value); setErrors(p => ({...p, phone: ''})) }}
                  placeholder="VD: 0912 345 678" type="tel" />
                {errors.phone && <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.phone}</p>}
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Địa chỉ nhận hàng chi tiết <span className="text-rose-500">*</span>
                </label>
                <textarea className={`input ${errors.address ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/30' : ''}`}
                  rows="3" value={address}
                  onChange={e => { setAddress(e.target.value); setErrors(p => ({...p, address: ''})) }}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..." />
                {errors.address && <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.address}</p>}
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  <PenTool className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Ghi chú thêm cho đơn hàng
                </label>
                <textarea className="input" rows="2" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ghi chú thời gian giao hàng, chỉ dẫn giao..." />
              </div>
            </form>
          </div>

          {/* Payment method */}
          <div className="card p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Phương thức thanh toán</h2>
            <div className="space-y-2.5">
              {PAYMENT_METHODS.map(m => {
                const Icon = m.icon
                return (
                  <label key={m.value}
                    className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 cursor-pointer transition-all ${
                      paymentMethod === m.value
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                    <input type="radio" name="payment" value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={e => setPaymentMethod(e.target.value)}
                      className="accent-indigo-600" />
                    <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="text-sm font-medium">{m.label}</span>
                    {paymentMethod === m.value && <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400 ml-auto" />}
                  </label>
                )
              })}
            </div>
          </div>

          {/* Submit button (on form) */}
          <button className="btn btn-primary w-full justify-center py-3 text-base shadow-lg shadow-indigo-500/20" type="submit"
            form="checkout-form" disabled={loading} onClick={onSubmit}>
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>Đang xử lý đơn hàng...
              </span>
            ) : 'Xác nhận đặt hàng ngay'}
          </button>
        </motion.div>

        {/* RIGHT — Summary */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM, delay: 0.15 }}
          className="space-y-4 lg:sticky lg:top-24">
          {/* Items */}
          <div className="card p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Sản phẩm ({totalQty} món)</h3>
            <div className="space-y-3">
              {items.map(x => (
                <div key={x.product.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <Package className="h-5 w-5 text-slate-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{x.product.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatPrice(x.product.price)} × {x.qty}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white shrink-0">{formatPrice(x.product.price * x.qty)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Coupon */}
          <div className="card p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Mã giảm giá
            </h3>
            {!couponData ? (
              <div className="flex gap-2">
                <input className="input flex-1 text-sm uppercase" value={couponCode}
                  onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError('') }}
                  placeholder="Nhập mã ưu đãi..."
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()} />
                <button type="button" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()}
                  className="btn btn-outline btn-sm shrink-0">
                  {couponLoading ? '...' : 'Áp dụng'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-2">
                <div>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{couponData.code}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">{couponData.description}</p>
                </div>
                <button onClick={removeCoupon} className="text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300">
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {couponError && <p className="mt-1.5 text-xs text-rose-500 font-medium">{couponError}</p>}
          </div>

          {/* Totals */}
          <div className="card p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Tạm tính</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formatPrice(total)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Giảm giá ({couponData.discountPercent}%)</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              {user && user.points > 0 && (
                <div className="flex justify-between items-center text-indigo-600 dark:text-indigo-400">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                    <input type="checkbox" className="accent-indigo-600" checked={usePoints} onChange={e => setUsePoints(e.target.checked)} />
                    Dùng {user.points} điểm thưởng
                  </label>
                  {usePoints && <span className="font-bold">-{formatPrice(pointsDiscount)}</span>}
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Phí vận chuyển</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Miễn phí</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-base font-black text-slate-900 dark:text-white">
                <span>Tổng thanh toán:</span>
                <span className="text-xl text-indigo-600 dark:text-indigo-400">{formatPrice(finalTotal)}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400">
              <span>🔒 Bảo mật thanh toán</span>
              <span>🚚 Giao hàng toàn quốc</span>
              <span>✅ 100% chính hãng</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
