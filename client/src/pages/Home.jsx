import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ShieldCheck, Star,
  Laptop,
  Truck, Gift, RotateCcw, Box,
  ShoppingCart, PhoneCall
} from 'lucide-react'
import { getProducts } from '../services/product.service.js'
import ProductCard from '../components/ProductCard/ProductCard.jsx'
import { SkeletonGrid } from '../components/Loading/SkeletonCard.jsx'
import FeaturedDevices from '../components/TechShowcase/FeaturedDevices.jsx'
import laptopHeroImg from '../assets/images/laptop_hero.png'
import pcHeroImg from '../assets/images/pc_hero.png'
import laptopCategoryImg from '../assets/images/home-categories/laptop.webp'
import pcCategoryImg from '../assets/images/home-categories/pc.webp'
import componentCategoryImg from '../assets/images/home-hardware/gpu.webp'
import monitorCategoryImg from '../assets/images/home-categories/monitor.webp'
import keyboardCategoryImg from '../assets/images/home-categories/keyboard.webp'
import mouseCategoryImg from '../assets/images/home-categories/mouse.webp'
import { GEARVN_NEWS } from '../data/gearvnNewsData.js'
import { formatPrice } from '../utils/formatPrice.js'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import './Home.css'

const STORE_CATEGORIES = [
  { label: 'Laptop', image: laptopCategoryImg, href: '/products?category=laptop' },
  { label: 'Máy tính PC', image: pcCategoryImg, href: '/products?category=pc' },
  { label: 'Linh kiện', image: componentCategoryImg, href: '/products?category=linhkien' },
  { label: 'Màn hình', image: monitorCategoryImg, href: '/products?category=monitor' },
  { label: 'Bàn phím', image: keyboardCategoryImg, href: '/products?category=keyboard' },
  { label: 'Chuột', image: mouseCategoryImg, href: '/products?category=mouse' },
]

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

