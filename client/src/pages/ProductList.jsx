import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, SlidersHorizontal, PackageSearch, ArrowUpDown, X, ChevronLeft, ChevronRight,
  SlidersVertical, Laptop, Monitor, Cpu, Tv, Headphones, LayoutGrid
} from 'lucide-react'
import { getProducts } from '../services/product.service.js'
import ProductCard from '../components/ProductCard/ProductCard.jsx'
import { SkeletonGrid } from '../components/Loading/SkeletonCard.jsx'
import { staggerContainer, fadeSlideUp, EASE_PREMIUM } from '../utils/motion.js'
import { formatPrice } from '../utils/formatPrice.js'

const PAGE_SIZE = 12

const MAIN_CATEGORIES = [
  { value: '', label: 'Tất cả', icon: LayoutGrid },
  { value: 'laptop', label: 'Laptop', icon: Laptop },
  { value: 'pc', label: 'Máy tính PC', icon: Monitor },
  { value: 'linhkien', label: 'Linh kiện PC', icon: Cpu },
  { value: 'monitor', label: 'Màn hình', icon: Tv },
  { value: 'accessory', label: 'Gear & Phụ kiện', icon: Headphones },
]

const PC_COMPONENT_FILTERS = [
  { value: '', label: 'Tất cả linh kiện' },
  { value: 'cpu', label: 'CPU (Vi xử lý)' },
  { value: 'gpu', label: 'VGA (Card đồ họa)' },
  { value: 'motherboard', label: 'Bo mạch chủ' },
  { value: 'ram', label: 'Bộ nhớ RAM' },
  { value: 'storage', label: 'Ổ cứng SSD/HDD' },
  { value: 'psu', label: 'Nguồn máy tính (PSU)' },
  { value: 'case', label: 'Vỏ thùng Case' },
  { value: 'cooler', label: 'Tản nhiệt CPU/Fan' },
  { value: 'combo', label: 'Combo lắp ráp PC' },
]

const ACCESSORY_FILTERS = [
  { value: '', label: 'Tất cả phụ kiện' },
  { value: 'keyboard', label: 'Bàn phím' },
  { value: 'mouse', label: 'Chuột máy tính' },
  { value: 'audio', label: 'Tai nghe & Âm thanh' },
  { value: 'networking', label: 'Thiết bị mạng' },
  { value: 'software', label: 'Phần mềm bản quyền' },
]

const SORT_OPTIONS = [
  { value: '', label: 'Mặc định' },
  { value: 'asc', label: 'Giá tăng dần' },
  { value: 'desc', label: 'Giá giảm dần' },
  { value: 'name', label: 'Tên A–Z' },
]

