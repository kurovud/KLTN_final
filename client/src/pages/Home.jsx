import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, BadgePercent, BrainCircuit, Clock3,
  ShieldCheck, Sparkles, Zap, Star, TrendingUp, Package,
} from 'lucide-react'
import { getProducts } from '../services/product.service.js'
import ProductCard from '../components/ProductCard/ProductCard.jsx'
import { SkeletonGrid } from '../components/Loading/SkeletonCard.jsx'
import {
  heroTextContainer, heroTextReveal, staggerContainer,
  fadeSlideUp, EASE_PREMIUM
} from '../utils/motion.js'

/* ── Countdown helper ── */
function useCountdown() {
  const [t, setT] = useState({ hours: 0, minutes: 0, seconds: 0 })
  useEffect(() => {
    const tick = () => {
      const target = new Date(); target.setHours(23, 59, 59, 999)
      const diff = Math.max(0, target - Date.now())
      setT({
        hours:   Math.floor(diff / 3_600_000),
        minutes: Math.floor((diff % 3_600_000) / 60_000),
        seconds: Math.floor((diff % 60_000) / 1000),
      })
    }
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id)
  }, [])
  return t
}

/* ── Animated countdown digit ── */
function CountDigit({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-11 w-13 sm:h-12 sm:w-14 overflow-hidden rounded-xl bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 flex items-center justify-center shadow-inner">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: '0%',    opacity: 1 }}
            exit={{    y: '100%',  opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_PREMIUM }}
            className="absolute text-lg sm:text-xl font-black text-white tabular-nums"
          >
            {String(value).padStart(2, '0')}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 text-[10px] uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400 font-semibold">
        {label}
      </span>
    </div>
  )
}

/* ── Features list ── */
const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Bảo hành minh bạch',
    desc:  'Cam kết 100% chính hãng, bảo hành điện tử nhanh chóng theo SĐT, hỗ trợ đổi mới linh hoạt.',
    color: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/60',
    link:  '/warranty',
    actionLabel: 'Tra cứu & Chính sách',
  },
  {
    icon: Zap,
    title: 'Mô phỏng PC 3D',
    desc:  'Lắp ráp trực quan, kiểm tra tự động kích thước thùng máy, công suất nguồn và độ tương thích phần cứng.',
    color: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800/60',
    link:  '/builder',
    actionLabel: 'Trải nghiệm PC Builder',
  },
  {
    icon: BrainCircuit,
    title: 'Trợ lý cấu hình chu đáo',
    desc:  'Lắng nghe nhu cầu công việc, học tập hay chơi game để đề xuất những cấu hình phù hợp ngân sách nhất.',
    color: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/60',
    link:  '/chatbot',
    action: 'open-chat',
    actionLabel: 'Trò chuyện cùng trợ lý',
  },
]

const CATEGORY_LINKS = [
  { title: 'Laptop & Gaming', href: '/products?category=laptop',   icon: TrendingUp },
  { title: 'Tự Build PC 3D',  href: '/builder',                    icon: Zap        },
  { title: 'Linh & Phụ kiện', href: '/products?category=linhkien', icon: Package    },
]

