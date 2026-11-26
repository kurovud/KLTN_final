import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, ShieldCheck, Zap, Star, Package,
  Monitor, Cpu, Headphones, HardDrive, ChevronRight, CheckCircle2,
  Truck, Gift, RotateCcw, Fan, MemoryStick, Power, Layers, Box,
  ShoppingCart, Quote, PhoneCall, Newspaper, Clock, ExternalLink
} from 'lucide-react'
import { getProducts } from '../services/product.service.js'
import ProductCard from '../components/ProductCard/ProductCard.jsx'
import { SkeletonGrid } from '../components/Loading/SkeletonCard.jsx'
import TechMarqueeBanner from '../components/TechShowcase/TechMarqueeBanner.jsx'
import laptopHeroImg from '../assets/images/laptop_hero.png'
import pcHeroImg from '../assets/images/pc_hero.png'
import accessoriesHeroImg from '../assets/images/accessories_hero.png'
import aiBuildLogo from '../assets/images/ai_build_logo.jpg'
import { GEARVN_NEWS } from '../data/gearvnNewsData.js'
import { formatPrice } from '../utils/formatPrice.js'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

/* ── Live Countdown Hook for Deals of the Week ── */
function useCountdown() {
  const [t, setT] = useState({ hours: 14, minutes: 36, seconds: 48 })
  useEffect(() => {
    const tick = () => {
      const target = new Date()
      target.setHours(23, 59, 59, 999)
      const diff = Math.max(0, target - Date.now())
      setT({
        hours:   Math.floor(diff / 3_600_000),
        minutes: Math.floor((diff % 3_600_000) / 60_000),
        seconds: Math.floor((diff % 60_000) / 1000),
      })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return t
}

/* ── 5 Service Guarantee Pillars (Onetech Strip Reference - Image 6) ── */
const SERVICE_PILLARS = [
  {
    icon: Truck,
    title: 'Giao Hàng Hỏa Tốc 2H',
    sub: 'Miễn phí đơn từ 2.000.000đ',
  },
  {
    icon: ShieldCheck,
    title: 'Bảo Hành Chính Hãng',
    sub: 'Cam kết từ 24 – 36 tháng',
  },
  {
    icon: RotateCcw,
    title: 'Đổi Mới Trong 30 Ngày',
    sub: '1 đổi 1 tận nơi nếu lỗi NSX',
  },
  {
    icon: PhoneCall,
    title: 'Hỗ Trợ Kỹ Thuật 24/7',
    sub: 'Kỹ sư phần cứng & Trợ lý AI',
  },
  {
    icon: Gift,
    title: 'Quà Tặng & Ưu Đãi',
    sub: 'Bộ quà Gear cho đơn đầu tiên',
  },
]

/* ── 8 Hardware Categories (Onetech "Shop By Categories" 2x4 Grid - Image 6) ── */
const SHOP_CATEGORIES = [
  {
    title: 'Tản Nhiệt (Cooling)',
    sub: 'AIO 360mm & Tản khí tháp đôi',
    href: '/products?category=linhkien&component=cooler',
    icon: Fan,
    count: '42 mẫu',
    accent: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 border-sky-200/70 dark:border-sky-800/60',
  },
  {
    title: 'Vi Xử Lý (Processor)',
    sub: 'Intel Core Ultra & AMD Ryzen 9000',
    href: '/products?category=linhkien&component=cpu',
    icon: Cpu,
    count: '58 mẫu',
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/70 dark:border-indigo-800/60',
  },
  {
    title: 'Bo Mạch Chủ (Mainboard)',
    sub: 'Z890, Z790, X870E, B650 WIFI',
    href: '/products?category=linhkien&component=motherboard',
    icon: Layers,
    count: '64 mẫu',
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/70 dark:border-emerald-800/60',
  },
  {
    title: 'Bộ Nhớ (RAM DDR5)',
    sub: 'Bus 6000MHz – 8000MHz RGB',
    href: '/products?category=linhkien&component=ram',
    icon: MemoryStick,
    count: '75 mẫu',
    accent: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200/70 dark:border-amber-800/60',
  },
  {
    title: 'Ổ Cứng (Storage SSD)',
    sub: 'NVMe PCIe Gen4 / Gen5 7450MB/s',
    href: '/products?category=linhkien&component=storage',
    icon: HardDrive,
    count: '80 mẫu',
    accent: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200/70 dark:border-rose-800/60',
  },
  {
    title: 'Card Đồ Họa (VGA)',
    sub: 'GeForce RTX 4090 / 4080 / 4070 Super',
    href: '/products?category=linhkien&component=gpu',
    icon: Zap,
    count: '52 mẫu',
    accent: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-purple-200/70 dark:border-purple-800/60',
  },
  {
    title: 'Nguồn Máy Tính (PSU)',
    sub: '750W – 1200W 80 Plus Gold ATX 3.0',
    href: '/products?category=linhkien&component=psu',
    icon: Power,
    count: '36 mẫu',
    accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200/70 dark:border-cyan-800/60',
  },
  {
    title: 'Vỏ Thùng Máy (Case)',
    sub: 'Kính cường lực bể cá Dual-Chamber',
    href: '/products?category=linhkien&component=case',
    icon: Box,
    count: '48 mẫu',
    accent: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200/70 dark:border-blue-800/60',
  },
]

/* ── Customer Reviews (Onetech "What Our Customer Says" - Image 6) ── */
const CUSTOMER_REVIEWS = [
  {
    name: 'Nguyễn Minh Quân',
    role: 'Kỹ sư Dựng hình 3D & Kiến trúc',
    comment: 'Mình tự ráp dàn Workstation RTX 4080 Super trên tính năng PC Builder 3D của shop. Hệ thống kiểm tra sẵn chiều dài card và nguồn ATX 3.0 rất chuẩn, nhận máy sau 2 tiếng đóng gói cực kỳ chắc chắn.',
    rating: 5,
    product: 'Dàn PC Workstation Core i9-14900K',
  },
  {
    name: 'Trần Hoàng Hải',
    role: 'Lập trình viên AI / Machine Learning',
    comment: 'Giá laptop ROG Zephyrus và linh kiện RAM DDR5 ở đây tốt hơn mặt bằng chung, có xuất hóa đơn VAT điện tử ngay sau khi thanh toán VietQR. Dịch vụ hỗ trợ kỹ thuật rất có tâm.',
    rating: 5,
    product: 'ASUS ROG Zephyrus G16 OLED',
  },
  {
    name: 'Lê Thu Trang',
    role: 'Designer & Content Creator',
    comment: 'Bảng so sánh thông số trực quan giúp mình dễ dàng chọn được màn hình Asus ProArt chuẩn màu 100% sRGB. Giao diện sáng rõ, dễ tra cứu bảo hành điện tử theo số serial.',
    rating: 5,
    product: 'Màn hình ASUS ProArt 27" 2K',
  },
]

const PARTNER_BRANDS = ['ASUS', 'MSI', 'DELL', 'HP', 'LENOVO', 'NVIDIA', 'AMD', 'CORSAIR', 'BENQ']

export default function Home() {
  const [allProducts, setAllProducts] = useState([])
  const [laptops, setLaptops] = useState([])
  const [components, setComponents] = useState([])
  const [loading, setLoading] = useState(true)
  const countdown = useCountdown()
  const { add } = useCart()
  const { addToast } = useToast()

  useEffect(() => {
    getProducts()
      .then((res) => {
        const items = Array.isArray(res) ? res : (res?.items || [])
        setAllProducts(items)
        setLaptops(items.filter(p => p.category === 'laptop').slice(0, 8))
        setComponents(items.filter(p => p.category === 'linhkien' || p.category === 'pc').slice(0, 8))
      })
      .catch(() => {
        setAllProducts([])
        setLaptops([])
        setComponents([])
      })
      .finally(() => setLoading(false))
  }, [])

  /* Đồng bộ số lượng định lượng thực tế cho từng danh mục phần cứng trên Trang chủ */
  const dynamicShopCategories = useMemo(() => {
    return SHOP_CATEGORIES.map((cat) => {
      const m = cat.href.match(/component=([a-z_]+)/i)
      const compKey = m ? m[1].toLowerCase() : ''
      if (!compKey || allProducts.length === 0) return cat
      const realCount = allProducts.filter((p) => {
        const ct = (p.componentType || p.component_type || '').toLowerCase()
        if (compKey === 'cooler') return ct === 'cooler' || ct === 'cpu_cooler'
        return ct === compKey
      }).length
      return {
        ...cat,
        count: realCount > 0 ? `${realCount} mẫu` : cat.count,
      }
    })
  }, [allProducts])

  const weeklyDeals = useMemo(() => {
    const combined = [...components, ...laptops]
    return combined.slice(0, 2)
  }, [components, laptops])

  return (
    <div className="space-y-14 sm:space-y-20 pb-16">

      {/* ══════════════════════════════════════════════════════════
          1. SUB-NAV CATEGORY STRIP (Onetech Top Strip - Image 6)
      ══════════════════════════════════════════════════════════ */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 -mt-6 sm:-mt-8 mb-4 py-2.5 shadow-2xs">
        <div className="page-container flex items-center justify-between gap-4 text-xs font-semibold overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-6 whitespace-nowrap text-slate-700 dark:text-slate-300">
            <Link to="/products?category=laptop" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
              <Monitor className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-400" />
              Laptop Gaming & Đồ Họa
            </Link>
            <Link to="/builder" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              Lắp Ráp PC 3D (BuildCores)
            </Link>
            <Link to="/products?category=linhkien" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-emerald-600" />
              Linh Kiện PC Chính Hãng
            </Link>
            <Link to="/products?category=monitor" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
              <Monitor className="h-3.5 w-3.5 text-sky-600" />
              Màn Hình Chuyên Nghiệp
            </Link>
            <Link to="/products?category=accessory" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 text-rose-500" />
              Bàn Phím & Chuột Gaming
            </Link>
            <Link to="/compare" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
              So Sánh Cấu Hình
            </Link>
            <Link to="/news" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-indigo-600 dark:text-cyan-400 font-bold">
              <Newspaper className="h-3.5 w-3.5" />
              Tin Tức Công Nghệ (GearVN)
            </Link>
          </div>
          <div className="hidden lg:flex items-center gap-4 whitespace-nowrap text-slate-500 dark:text-slate-400 text-[11px]">
            <Link to="/orders" className="hover:text-indigo-600 dark:hover:text-cyan-400 font-semibold">
              Tra cứu đơn hàng
            </Link>
            <span>•</span>
            <Link to="/warranty" className="hover:text-indigo-600 dark:hover:text-cyan-400 font-semibold">
              Bảo hành điện tử
            </Link>
            <span>•</span>
            <span className="font-mono">
              Hotline: <b className="text-slate-900 dark:text-white">1900 6868</b>
            </span>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          2. ONETECH 3-COLUMN BENTO HERO SHOWCASE (Image 6 Top)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

          {/* Left Hero Card (6 cols): Flagship Laptop & RTX Graphics Power */}
          <div className="lg:col-span-6 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group">
            <div className="grid sm:grid-cols-[1.15fr_0.85fr] gap-4 items-center relative z-10 my-auto">
              <div className="space-y-3.5">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Ưu đãi giới hạn tuần này
                </span>
                <h1 className="text-2xl sm:text-3xl xl:text-[2.15rem] font-black text-slate-900 dark:text-white tracking-tight leading-[1.18]">
                  Sở Hữu Sức Mạnh <br />
                  <span className="text-blue-600 dark:text-cyan-400">Laptop & Card Đồ Họa RTX</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Hiệu năng xử lý đồ họa và AI vượt trội từ dòng MSI, ASUS ROG & NVIDIA GeForce RTX 40/50 Series chính hãng.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to="/products?category=laptop"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-2.5 shadow-sm transition-all"
                  >
                    <span>Mua ngay</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/builder"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm px-4 py-2.5 transition-all"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                    <span>Ráp PC 3D</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <img
                  src={laptopHeroImg}
                  alt="Flagship Gaming Laptop & Graphics"
                  className="w-full max-h-[220px] sm:max-h-[250px] object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>

          {/* Center Hero Card (3 cols): 4K Resolution Monitor */}
          <div className="lg:col-span-3 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col justify-between group overflow-hidden">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Chuẩn màu đồ họa 100% DCI-P3
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white leading-snug">
                Màn Hình Đồ Họa <br />
                <span className="text-blue-600 dark:text-cyan-400">4K OLED 240Hz</span>
              </h2>
              <Link
                to="/products?category=monitor"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white pt-1 hover:text-blue-600 dark:hover:text-cyan-400"
              >
                <span>Khám phá ngay</span>
                <span className="h-4 w-4 rounded-full bg-amber-400 text-slate-950 inline-flex items-center justify-center text-[10px]">→</span>
              </Link>
            </div>

            <div className="pt-4 flex items-center justify-center">
              <img
                src={pcHeroImg}
                alt="4K Resolution Monitor & PC"
                className="max-h-[155px] w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Right Stacked Column (3 cols): Gaming Mouse & Mechanical Keyboard */}
          <div className="lg:col-span-3 flex flex-col gap-5">
            {/* Top Small Card */}
            <div className="flex-1 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 flex items-center justify-between gap-3 group">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  Cảm biến quang 26.000 DPI
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                  Chuột Gaming <br />
                  <span className="text-blue-600 dark:text-cyan-400">Siêu Nhẹ 8KHz</span>
                </h3>
                <Link
                  to="/products?category=accessory"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white pt-1 hover:text-blue-600"
                >
                  <span>Mua ngay</span>
                  <span className="h-4 w-4 rounded-full bg-amber-400 text-slate-950 inline-flex items-center justify-center text-[10px]">→</span>
                </Link>
              </div>
              <img
                src={accessoriesHeroImg}
                alt="Gaming Mouse & Gear"
                className="h-20 w-20 object-contain drop-shadow group-hover:scale-105 transition-transform"
              />
            </div>

            {/* Bottom Small Card */}
            <div className="flex-1 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 flex items-center justify-between gap-3 group">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  Switch cơ học Hotswap
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                  Bàn Phím Cơ <br />
                  <span className="text-blue-600 dark:text-cyan-400">Custom RGB</span>
                </h3>
                <Link
                  to="/products?category=accessory"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white pt-1 hover:text-blue-600"
                >
                  <span>Mua ngay</span>
                  <span className="h-4 w-4 rounded-full bg-amber-400 text-slate-950 inline-flex items-center justify-center text-[10px]">→</span>
                </Link>
              </div>
              <div className="h-16 w-20 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center">
                <Headphones className="h-8 w-8 text-blue-600 dark:text-cyan-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
          </div>

        </div>

        {/* ── 5-Column Service Guarantee Bar (Onetech Service Strip - Image 6) ── */}
        <div className="mt-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 gap-4 sm:gap-0">
            {SERVICE_PILLARS.map((item, idx) => {
              const Icon = item.icon
              return (
                <div key={item.title} className={`flex items-center gap-3.5 ${idx > 0 ? 'sm:pl-5' : ''} ${idx < 4 ? 'sm:pr-3' : ''} pt-3 sm:pt-0 first:pt-0`}>
                  <div className="h-10 w-10 rounded-xl bg-amber-400/15 text-amber-600 dark:text-amber-400 border border-amber-400/30 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.sub}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          3. SHOP BY CATEGORIES (8 Hardware Boxes 2x4 Grid - Image 6)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Danh Mục Linh Kiện & Phần Cứng
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Đầy đủ linh kiện chính hãng phục vụ nâng cấp máy và lắp ráp PC theo yêu cầu
            </p>
          </div>
          <Link
            to="/products?category=linhkien"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400"
          >
            <span>Tất cả linh kiện</span>
            <span className="h-6 w-6 rounded-md bg-amber-400 text-slate-950 inline-flex items-center justify-center">
              <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dynamicShopCategories.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.title}
                to={cat.href}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 p-4 flex items-center gap-4 shadow-2xs hover:shadow-md transition-all"
              >
                <div className={`h-14 w-14 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${cat.accent}`}>
                  <Icon className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                      {cat.title}
                    </h3>
                    <span className="text-[10px] font-mono font-bold text-slate-400">{cat.count}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {cat.sub}
                  </p>
                  <span className="inline-block mt-1.5 text-[11px] font-bold text-blue-600 dark:text-cyan-400 group-hover:underline">
                    Xem danh mục →
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          4. DUAL PROMOTIONAL BANNERS (Onetech Dark Battle-Station Banners - Image 6)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Dark Promo Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 border border-slate-800 p-6 sm:p-8 text-white flex items-center justify-between gap-4 group">
            <div className="space-y-2.5 max-w-xs relative z-10">
              <span className="inline-block px-2.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-bold uppercase tracking-wider">
                Workstation & Đồ Họa
              </span>
              <h3 className="text-lg sm:text-xl font-black leading-snug">
                Hệ Thống Máy Trạm <span className="text-amber-400">Đã Kiểm Định</span> Với Giá Tối Ưu
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Cấu hình tối ưu cho Render 3D, chạy mô hình AI cục bộ và biên tập video 4K/8K.
              </p>
              <div className="pt-1">
                <Link
                  to="/products?category=laptop"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 hover:bg-white hover:text-slate-950 px-4 py-2 text-xs font-bold transition-colors"
                >
                  <span>Xem cấu hình</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <img
              src={laptopHeroImg}
              alt="Workstation System"
              className="h-28 sm:h-36 w-auto object-contain drop-shadow-2xl group-hover:scale-105 transition-transform"
            />
          </div>

          {/* Right Dark Promo Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/80 border border-slate-800 p-6 sm:p-8 text-white flex items-center justify-between gap-4 group">
            <div className="space-y-2.5 max-w-xs relative z-10">
              <span className="inline-block px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                Ưu Đãi Tới 15%
              </span>
              <h3 className="text-lg sm:text-xl font-black leading-snug">
                Dàn Máy Gaming <span className="text-amber-400">Thế Hệ Mới Nhất</span> Giảm Tới 15%
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tặng kèm gói cân màu màn hình, lắp đặt tản nước thẩm mỹ và bảo hành tận nhà.
              </p>
              <div className="pt-1">
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 px-4 py-2 text-xs font-extrabold transition-colors"
                >
                  <span>Dựng cấu hình 3D</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <img
              src={pcHeroImg}
              alt="New Gaming PC System"
              className="h-28 sm:h-36 w-auto object-contain drop-shadow-2xl group-hover:scale-105 transition-transform"
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          5. FEATURED PRODUCTS GRID (Laptops & Flagship Systems)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              Sản Phẩm Chủ Lực
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Laptop Gaming & Đồ Họa Bán Chạy
            </h2>
          </div>
          <Link to="/products?category=laptop" className="btn btn-outline btn-sm flex-shrink-0 font-bold">
            Xem toàn bộ laptop <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonGrid count={8} />
        ) : laptops.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {laptops.map((product) => (
              <ProductCard key={product.id} p={product} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            Đang tải danh mục laptop...
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════
          6. AI BUILD — SMART PC STORE & AI ADVISOR CALLOUT BANNER
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white border border-slate-800 p-7 sm:p-10 shadow-xl">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                <Zap className="h-3.5 w-3.5 text-amber-400" /> AI BUILD • SMART PC STORE & AI ADVISOR
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight">
                Kiến Tạo Dàn PC <span className="text-cyan-400">Tản Nhiệt Nước & AI</span> <br className="hidden sm:inline" />
                Trong Không Gian 3D Tỉ Lệ 1:1
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                Kiểm tra trực tiếp kích thước VGA, khe RAM DDR5, tản nhiệt nước AIO 360mm và ước tính điểm 3DMark + công suất nguồn PSU theo thời gian thực cùng trợ lý AI Advisor thông minh.
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs pt-1 max-w-lg">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                  <span className="text-cyan-400 font-mono font-black text-base">100% Real 3D</span>
                  <p className="font-bold text-white">Chuẩn Socket & Kích Thước</p>
                  <p className="text-[11px] text-slate-400">Tự động cảnh báo xung đột chân cắm</p>
                </div>
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                  <span className="text-amber-400 font-mono font-black text-base">AI Advisor</span>
                  <p className="font-bold text-white">Dự Báo FPS & 3DMark</p>
                  <p className="text-[11px] text-slate-400">Tối ưu hiệu năng trên từng đồng vốn</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-3 shadow-md transition-all"
                >
                  <span>Mở Phòng Lab AI BUILD 3D</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/chatbot"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 hover:border-cyan-400 text-slate-200 font-bold text-xs sm:text-sm px-4 py-3 transition-all"
                >
                  <span>Tư vấn cùng AI Advisor</span>
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl shadow-cyan-500/15 max-w-[340px] w-full">
                <img
                  src={aiBuildLogo}
                  alt="AI BUILD — Smart PC Store & AI Advisor"
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          7. SHOP BY NEW PRODUCTS (Hardware & Components Grid)
      ══════════════════════════════════════════════════════════ */}
      {components.length > 0 && (
        <section className="page-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                <Package className="h-3.5 w-3.5" />
                Linh Kiện Mới Cập Bến
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Linh Kiện PC & Màn Hình Chính Hãng
              </h2>
            </div>
            <Link to="/products?category=linhkien" className="btn btn-outline btn-sm flex-shrink-0 font-bold">
              Xem tất cả linh kiện <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {components.slice(0, 4).map((product) => (
              <ProductCard key={product.id} p={product} />
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          8. DEALS OF THE WEEK WITH COUNTDOWN (Onetech Weekly Deals - Image 6)
      ══════════════════════════════════════════════════════════ */}
      {weeklyDeals.length > 0 && (
        <section className="page-container">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Ưu Đãi Tâm Điểm Trong Tuần (Deals Of The Week)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Giá ưu đãi đặc biệt áp dụng số lượng giới hạn kèm quà tặng chính hãng
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {weeklyDeals.map((deal) => {
              const imgUrl = deal.imageUrls?.[0] || deal.image_urls?.[0] || laptopHeroImg
              const origPrice = Math.round((Number(deal.price || 0) * 1.15) / 10000) * 10000

              return (
                <div
                  key={`deal-${deal.id}`}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xs hover:border-amber-400 transition-colors"
                >
                  <div className="w-full sm:w-48 h-44 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 flex items-center justify-center shrink-0 relative">
                    <span className="absolute top-2.5 left-2.5 rounded bg-rose-600 text-white font-mono text-[10px] font-extrabold px-2 py-0.5">
                      GIẢM 15%
                    </span>
                    <img
                      src={imgUrl}
                      alt={deal.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="flex-1 space-y-3 w-full">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                        (Suất ưu đãi chính hãng)
                      </span>
                    </div>

                    <Link
                      to={`/products/${deal.id}`}
                      className="text-base font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 line-clamp-2 block"
                    >
                      {deal.name}
                    </Link>

                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xl font-black font-mono text-rose-600 dark:text-amber-400">
                        {formatPrice(deal.price)}
                      </span>
                      <span className="text-xs font-mono text-slate-400 line-through">
                        {formatPrice(origPrice)}
                      </span>
                    </div>

                    {/* Countdown Timer Boxes (03 : 36 : 48 style from Image 6) */}
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        {[
                          { val: countdown.hours, lbl: 'Giờ' },
                          { val: countdown.minutes, lbl: 'Phút' },
                          { val: countdown.seconds, lbl: 'Giây' },
                        ].map((box, bIdx) => (
                          <div
                            key={box.lbl}
                            className="flex flex-col items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 min-w-[44px]"
                          >
                            <span className="font-mono text-xs font-black text-slate-900 dark:text-white">
                              {String(box.val).padStart(2, '0')}
                            </span>
                            <span className="text-[9px] uppercase text-slate-500 dark:text-slate-400 font-bold">
                              {box.lbl}
                            </span>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          add(deal, 1)
                          addToast(`Đã thêm "${deal.name.slice(0, 28)}..." vào giỏ hàng`, 'success')
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs px-4 py-2.5 shadow-xs transition-all cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>Mua ngay</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          9. FULL-WIDTH PRODUCT GALLERY MARQUEE
      ══════════════════════════════════════════════════════════ */}
      <TechMarqueeBanner liveProducts={allProducts} />

      {/* ══════════════════════════════════════════════════════════
          9.5. TIN TỨC CÔNG NGHỆ & ĐÁNH GIÁ PHẦN CỨNG (GEARVN BLOGS)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 mb-1">
              <Newspaper className="h-3.5 w-3.5" />
              Chuyên Trang Công Nghệ • Nguồn GEARVN Blogs
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Tin Tức Công Nghệ, Benchmark AI & Thủ Thuật PC
            </h2>
          </div>
          <Link to="/news" className="btn btn-outline btn-sm flex-shrink-0 font-bold">
            Xem tất cả bài viết <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GEARVN_NEWS.slice(0, 4).map((art) => (
            <Link
              key={art.slug}
              to={`/news/${art.slug}`}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-2xs hover:shadow-lg hover:border-indigo-500/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-lg bg-slate-950/80 backdrop-blur-xs text-cyan-300 border border-cyan-500/30 text-[10px] font-bold px-2.5 py-0.5">
                    {art.categoryLabel}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{art.author}</span>
                    <span>•</span>
                    <span>{art.readTime || '5 phút đọc'}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2 leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-cyan-400">
                <span>Đọc bài phân tích</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          10. CUSTOMER TESTIMONIALS & OFFICIAL BRAND LOGOS (Image 6 Bottom)
      ══════════════════════════════════════════════════════════ */}
      <section className="page-container space-y-12">
        <div>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Đánh Giá Thực Tế Từ Khách Hàng
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Hơn 15.000+ kỹ sư, lập trình viên và game thủ đã tin chọn hệ thống LAPTOPAI
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div
                key={rev.name}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <Quote className="h-4 w-4 text-slate-300 dark:text-slate-700" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-900 dark:bg-slate-800 text-amber-400 font-black text-xs flex items-center justify-center shrink-0">
                    {rev.name.split(' ').slice(-1)[0][0]}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {rev.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {rev.role} • <span className="text-blue-600 dark:text-cyan-400 font-semibold">{rev.product}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Official Partner Brand Strip (ASUS, HP, DELL, BenQ, Lenovo, NVIDIA - Image 6) */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-5 px-6">
          <div className="flex flex-wrap items-center justify-around gap-6 sm:gap-10">
            {PARTNER_BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/products?q=${encodeURIComponent(brand)}`}
                className="text-base sm:text-lg font-black tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors select-none"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
