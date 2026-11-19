import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ShoppingCart, Eye, CheckCircle2, Package, Heart } from 'lucide-react'
import { formatPrice } from '../../utils/formatPrice.js'
import { cardHoverProps, cardImageHoverProps, fadeSlideUp } from '../../utils/motion.js'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useCompare } from '../../context/CompareContext.jsx'
import QuickViewModal from '../QuickViewModal/QuickViewModal.jsx'

import laptopImg from '../../assets/images/laptop_hero.png'
import pcImg from '../../assets/images/pc_hero.png'
import accessoriesImg from '../../assets/images/accessories_hero.png'

const CATEGORY_META = {
  laptop:   { label: 'Laptop',    img: laptopImg,      color: 'from-blue-50 to-indigo-50 dark:from-slate-800/80 dark:to-indigo-950/40'   },
  pc:       { label: 'PC',        img: pcImg,          color: 'from-violet-50 to-purple-50 dark:from-slate-800/80 dark:to-purple-950/40' },
  linhkien: { label: 'Linh kiện', img: accessoriesImg, color: 'from-emerald-50 to-teal-50 dark:from-slate-800/80 dark:to-teal-950/40'  },
}

const COMPONENT_LABELS = {
  cpu: 'CPU',
  gpu: 'VGA / GPU',
  motherboard: 'Mainboard',
  ram: 'RAM',
  storage: 'Ổ cứng',
  psu: 'Nguồn',
  case: 'Vỏ Case',
  cooler: 'Tản nhiệt',
  monitor: 'Màn hình',
  combo: 'Combo PC',
  keyboard: 'Bàn phím',
  mouse: 'Chuột',
  audio: 'Âm thanh',
  networking: 'Mạng',
  software: 'Phần mềm',
}

export default function ProductCard({ p }) {
  const meta = CATEGORY_META[p.category] || { label: 'Sản phẩm', img: laptopImg, color: 'from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-850' }
  const badgeLabel = p.category === 'laptop'
    ? 'Laptop'
    : p.category === 'pc'
    ? 'PC'
    : (COMPONENT_LABELS[p.componentType] || meta.label)
  const inStock = (p.stock ?? 0) > 0
  const imageUrl = p.imageUrls?.[0] || meta.img
  const { add } = useCart()
  const { toggle, has } = useWishlist()
  const { toggleCompare, compareItems } = useCompare()
  const { addToast } = useToast()
  const [added, setAdded] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)
  const isFav = has(p.id)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!inStock) return
    add(p, 1)
    setAdded(true)
    addToast(`Đã thêm "${p.name.slice(0, 30)}${p.name.length > 30 ? '…' : ''}" vào giỏ hàng`, 'success')
    setTimeout(() => setAdded(false), 2000)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(p.id)
    addToast(isFav ? 'Đã xóa khỏi danh sách yêu thích' : 'Đã thêm vào danh sách yêu thích', isFav ? 'info' : 'success')
  }

  return (
    <motion.div variants={fadeSlideUp} {...cardHoverProps} className="product-card group cursor-pointer" style={{ willChange: 'transform, box-shadow' }}>
      {/* Image */}
      <div className={`product-card-img bg-gradient-to-br ${meta.color} relative overflow-hidden transition-colors duration-200`}>
        <motion.img src={imageUrl} alt={p.name || meta.label} {...cardImageHoverProps}
          className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" style={{ willChange: 'transform' }} loading="lazy" draggable={false} />
        {p.discount > 0 && <div className="absolute top-3 left-3 badge badge-danger text-[11px] font-bold shadow-sm">-{p.discount}%</div>}
        {!inStock && (
          <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm flex items-center justify-center">
            <span className="badge badge-neutral text-xs font-semibold">Hết hàng</span>
          </div>
        )}
        
        {/* Quick View Button (Center) */}
        <div className="absolute inset-0 bg-black/40 dark:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center z-10">
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowQuickView(true); }}
            className="btn btn-primary px-4 py-2 rounded-full transform translate-y-3 group-hover:translate-y-0 transition-transform duration-200 text-xs sm:text-sm font-semibold shadow-lg"
          >
            <Eye className="h-4 w-4 mr-1.5" /> Xem nhanh
          </button>
        </div>

        <div className="absolute top-2 right-2 flex flex-col gap-2 z-20">
          {/* Compare button */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCompare(p); addToast('Đã thêm vào so sánh', 'info'); }}
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-all duration-200
              ${compareItems?.find(i => i.id === p.id) ? 'bg-indigo-600 text-white' : 'bg-white/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
            title="So sánh"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 3v18"/><path d="M6 3v18"/><path d="m15 6 3-3 3 3"/><path d="m3 18 3 3 3-3"/></svg>
          </button>
          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-all duration-200
              ${isFav ? 'bg-rose-500 text-white' : 'bg-white/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400'}`}
            title={isFav ? 'Bỏ yêu thích' : 'Thêm yêu thích'}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-white' : ''}`} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3 bg-white dark:bg-slate-900 transition-colors duration-200">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 flex-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{p.name}</h3>
          <div className="flex flex-col gap-1 items-end shrink-0">
            <span className="badge badge-neutral text-[11px]">{badgeLabel}</span>
            {p.brand && <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{p.brand}</span>}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{formatPrice(p.price)}</span>
          {p.original_price && p.original_price > p.price && (
            <span className="text-xs text-slate-400 dark:text-slate-500 line-through">{formatPrice(p.original_price)}</span>
          )}
        </div>
        {p.description && <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{p.description}</p>}
        <div className={`flex items-center gap-1.5 text-xs font-medium ${inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
          {inStock ? <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Còn {p.stock} sản phẩm</> : <><Package className="h-3.5 w-3.5" /> Hết hàng</>}
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          <Link to={`/products/${p.id}`} className="btn btn-outline flex-1 text-xs py-2">
            <Eye className="h-3.5 w-3.5" /> Chi tiết
          </Link>
          <button onClick={handleAddToCart} disabled={!inStock}
            className={`btn flex-1 text-xs py-2 ${added ? 'btn-secondary' : 'btn-primary'} disabled:opacity-40`}>
            <ShoppingCart className="h-3.5 w-3.5" />
            {added ? '✓ Đã thêm' : 'Thêm giỏ'}
          </button>
        </div>
      </div>
      
      {showQuickView && (
        <QuickViewModal product={p} onClose={() => setShowQuickView(false)} />
      )}
    </motion.div>
  )
}
