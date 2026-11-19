import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeftRight, Trash2, ShoppingCart, Eye, Plus, Check, X,
  Shield, Cpu, HardDrive, Monitor, Sparkles, Layers, ArrowRight, Zap, RefreshCw
} from 'lucide-react'
import { useCompare } from '../context/CompareContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import { getProducts } from '../services/product.service.js'
import { fadeSlideUp, EASE_PREMIUM } from '../utils/motion.js'

import laptopHero from '../assets/images/laptop_hero.png'
import pcHero from '../assets/images/pc_hero.png'
import accessoriesHero from '../assets/images/accessories_hero.png'

const FALLBACK_IMG = {
  laptop: laptopHero,
  pc: pcHero,
  linhkien: accessoriesHero,
}

export default function Compare() {
  const { compareList, removeCompare, clearCompare, addCompare } = useCompare()
  const { add } = useCart()
  const { addToast } = useToast()

  const [allProducts, setAllProducts] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [onlyDiff, setOnlyDiff] = useState(false)
  const [addingId, setAddingId] = useState(null)

  useEffect(() => {
    getProducts().then(res => setAllProducts(Array.isArray(res) ? res : [])).catch(() => {})
  }, [])

  const handleAddToCart = (product) => {
    if ((product.stock ?? 0) <= 0) {
      addToast('Sản phẩm hiện đang tạm hết hàng', 'warning')
      return
    }
    setAddingId(product.id)
    add(product, 1)
    addToast(`Đã thêm "${product.name}" vào giỏ hàng`, 'success')
    setTimeout(() => setAddingId(null), 1200)
  }

  const getProductImage = (item) => {
    if (item.imageUrls && item.imageUrls.length > 0) return item.imageUrls[0]
    if (item.image) return item.image
    return FALLBACK_IMG[item.category] || laptopHero
  }

  // Spec definition matrix
  const SPEC_SECTIONS = [
    {
      title: 'Thông tin chung',
      icon: Layers,
      rows: [
        { label: 'Thương hiệu', get: p => p.brand || p.technicalAttributes?.brand || 'LAPTOPAI' },
        { label: 'Danh mục', get: p => (p.category === 'laptop' ? 'Laptop' : p.category === 'pc' ? 'Máy tính PC' : 'Linh kiện') },
        { label: 'Mã SKU', get: p => p.sku || 'Đang cập nhật' },
        { label: 'Tình trạng kho', get: p => (p.stock > 0 ? `Còn ${p.stock} máy` : 'Tạm hết hàng'), highlightStock: true },
      ]
    },
    {
      title: 'Hiệu năng & Phần cứng',
      icon: Cpu,
      rows: [
        { label: 'Vi xử lý (CPU)', get: p => p.technicalAttributes?.cpu || p.technicalAttributes?.series || p.cpu || 'Đang cập nhật' },
        { label: 'Bộ nhớ (RAM)', get: p => p.technicalAttributes?.ram || p.technicalAttributes?.memory_type || p.ram || 'Đang cập nhật' },
        { label: 'Đồ họa (VGA)', get: p => p.technicalAttributes?.gpu || p.technicalAttributes?.gpuSeries || p.vga || 'Tích hợp' },
        { label: 'Ổ cứng lưu trữ', get: p => p.technicalAttributes?.storage || p.technicalAttributes?.storageType || p.storage || 'SSD tốc độ cao' },
        { label: 'Socket / Chuẩn', get: p => p.technicalAttributes?.socket || p.technicalAttributes?.form_factor || 'Tiêu chuẩn' },
        { label: 'Công suất ước tính', get: p => (p.estimatedWattage ? `${p.estimatedWattage}W` : p.technicalAttributes?.wattage ? `${p.technicalAttributes.wattage}W` : 'Tiết kiệm điện') },
      ]
    },
    {
      title: 'Màn hình & Trải nghiệm',
      icon: Monitor,
      rows: [
        { label: 'Màn hình', get: p => p.technicalAttributes?.screen || p.technicalAttributes?.display || (p.category === 'laptop' ? '15.6" FHD IPS' : 'Tùy chọn') },
        { label: 'Bảo hành chính hãng', get: () => '12 - 24 tháng (1 đổi 1 30 ngày)' },
        { label: 'Chính sách trả góp', get: () => 'Hỗ trợ 0% lãi suất' },
      ]
    }
  ]

  // Filter products available to add in modal
  const availableToAdd = allProducts.filter(
    p => !compareList.some(c => c.id === p.id) &&
         (searchQuery ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) : true)
  )

  if (compareList.length === 0) {
    return (
      <div className="page-container py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="mx-auto max-w-xl text-center"
        >
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-50 text-brand shadow-brand-glow">
            <ArrowLeftRight className="h-12 w-12" />
          </div>
          <span className="badge badge-brand mb-3">Tính năng so sánh nâng cao</span>
          <h1 className="text-3xl font-black text-ink dark:text-white tracking-tight">So Sánh Sản Phẩm</h1>
          <p className="mt-3 text-sm text-ink-muted dark:text-slate-400 leading-relaxed">
            Bạn chưa thêm sản phẩm nào vào bảng so sánh. Nhấn vào biểu tượng so sánh trên thẻ sản phẩm để đối chiếu chi tiết thông số và giá cả.
          </p>

          {allProducts.length > 0 && (
            <div className="mt-8 rounded-2xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card text-left">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-slate-400">Gợi ý so sánh nhanh</span>
                <Sparkles className="h-4 w-4 text-brand dark:text-cyan-400" />
              </div>
              <div className="space-y-2">
                {allProducts.slice(0, 3).map(p => (
                  <div key={p.id} className="flex items-center justify-between rounded-xl p-2.5 hover:bg-surface-50 dark:hover:bg-slate-800/60 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={getProductImage(p)} alt={p.name} className="h-10 w-10 object-contain rounded-lg bg-surface-100 dark:bg-slate-800 p-1" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink dark:text-white truncate">{p.name}</p>
                        <p className="text-xs font-bold text-brand dark:text-cyan-400">{formatPrice(p.price)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { addCompare(p); addToast(`Đã thêm ${p.name.slice(0, 20)} vào so sánh`, 'success'); }}
                      className="btn btn-secondary btn-sm shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" /> So sánh
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-center gap-3">
            <Link to="/products" className="btn btn-primary">
              Khám phá sản phẩm ngay <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="page-container py-10 space-y-8">
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_PREMIUM }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-surface-200 dark:border-slate-800 pb-6"
      >
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-brand-md">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-ink dark:text-white tracking-tight">Đối Soát Cấu Hình Sản Phẩm</h1>
              <p className="text-xs text-ink-muted dark:text-slate-400">Đang so sánh đối chiếu {compareList.length}/4 sản phẩm</p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer select-none rounded-xl border border-surface-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-ink dark:text-slate-200 shadow-sm hover:border-brand-200 transition-colors">
            <input
              type="checkbox"
              checked={onlyDiff}
              onChange={e => setOnlyDiff(e.target.checked)}
              className="accent-brand rounded"
            />
            <span>Chỉ xem điểm khác biệt</span>
          </label>

          {compareList.length < 4 && (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-secondary text-xs py-2 px-3.5"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm máy khác
            </button>
          )}

          <button
            onClick={() => { clearCompare(); addToast('Đã xóa tất cả sản phẩm so sánh', 'info'); }}
            className="btn btn-outline text-xs py-2 px-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200"
            title="Xóa danh sách"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa tất cả
          </button>
        </div>
      </motion.div>

      {/* Main Comparison Matrix Card */}
      <div className="rounded-2xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[760px]">
            {/* Header row with sticky product summaries */}
            <thead>
              <tr className="border-b border-surface-200 dark:border-slate-800 bg-surface-50/70 dark:bg-slate-900/80">
                <th className="w-48 p-5 text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-slate-400 align-top">
                  Sản phẩm so sánh
                </th>
                {compareList.map(item => {
                  const inStock = (item.stock ?? 0) > 0
                  return (
                    <th key={item.id} className="p-5 align-top min-w-[220px] max-w-[280px]">
                      <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl p-4 border border-surface-200 dark:border-slate-800 shadow-sm relative group hover:border-brand-200 dark:hover:border-slate-700 transition-colors">
                        {/* Remove button */}
                        <button
                          onClick={() => removeCompare(item.id)}
                          className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-surface-200 dark:bg-slate-800 text-ink-muted dark:text-slate-400 hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                          title="Xóa sản phẩm"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        {/* Image */}
                        <div className="h-32 w-full flex items-center justify-center bg-surface-50 dark:bg-slate-800/60 rounded-lg p-2 mb-3 overflow-hidden">
                          <img
                            src={getProductImage(item)}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Category & Brand badge */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="badge badge-brand text-[10px]">{item.category}</span>
                          {item.brand && <span className="text-[10px] font-bold text-ink-muted dark:text-slate-400 uppercase">{item.brand}</span>}
                        </div>

                        {/* Name */}
                        <Link
                          to={`/products/${item.id}`}
                          className="text-sm font-bold text-ink dark:text-white hover:text-brand dark:hover:text-cyan-400 line-clamp-2 leading-snug mb-2 flex-1"
                          title={item.name}
                        >
                          {item.name}
                        </Link>

                        {/* Price */}
                        <div className="mb-4">
                          <div className="text-lg font-black text-brand dark:text-cyan-400 tracking-tight">
                            {formatPrice(item.price)}
                          </div>
                          {item.original_price && item.original_price > item.price && (
                            <div className="text-xs text-ink-faint dark:text-slate-400 line-through">
                              {formatPrice(item.original_price)}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="space-y-1.5 pt-2 border-t border-surface-100 dark:border-slate-800">
                          <button
                            onClick={() => handleAddToCart(item)}
                            disabled={!inStock}
                            className={`btn w-full text-xs py-2 ${
                              addingId === item.id ? 'btn-secondary text-positive-700' : 'btn-primary'
                            } disabled:opacity-40`}
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {addingId === item.id ? '✓ Đã thêm' : inStock ? 'Thêm giỏ' : 'Hết hàng'}
                          </button>
                          <Link
                            to={`/products/${item.id}`}
                            className="btn btn-outline w-full text-xs py-1.5 text-ink-muted dark:text-slate-400"
                          >
                            <Eye className="h-3.5 w-3.5" /> Xem chi tiết
                          </Link>
                        </div>
                      </div>
                    </th>
                  )
                })}

                {/* Add slot placeholder if less than 4 products */}
                {compareList.length < 4 && (
                  <th className="p-5 align-top min-w-[200px]">
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="w-full h-full min-h-[260px] flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-surface-300 dark:border-slate-700 bg-surface-50/50 dark:bg-slate-800/30 p-6 text-center hover:border-brand hover:bg-brand-50/20 dark:hover:bg-slate-800/60 transition-all group"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white dark:bg-slate-800 shadow-sm text-ink-muted dark:text-slate-400 group-hover:text-brand dark:group-hover:text-cyan-400 group-hover:scale-110 transition-all">
                        <Plus className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-ink dark:text-white">Thêm sản phẩm</p>
                        <p className="text-[11px] text-ink-muted dark:text-slate-400 mt-0.5">So sánh tối đa 4 máy</p>
                      </div>
                    </button>
                  </th>
                )}
              </tr>
            </thead>

            {/* Spec Sections */}
            <tbody>
              {SPEC_SECTIONS.map((section, sIdx) => {
                const SectionIcon = section.icon
                return (
                  <React.Fragment key={sIdx}>
                    {/* Section Header Row */}
                    <tr className="bg-surface-100/70 dark:bg-slate-800/80 border-y border-surface-200 dark:border-slate-800">
                      <th
                        colSpan={compareList.length + (compareList.length < 4 ? 2 : 1)}
                        className="py-3 px-5 text-xs font-bold text-brand dark:text-cyan-400 uppercase tracking-wider flex items-center gap-2"
                      >
                        <SectionIcon className="h-4 w-4" />
                        {section.title}
                      </th>
                    </tr>

                    {/* Section Spec Rows */}
                    {section.rows.map((row, rIdx) => {
                      const values = compareList.map(item => row.get(item))
                      const isIdentical = values.every(v => v === values[0])

                      // If user checked "Only diff" and all items have same value, skip
                      if (onlyDiff && isIdentical && compareList.length > 1) {
                        return null
                      }

                      return (
                        <tr
                          key={rIdx}
                          className="border-b border-surface-100 dark:border-slate-800/80 hover:bg-surface-50/60 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="p-4 text-xs font-semibold text-ink-muted dark:text-slate-400 bg-surface-50/30 dark:bg-slate-900/40 align-middle">
                            {row.label}
                          </td>

                          {compareList.map((item, iIdx) => {
                            const val = values[iIdx]
                            return (
                              <td key={item.id} className="p-4 text-xs text-ink dark:text-slate-200 align-middle">
                                {row.highlightStock ? (
                                  <span
                                    className={`badge ${
                                      item.stock > 0 ? 'badge-success' : 'badge-danger'
                                    }`}
                                  >
                                    {val}
                                  </span>
                                ) : (
                                  <span className="font-medium text-ink dark:text-slate-200 leading-relaxed">
                                    {val}
                                  </span>
                                )}
                              </td>
                            )
                          })}

                          {compareList.length < 4 && <td className="p-4 bg-surface-50/20 dark:bg-slate-800/20" />}
                        </tr>
                      )
                    })}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal to pick products to compare */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-surface-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh] transition-colors"
            >
              <div className="p-5 border-b border-surface-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-ink dark:text-white">Chọn sản phẩm so sánh</h3>
                  <p className="text-xs text-ink-muted dark:text-slate-400">Chọn từ danh mục kho hàng của LAPTOPAI</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted dark:text-slate-400 hover:bg-surface-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Search bar inside modal */}
              <div className="p-4 border-b border-surface-100 dark:border-slate-800 bg-surface-50 dark:bg-slate-900/80">
                <input
                  type="text"
                  className="input text-sm"
                  placeholder="Tìm theo tên máy, hãng, SKU..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Product selection list */}
              <div className="p-4 overflow-y-auto space-y-2 flex-1">
                {availableToAdd.length === 0 ? (
                  <p className="text-center py-8 text-sm text-ink-muted dark:text-slate-400">
                    {searchQuery ? 'Không tìm thấy sản phẩm phù hợp' : 'Đã thêm tất cả sản phẩm vào bảng so sánh'}
                  </p>
                ) : (
                  availableToAdd.map(p => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-surface-200 dark:border-slate-800 p-3 hover:border-brand-200 dark:hover:border-cyan-500/30 hover:bg-brand-50/10 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getProductImage(p)}
                          alt={p.name}
                          className="h-12 w-12 object-contain rounded-lg bg-surface-100 dark:bg-slate-800 p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink dark:text-white truncate">{p.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-black text-brand dark:text-cyan-400">{formatPrice(p.price)}</span>
                            <span className="badge badge-neutral text-[10px]">{p.category}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          addCompare(p)
                          addToast(`Đã thêm "${p.name.slice(0, 25)}" vào so sánh`, 'success')
                          if (compareList.length + 1 >= 4) {
                            setShowAddModal(false)
                          }
                        }}
                        className="btn btn-primary btn-sm shrink-0 ml-3"
                      >
                        <Plus className="h-3.5 w-3.5" /> Chọn
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-surface-200 dark:border-slate-800 flex justify-end bg-surface-50 dark:bg-slate-900/80">
                <button onClick={() => setShowAddModal(false)} className="btn btn-outline text-xs py-2 dark:border-slate-700 dark:text-white">
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
