import React, { useState, useEffect } from 'react'
import {
  Tag, Plus, Trash2, Search, Percent, RefreshCw,
  AlertCircle, CheckCircle2, DollarSign, Gift, Loader2, X
} from 'lucide-react'
import { AdminLayout } from './Dashboard.jsx'
import { getActiveCoupons, createCoupon, deleteCoupon } from '../../services/coupon.service.js'
import { formatPrice } from '../../utils/formatPrice.js'
import { useToast } from '../../context/ToastContext.jsx'
import { motion, AnimatePresence } from 'framer-motion'
import { EASE_PREMIUM } from '../../utils/motion.js'

export default function ManageCoupons() {
  const { addToast } = useToast()
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingCode, setDeletingCode] = useState(null)

  const [formData, setFormData] = useState({
    code: '',
    discountPercent: 10,
    minOrder: 1000000,
    description: '',
  })

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const data = await getActiveCoupons()
      setCoupons(Array.isArray(data) ? data : [])
    } catch (err) {
      addToast('Không thể tải danh sách mã giảm giá', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!formData.code.trim()) {
      addToast('Vui lòng nhập mã coupon', 'warning')
      return
    }
    if (formData.discountPercent <= 0 || formData.discountPercent > 100) {
      addToast('Phần trăm giảm phải từ 1% đến 100%', 'warning')
      return
    }

    setIsSubmitting(true)
    try {
      await createCoupon(formData)
      addToast(`Đã tạo thành công mã giảm giá ${formData.code.toUpperCase()}!`, 'success')
      setShowCreateModal(false)
      setFormData({ code: '', discountPercent: 10, minOrder: 1000000, description: '' })
      fetchCoupons()
    } catch (err) {
      addToast(err?.response?.data?.detail || 'Tạo mã thất bại, có thể mã đã tồn tại', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (code) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa mã giảm giá "${code}"?`)) return
    setDeletingCode(code)
    try {
      await deleteCoupon(code)
      addToast(`Đã xóa mã ${code}`, 'success')
      setCoupons((prev) => prev.filter((c) => c.code !== code))
    } catch (err) {
      addToast('Xóa mã giảm giá thất bại', 'error')
    } finally {
      setDeletingCode(null)
    }
  }

  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase())
  )

  const maxDiscount = coupons.length > 0 ? Math.max(...coupons.map((c) => c.discountPercent || 0)) : 0

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-ink">Quản lý Mã Giảm Giá & Khuyến Mãi</h1>
            <p className="text-xs text-ink-muted mt-1">
              Tạo và quản lý các voucher ưu đãi kích cầu thương mại điện tử toàn sàn.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchCoupons}
              className="btn btn-outline btn-sm flex items-center gap-1.5"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-brand-sm"
            >
              <Plus className="h-4 w-4" /> Thêm mã mới
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4 bg-white border border-surface-200">
            <p className="text-xs font-semibold uppercase text-ink-muted">Mã Đang Hoạt Động</p>
            <p className="text-2xl font-bold text-ink mt-1">{coupons.length}</p>
          </div>
          <div className="card p-4 bg-white border border-surface-200">
            <p className="text-xs font-semibold uppercase text-ink-muted">Mức Giảm Cao Nhất</p>
            <p className="text-2xl font-bold text-brand mt-1">{maxDiscount}%</p>
          </div>
          <div className="card p-4 bg-white border border-surface-200">
            <p className="text-xs font-semibold uppercase text-ink-muted">Phạm Vi Áp Dụng</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">Toàn quốc</p>
          </div>
        </div>

        {/* Search */}
        <div className="card p-4 bg-white border border-surface-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã code hoặc mô tả ưu đãi..."
              className="input pl-9 text-xs py-2 w-full"
            />
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden border border-surface-200 bg-white">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-brand" /> Đang tải danh sách coupon...
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="p-12 text-center text-xs text-ink-muted">
              Không tìm thấy mã giảm giá nào phù hợp.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm">
                <thead className="bg-surface-50 border-b border-surface-200 text-ink-muted font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">Mã Code</th>
                    <th className="py-3.5 px-4">% Giảm</th>
                    <th className="py-3.5 px-4">Đơn tối thiểu</th>
                    <th className="py-3.5 px-4">Mô tả chi tiết</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {filteredCoupons.map((c) => (
                    <tr key={c.code} className="hover:bg-surface-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-black text-brand tracking-wider bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-100">
                          {c.code}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-ink text-sm">
                        {c.discountPercent}%
                      </td>
                      <td className="py-3.5 px-4 font-medium text-ink">
                        {c.minOrder ? formatPrice(c.minOrder) : '0đ (Không giới hạn)'}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted max-w-sm text-xs">
                        {c.description || 'Ưu đãi dành cho đơn hàng đủ điều kiện'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          disabled={deletingCode === c.code}
                          onClick={() => handleDelete(c.code)}
                          className="btn btn-outline btn-sm text-xs text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 transition-colors py-1 px-2.5 inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{deletingCode === c.code ? 'Đang xóa...' : 'Xóa'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal create coupon */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: EASE_PREMIUM }}
              className="bg-white rounded-2xl shadow-xl border border-surface-200 w-full max-w-md overflow-hidden"
            >
              <div className="flex items-center justify-between p-5 border-b border-surface-100">
                <h3 className="font-bold text-base text-ink flex items-center gap-2">
                  <Tag className="h-5 w-5 text-brand" /> Thêm Mã Giảm Giá Mới
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-ink-faint hover:text-ink transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Mã khuyến mãi (Code) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: TECH2026, SUMMER25"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value.replace(/\s+/g, '').toUpperCase() })
                    }
                    className="input text-sm py-2 font-mono uppercase font-bold text-brand"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase mb-1">
                      % Giảm giá *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={100}
                      value={formData.discountPercent}
                      onChange={(e) =>
                        setFormData({ ...formData, discountPercent: Number(e.target.value) })
                      }
                      className="input text-sm py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase mb-1">
                      Đơn tối thiểu (VNĐ)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500000}
                      value={formData.minOrder}
                      onChange={(e) => setFormData({ ...formData, minOrder: Number(e.target.value) })}
                      className="input text-sm py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Mô tả chương trình ưu đãi
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="VD: Giảm 10% cho đơn hàng laptop từ 5 triệu đồng..."
                    className="input text-sm py-2 w-full"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-surface-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn btn-ghost btn-sm"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-sm flex items-center gap-1.5"
                  >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    {isSubmitting ? 'Đang tạo...' : 'Tạo mã ngay'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