const STATS = [
  { value: '500+', label: 'Hàng chính hãng' },
  { value: '24/7', label: 'Tư vấn nhiệt tình'  },
  { value: 'Live', label: 'Mô phỏng chuẩn 3D' },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const countdown = useCountdown()

  useEffect(() => {
    getProducts({ type: 'laptop' })
      .then((items) => setProducts(items.slice(0, 4)))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-container py-6 sm:py-10 space-y-14 sm:space-y-20">

      {/* ══════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════ */}
      <section className="grid gap-8 lg:gap-12 lg:grid-cols-[1.2fr_0.8fr] items-center">

        {/* Left — Kinetic Typography */}
        <div className="space-y-6">

          {/* Eyebrow tag */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          >
            <span className="hero-tag">
              <Sparkles className="h-3.5 w-3.5" />
              LAPTOPAI · Nền tảng Công nghệ & Thiết bị Điện tử Hiện đại
            </span>
          </motion.div>

          {/* Headline — concise, impactful, elegant */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_PREMIUM, delay: 0.1 }}
          >
            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black text-slate-900 dark:text-white tracking-tight leading-[1.18]">
              LAPTOPAI <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300">
                Kiến tạo Tuyệt phẩm
              </span> <br />
              Công nghệ Đích thực
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_PREMIUM, delay: 0.2 }}
            className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg"
          >
            Hệ sinh thái mua sắm máy tính và linh kiện cao cấp. Trải nghiệm mô phỏng PC 3D trực quan, chính sách bảo hành minh bạch và nhận tư vấn cấu hình phù hợp với mọi nhu cầu.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_PREMIUM, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <Link
              to="/products"
              className="btn btn-primary btn-md shadow-lg shadow-indigo-500/20"
            >
              Khám phá sản phẩm
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/builder"
              className="btn btn-outline btn-md"
            >
              <Zap className="h-4 w-4 text-amber-500" />
              Mở PC Builder 3D
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 max-w-lg"
          >
            {STATS.map((s, idx) => (
              <div key={s.label} className="space-y-0.5">
                <p className={`text-xl sm:text-2xl font-black tracking-tight ${idx === 1 ? 'text-indigo-600 dark:text-indigo-400' : idx === 2 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                  {s.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — Flash sale + quick categories */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE_PREMIUM, delay: 0.2 }}
          className="space-y-4"
        >
          {/* Flash Sale card */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden">
            {/* Top decorative glow */}
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between text-sm pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                <BadgePercent className="h-4 w-4 text-rose-500 animate-pulse" />
                Ưu đãi Flash Sale Hôm Nay
              </span>
              <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Clock3 className="h-3 w-3" /> Kết thúc 23:59
              </span>
            </div>

            {/* Countdown timer */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 py-1">
              <CountDigit value={countdown.hours}   label="Giờ"  />
              <span className="text-xl font-bold text-slate-300 dark:text-slate-700 mb-4 select-none">:</span>
              <CountDigit value={countdown.minutes} label="Phút" />
              <span className="text-xl font-bold text-slate-300 dark:text-slate-700 mb-4 select-none">:</span>
              <CountDigit value={countdown.seconds} label="Giây" />
            </div>

            {/* Progress */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>Đã bán 14/20 suất ưu đãi</span>
                <span className="text-rose-500 dark:text-rose-400">⚡ Sắp hết suất!</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full" style={{ width: '70%' }} />
              </div>
            </div>

            <Link
              to="/products"
              className="btn btn-primary w-full justify-center text-xs sm:text-sm py-2.5 shadow-md"
            >
              <Star className="h-4 w-4 text-amber-300" />
              Xem toàn bộ sản phẩm ưu đãi
            </Link>
          </div>

          {/* Category quick links (horizontal grid 3 columns, clean & compact) */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {CATEGORY_LINKS.map(({ title, href, icon: Icon }) => (
              <Link
                key={title}
                to={href}
                className="group flex flex-col items-center justify-center p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all text-center"
              >
                <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-600 group-hover:text-white text-indigo-600 dark:text-indigo-400 flex items-center justify-center transition-colors mb-1.5 shadow-sm">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-1 transition-colors">
                  {title}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════ */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="text-center mb-10"
        >
          <p className="section-eyebrow mb-2">Cam kết Giá trị</p>
          <h2 className="section-title">Trải nghiệm Mua sắm Tin cậy & Tiện lợi</h2>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-6 md:grid-cols-3"
        >
          {FEATURES.map(({ icon: Icon, title, desc, color, link, action, actionLabel }) => {
            const handleCardClick = (e) => {
              if (action === 'open-chat') {
                window.dispatchEvent(new CustomEvent('open-chat-widget'))
              }
            }
            return (
              <motion.div
                key={title}
                variants={fadeSlideUp}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ duration: 0.2 }}
                className="feature-card group cursor-pointer border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all flex flex-col justify-between"
                onClick={handleCardClick}
              >
                <Link to={link || '#'} className="flex flex-col justify-between h-full">
                  <div>
                    <div className={`icon-badge icon-badge-lg ${color} mb-5 group-hover:scale-105 transition-transform shadow-sm`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center justify-between">
                      <span>{title}</span>
                      <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-indigo-600 dark:text-indigo-400" />
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4">{desc}</p>
                  </div>
                  <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    <span>{actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURED PRODUCTS
      ══════════════════════════════════════════════ */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex items-end justify-between gap-4 mb-8"
        >
          <div>
            <p className="section-eyebrow mb-2">Top bán chạy</p>
            <h2 className="section-title">Laptop nổi bật cho mọi nhu cầu</h2>
          </div>
          <Link to="/products" className="btn btn-outline btn-sm flex-shrink-0">
            Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        {loading ? (
          <SkeletonGrid count={4} />
        ) : (
          <motion.div
            variants={staggerContainer(0.07)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-40px' }}
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
          >
            {products.map((product) => (
              <ProductCard key={product.id} p={product} />
            ))}
          </motion.div>
        )}
      </section>

      {/* ══════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: EASE_PREMIUM }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-800 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900 border border-transparent dark:border-indigo-900/60 px-8 py-14 text-center shadow-lg"
      >
        {/* Background decorative gradients */}
        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.4), transparent 40%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3), transparent 50%)' }}
        />

        <div className="relative z-10 space-y-5 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 dark:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white uppercase tracking-wider backdrop-blur-sm">
            <BrainCircuit className="h-3.5 w-3.5" /> Trợ lý Hỗ trợ Thông minh
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
            Tư vấn cấu hình chuẩn xác<br />nhanh chóng & tiện lợi
          </h2>
          <p className="text-sm text-indigo-100 dark:text-slate-300 leading-relaxed">
            Đội ngũ tư vấn cùng trợ lý thông minh sẽ giúp bạn chọn đúng sản phẩm theo ngân sách, sở thích và mục đích sử dụng.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/chatbot" className="btn bg-white text-indigo-700 hover:bg-indigo-50 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-500 btn-lg shadow-lg">
              <BrainCircuit className="h-4 w-4" />
              Trò chuyện ngay
            </Link>
            <Link to="/builder" className="btn border border-white/40 text-white hover:bg-white/10 btn-lg">
              Mở PC Builder 3D
            </Link>
          </div>
        </div>
      </motion.section>

    </div>
  )
}