const SHOP_CATEGORIES = [
  { type: 'cooler', title: 'Tản nhiệt', tint: 'ice' },
  { type: 'cpu', title: 'Vi xử lý', tint: 'lavender' },
  { type: 'motherboard', title: 'Bo mạch chủ', tint: 'mint' },
  { type: 'ram', title: 'Bộ nhớ RAM', tint: 'peach' },
  { type: 'storage', title: 'Ổ lưu trữ', tint: 'ice' },
  { type: 'gpu', title: 'Card đồ họa', tint: 'lavender' },
  { type: 'psu', title: 'Nguồn máy tính', tint: 'mint' },
  { type: 'case', title: 'Vỏ máy tính', tint: 'peach' },
].map(category => ({
  ...category,
  image: new URL(`../assets/images/home-hardware/${category.type}.webp`, import.meta.url).href,
}))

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
  const [loadFailed, setLoadFailed] = useState(false)
  const { add } = useCart()
  const { addToast } = useToast()

  useEffect(() => {
    getProducts()
      .then((res) => {
        const items = Array.isArray(res) ? res : (res?.items || [])
        setAllProducts(items)
        setLaptops(items.filter(p => p.category === 'laptop').slice(0, 4))
        setComponents(items.filter(p => p.category === 'linhkien' || p.category === 'pc').slice(0, 4))
      })
      .catch(() => {
        setLoadFailed(true)
      })
      .finally(() => setLoading(false))
  }, [])

  const weeklyDeals = useMemo(() => {
    return allProducts
      .filter(product => Number(product.discount) > 0 || Number(product.original_price) > Number(product.price))
      .slice(0, 2)
  }, [allProducts])

  return (
    <div className="home-page">
      <aside className="home-promo-rails" aria-label="Khám phá sản phẩm">
        <Link to="/products?category=laptop" className="home-promo-rail home-promo-laptop">
          <span>Laptop</span>
          <strong>Sẵn sàng cho game</strong>
          <img src={laptopCategoryImg} alt="" loading="lazy" />
          <span>Xem laptop <ArrowRight aria-hidden="true" /></span>
        </Link>
        <Link to="/products?category=linhkien&component=gpu" className="home-promo-rail home-promo-gpu">
          <span>Card đồ họa</span>
          <strong>Nâng cấp hiệu năng</strong>
          <img src={componentCategoryImg} alt="" loading="lazy" />
          <span>Xem GPU <ArrowRight aria-hidden="true" /></span>
        </Link>
      </aside>
      <div className="page-container home-flow">
        <section className="home-hero" aria-label="Laptop và PC Builder">
          <div className="home-hero-laptop">
            <img src={laptopHeroImg} alt="" fetchPriority="high" />
            <div className="home-hero-copy">
              <p className="home-kicker"><Laptop aria-hidden="true" /> Laptop cho công việc và gaming</p>
              <h1>Nâng cấp<br /> <em>góc máy.</em></h1>
              <p>Chọn cấu hình phù hợp với cách bạn làm việc, sáng tạo và chơi game.</p>
              <Link to="/products?category=laptop" className="home-cta">
                Khám phá laptop <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="home-hero-builder">
            <img src={pcHeroImg} alt="" />
            <div className="home-hero-copy">
              <p className="home-kicker"><Box aria-hidden="true" /> PC Builder 3D</p>
              <h2>Tự ráp PC</h2>
              <p>Chọn linh kiện, xem bản dựng 3D và kiểm tra tương thích.</p>
              <Link to="/builder" className="home-cta home-cta-secondary">
                Bắt đầu ráp PC <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <nav className="home-categories" aria-label="Danh mục mua sắm">
          {STORE_CATEGORIES.map(({ label, image, href }) => (
            <Link key={href} to={href}>
              <img src={image} alt="" width={57} height={57} decoding="async" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="home-promo-area">
          <FeaturedDevices liveProducts={allProducts} />

          <HomePromoBanner deal={weeklyDeals[0]} />

          <section className="home-collection home-collection-laptops" aria-labelledby="home-laptops">
            <SectionHeading id="home-laptops" title="Laptop nổi bật" to="/products?category=laptop" action="Xem tất cả laptop" />
            {loading ? <SkeletonGrid count={4} cols="home-product-grid" /> : laptops.length > 0 ? (
              <div className="home-product-grid">
                {laptops.map(product => <ProductCard key={product.id} p={product} />)}
              </div>
            ) : (
              <p className="home-panel home-empty">
                {loadFailed ? 'Hiện chưa tải được danh mục laptop. Vui lòng thử lại sau.' : 'Chưa có sản phẩm laptop để hiển thị.'}
              </p>
            )}
          </section>
        </div>

        <HardwareCategories products={allProducts} ready={!loading && !loadFailed} />

        <section className="home-assist" aria-labelledby="home-assist-title">
          <div>
            <h2 id="home-assist-title">Cần tư vấn chọn cấu hình?</h2>
            <p>Nhập ngân sách và nhu cầu để trợ lý AI gợi ý laptop hoặc linh kiện.</p>
          </div>
          <Link to="/chatbot" className="home-cta">Tư vấn cùng AI <ArrowRight aria-hidden="true" /></Link>
        </section>

        {components.length > 0 && (
          <section className="home-collection home-collection-hardware" aria-labelledby="home-featured-hardware">
            <SectionHeading id="home-featured-hardware" title="Phần cứng nổi bật" to="/products?category=linhkien" action="Xem tất cả linh kiện" />
            <div className="home-product-grid">
              {components.map(product => <ProductCard key={product.id} p={product} />)}
            </div>
          </section>
        )}

        {weeklyDeals.length > 0 && (
          <section aria-labelledby="home-deals">
            <SectionHeading id="home-deals" title="Sản phẩm đang giảm giá" />
            <div className="home-deal-grid">
              {weeklyDeals.map(deal => {
                const originalPrice = Number(deal.original_price || 0)
                const price = Number(deal.price || 0)
                const discount = originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : Number(deal.discount)

                return (
                  <article key={deal.id} className="home-panel home-deal">
                    <Link to={`/products/${deal.id}`} className="home-deal-image" aria-label={deal.name}>
                      <img src={deal.imageUrls?.[0] || deal.image_urls?.[0] || laptopHeroImg} alt="" loading="lazy" />
                      <span>−{discount}%</span>
                    </Link>
                    <div className="home-deal-copy">
                      <h3><Link to={`/products/${deal.id}`}>{deal.name}</Link></h3>
                      <p><strong>{formatPrice(deal.price)}</strong> {originalPrice > price && <del>{formatPrice(originalPrice)}</del>}</p>
                      <button type="button" className="home-cta" onClick={() => {
                        add(deal, 1)
                        addToast(`Đã thêm "${deal.name}" vào giỏ hàng`, 'success')
                      }}>
                        <ShoppingCart aria-hidden="true" /> Thêm vào giỏ
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <section aria-labelledby="home-news">
          <SectionHeading id="home-news" title="Tin công nghệ" to="/news" action="Tất cả bài viết" />
          <div className="home-news-grid">
            {GEARVN_NEWS.slice(0, 4).map(article => (
              <Link key={article.slug} to={`/news/${article.slug}`} className="home-panel home-news">
                <img src={article.image} alt="" loading="lazy" />
                <div>
                  <p>{article.categoryLabel} · {article.readTime || '5 phút đọc'}</p>
                  <h3>{article.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="home-reviews">
          <SectionHeading id="home-reviews" title="Khách hàng chia sẻ" />
          <div className="home-review-grid">
            {CUSTOMER_REVIEWS.map(review => (
              <figure className="home-panel home-review" key={review.name}>
                <div className="home-stars" aria-label={`${review.rating} trên 5 sao`}>
                  {Array.from({ length: review.rating }, (_, index) => <Star key={index} aria-hidden="true" />)}
                </div>
                <blockquote>{review.comment}</blockquote>
                <figcaption><strong>{review.name}</strong><small>{review.product}</small></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <nav className="home-brands home-panel" aria-label="Mua sắm theo thương hiệu">
          {PARTNER_BRANDS.map(brand => <Link key={brand} to={`/products?q=${encodeURIComponent(brand)}`}>{brand}</Link>)}
        </nav>

        <section aria-label="Dịch vụ mua hàng">
          <ul className="home-services">
            {SERVICE_PILLARS.map(({ icon: Icon, title, sub }) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <div><strong>{title}</strong><small>{sub}</small></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function HomePromoBanner({ deal }) {
  const image = deal?.imageUrls?.[0] || deal?.image_urls?.[0] || laptopCategoryImg

  return (
    <Link to={deal ? `/products/${deal.id}` : '/products'} className="home-promo-strip">
      <img src={image} alt="" loading="lazy" />
      <span className="home-promo-strip-copy">
        <strong>{deal ? 'Ưu đãi đang có' : 'Khám phá sản phẩm'}</strong>
        {deal && <span>{deal.name}</span>}
      </span>
      <span className="home-promo-strip-action">
        {deal ? 'Xem ưu đãi' : 'Xem sản phẩm'} <ArrowRight aria-hidden="true" />
      </span>
    </Link>
  )
}

function HardwareCategories({ products, ready }) {
  const sectionRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const counts = useMemo(() => {
    const totals = new Map()
    for (const product of products) {
      const type = (product.componentType || product.component_type || '').toLowerCase()
      const key = type === 'cpu_cooler' ? 'cooler' : type
      totals.set(key, (totals.get(key) || 0) + 1)
    }
    return totals
  }, [products])

  useEffect(() => {
    if (!ready) return
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setProgress(1)
        return
      }
      const start = performance.now()
      const tick = (now) => {
        const elapsed = Math.min((now - start) / 2200, 1)
        setProgress(1 - (1 - elapsed) ** 2)
        if (elapsed < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.15 })
    observer.observe(sectionRef.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [ready])

  return (
    <section ref={sectionRef} className="home-hardware" aria-label="Linh kiện PC">
      <div className="home-hardware-grid">
        {SHOP_CATEGORIES.map(({ type, title, image, tint }) => {
          const count = counts.get(type) ?? 0
          return (
            <Link key={type} to={`/products?category=linhkien&component=${type}`} className="home-hardware-tile" data-tint={tint}>
              <span className="home-hardware-photo"><img src={image} alt="" loading="lazy" decoding="async" /></span>
              <span className="home-hardware-caption">
                <strong>{title}</strong>
                {ready && (
                  <span className="home-hardware-count">
                    <span aria-hidden="true" className="home-hardware-count-value">{Math.floor(count * progress)}</span>
                    <span aria-hidden="true" className="home-hardware-count-unit">mẫu</span>
                    <span className="sr-only">{count} mẫu</span>
                  </span>
                )}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function SectionHeading({ id, title, to, action }) {
  return (
    <div className="home-section-heading">
      <h2 id={id}>{title}</h2>
      {to && <Link to={to}>{action} <ArrowRight aria-hidden="true" /></Link>}
    </div>
  )
}