const PRICE_PRESETS = [
  { label: 'Tất cả', min: 0, max: 0 },
  { label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { label: '5 – 15 triệu', min: 5000000, max: 15000000 },
  { label: '15 – 30 triệu', min: 15000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: 0 },
]

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [allItems, setAllItems] = useState(null)
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [type, setType] = useState(searchParams.get('category') || '')
  const [subType, setSubType] = useState(searchParams.get('component') || searchParams.get('subCategory') || '')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [priceMin, setPriceMin] = useState(0)
  const [priceMax, setPriceMax] = useState(0)
  const [showPriceFilter, setShowPriceFilter] = useState(false)
  const [brand, setBrand] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  // Sync with URL query parameters
  useEffect(() => {
    const urlQ = searchParams.get('q') || ''
    const urlCat = searchParams.get('category') || ''
    const urlSub = searchParams.get('component') || searchParams.get('subCategory') || ''

    setQ(urlQ)

    // Check if urlCat is actually a subcategory (e.g. ?category=cpu)
    const isPcComp = PC_COMPONENT_FILTERS.some(c => c.value && c.value === urlCat)
    const isAcc = ACCESSORY_FILTERS.some(a => a.value && a.value === urlCat)

    if (isPcComp) {
      setType('linhkien')
      setSubType(urlCat)
    } else if (isAcc) {
      setType('accessory')
      setSubType(urlCat)
    } else if (urlCat === 'monitor') {
      setType('monitor')
      setSubType('')
    } else {
      setType(urlCat)
      setSubType(urlSub)
    }
  }, [searchParams])

  const BRANDS = useMemo(() => {
    if (!allItems) return []
    return [...new Set(allItems.map(p => p.brand).filter(Boolean))].sort()
  }, [allItems])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (q) params.q = q
    if (type) params.category = type
    if (subType) params.component_type = subType
    getProducts(params)
      .then(setAllItems)
      .catch(() => setAllItems([]))
      .finally(() => setLoading(false))
  }, [q, type, subType])

  // Reset page on filter change
  useEffect(() => { setPage(1) }, [q, type, subType, sort, priceMin, priceMax, brand, inStockOnly])

  const items = useMemo(() => {
    if (!allItems) return []
    let copy = [...allItems]
    if (priceMin > 0) copy = copy.filter(p => Number(p.price) >= priceMin)
    if (priceMax > 0) copy = copy.filter(p => Number(p.price) <= priceMax)
    if (brand) copy = copy.filter(p => p.brand === brand)
    if (inStockOnly) copy = copy.filter(p => (p.stock ?? 0) > 0)
    if (sort === 'asc') copy.sort((a, b) => Number(a.price) - Number(b.price))
    else if (sort === 'desc') copy.sort((a, b) => Number(b.price) - Number(a.price))
    else if (sort === 'name') copy.sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    return copy
  }, [allItems, sort, priceMin, priceMax, brand, inStockOnly])

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const paginated = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const activePricePreset = PRICE_PRESETS.find(p => p.min === priceMin && p.max === priceMax) || null

  const applyPreset = (preset) => {
    setPriceMin(preset.min)
    setPriceMax(preset.max)
    setShowPriceFilter(false)
  }

  const clearFilters = () => {
    setQ('')
    setType('')
    setSubType('')
    setSort('')
    setPriceMin(0)
    setPriceMax(0)
    setBrand('')
    setInStockOnly(false)
  }

  const hasActiveFilter = q || type || subType || sort || priceMin > 0 || priceMax > 0 || brand || inStockOnly

  const currentCategoryTitle = useMemo(() => {
    if (subType) {
      const allSub = [...PC_COMPONENT_FILTERS, ...ACCESSORY_FILTERS]
      const found = allSub.find(s => s.value === subType)
      if (found) return found.label
    }
    if (type === 'laptop') return 'Máy tính xách tay & Laptop'
    if (type === 'pc') return 'Máy tính để bàn & PC'
    if (type === 'linhkien') return 'Linh kiện máy tính & Nâng cấp PC'
    if (type === 'monitor') return 'Màn hình máy tính'
    if (type === 'accessory') return 'Gaming Gear & Phụ kiện'
    return 'Tất cả sản phẩm'
  }, [type, subType])

  return (
    <div className="page-container py-10">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_PREMIUM }} className="mb-8">
        <p className="section-eyebrow mb-2">Danh mục sản phẩm</p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="section-title">{currentCategoryTitle}</h1>
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
            {loading ? 'Đang tải...' : `${items.length} sản phẩm`}
          </span>
        </div>
      </motion.div>

      {/* Filter Bar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_PREMIUM, delay: 0.1 }}
        className="card p-4 sm:p-5 mb-8 space-y-4 shadow-sm border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
        
        {/* Main Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {MAIN_CATEGORIES.map(({ value, label, icon: Icon }) => {
            const isActive = type === value
            return (
              <button
                key={value}
                onClick={() => {
                  setType(value)
                  setSubType('')
                  setBrand('')
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border
                  ${isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:text-indigo-600 dark:hover:text-white'}`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-400'}`} />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Subcategory: PC Components */}
        {(type === 'linhkien' || type === '') && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" /> Phân loại linh kiện:
              </span>
              {subType && (
                <button
                  onClick={() => setSubType('')}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Xem tất cả linh kiện
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {PC_COMPONENT_FILTERS.map(comp => (
                <button
                  key={comp.value}
                  onClick={() => {
                    if (type === '') setType('linhkien')
                    setSubType(subType === comp.value ? '' : comp.value)
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    subType === comp.value
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 font-semibold shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200'
                  }`}
                >
                  {comp.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Subcategory: Accessories & Gear */}
        {type === 'accessory' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" /> Phân loại phụ kiện:
              </span>
              {subType && (
                <button
                  onClick={() => setSubType('')}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Xem tất cả phụ kiện
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {ACCESSORY_FILTERS.map(acc => (
                <button
                  key={acc.value}
                  onClick={() => setSubType(subType === acc.value ? '' : acc.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    subType === acc.value
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 font-semibold shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Brands Filter */}
        {BRANDS.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
              Thương hiệu:
            </span>
            {BRANDS.map(b => (
              <button
                key={b}
                onClick={() => setBrand(brand === b ? '' : b)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  brand === b
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-200 hover:text-indigo-600'
                }`}
              >
                {b}
              </button>
            ))}
            {brand && (
              <button
                onClick={() => setBrand('')}
                className="text-xs text-rose-500 hover:underline ml-1 font-semibold"
              >
                Bỏ chọn hãng
              </button>
            )}
          </div>
        )}

        {/* Search, Sort, Price & Stock Controls */}
        <div className="flex flex-wrap gap-3 items-center pt-3 border-t border-slate-100 dark:border-slate-800">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              className="input pl-10"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Tìm kiếm sản phẩm theo tên, model..."
            />
            {q && (
              <button
                onClick={() => setQ('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <select
              className="input py-2.5 min-w-[150px]"
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Price filter toggle */}
          <button
            onClick={() => setShowPriceFilter(v => !v)}
            className={`btn btn-sm gap-1.5 ${(priceMin > 0 || priceMax > 0) ? 'btn-primary' : 'btn-outline'}`}
          >
            <SlidersVertical className="h-3.5 w-3.5" />
            {activePricePreset && activePricePreset.min === 0 && activePricePreset.max === 0
              ? 'Lọc giá'
              : activePricePreset?.label || 'Lọc giá'}
          </button>
          
          {/* In-stock toggle */}
          <label className="flex items-center gap-2 text-sm cursor-pointer border px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 select-none hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <input
              type="checkbox"
              className="accent-indigo-600 rounded"
              checked={inStockOnly}
              onChange={e => setInStockOnly(e.target.checked)}
            />
            <span>Còn hàng</span>
          </label>

          {/* Clear all filters */}
          {hasActiveFilter && (
            <button
              onClick={clearFilters}
              className="btn btn-ghost btn-sm gap-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600"
            >
              <X className="h-3.5 w-3.5" /> Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Price presets accordion */}
        <AnimatePresence>
          {showPriceFilter && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-slate-100 dark:border-slate-800 pt-3"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-2">
                Khoảng giá phù hợp
              </p>
              <div className="flex flex-wrap gap-2">
                {PRICE_PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all duration-150
                      ${priceMin === preset.min && priceMax === preset.max
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-200 hover:text-indigo-600'}`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {loading ? (
        <SkeletonGrid count={PAGE_SIZE} cols="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
      ) : items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center card p-8 border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <div className="h-20 w-20 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center mb-5">
            <PackageSearch className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Không tìm thấy sản phẩm phù hợp</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
            Thử thay đổi từ khóa tìm kiếm, chọn lại danh mục hoặc xóa bộ lọc để xem toàn bộ danh mục sản phẩm.
          </p>
          <button onClick={clearFilters} className="btn btn-primary">
            Xóa bộ lọc & Xem tất cả
          </button>
        </motion.div>
      ) : (
        <>
          <motion.div
            variants={staggerContainer(0.05)}
            initial="hidden"
            animate="show"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence>
              {paginated.map(p => (
                <ProductCard key={p.id} p={p} />
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              variants={fadeSlideUp}
              initial="hidden"
              animate="show"
              className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6"
            >
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Hiển thị trang <span className="font-semibold text-slate-900 dark:text-white">{page}</span> / {totalPages} (tổng cộng {items.length} sản phẩm)
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn btn-ghost btn-sm disabled:opacity-40"
                  title="Trang trước"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pg
                  if (totalPages <= 7) pg = i + 1
                  else if (page <= 4) pg = i + 1
                  else if (page >= totalPages - 3) pg = totalPages - 6 + i
                  else pg = page - 3 + i
                  if (pg < 1 || pg > totalPages) return null
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`h-8 w-8 rounded-lg text-sm font-semibold transition-all ${
                        page === pg
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {pg}
                    </button>
                  )
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn btn-ghost btn-sm disabled:opacity-40"
                  title="Trang sau"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}
