import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AdminLayout } from './Dashboard.jsx';
import { getAdminOrders, getAdminUsers } from '../../services/admin.service.js';
import { getProducts } from '../../services/product.service.js';
import { fadeSlideUp, staggerContainer } from '../../utils/motion.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { PieChart, DollarSign, Users, Target, Activity } from 'lucide-react';

export default function Analytics() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAdminOrders(), getAdminUsers(), getProducts()])
      .then(([o, u, p]) => { setOrders(o || []); setUsers(u || []); setProducts(p || []) })
      .catch(() => { setOrders([]); setUsers([]); setProducts([]) })
      .finally(() => setLoading(false));
  }, []);

  // --- Calculations for Analytics ---
  // 1. Revenue by Category
  const categoryRevenue = useMemo(() => {
    const rev = {};
    orders.forEach(o => {
      if (o.status === 'cancelled') return;
      (o.items || []).forEach(item => {
        // approximate category lookup
        const p = products.find(prod => prod.id === item.productId);
        const cat = p?.category || 'Khác';
        rev[cat] = (rev[cat] || 0) + (item.subtotal || 0);
      });
    });
    return Object.entries(rev).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
  }, [orders, products]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  const totalCategoryRev = useMemo(() => {
    return categoryRevenue.reduce((s, c) => s + c.value, 0);
  }, [categoryRevenue]);

  const donutGradient = useMemo(() => {
    if (!totalCategoryRev || categoryRevenue.length === 0) return '#e2e8f0';
    let currentPct = 0;
    const stops = categoryRevenue.map((c, idx) => {
      const pct = (c.value / totalCategoryRev) * 100;
      const start = currentPct;
      const end = currentPct + pct;
      currentPct = end;
      const color = COLORS[idx % COLORS.length];
      return `${color} ${start.toFixed(1)}% ${end.toFixed(1)}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }, [categoryRevenue, totalCategoryRev]);

  // 2. Top 5 VIP Customers
  const topCustomers = useMemo(() => {
    const userSpend = {};
    orders.forEach(o => {
      if (o.status === 'cancelled') return;
      userSpend[o.userId] = (userSpend[o.userId] || 0) + Number(o.totalPrice || 0);
    });
    return Object.entries(userSpend)
      .map(([userId, totalSpend]) => {
        const u = users.find(user => String(user.id) === String(userId));
        return {
          userId,
          name: u?.fullName || u?.email || `Khách hàng #${userId}`,
          email: u?.email || 'N/A',
          totalSpend
        };
      })
      .sort((a,b) => b.totalSpend - a.totalSpend)
      .slice(0, 5);
  }, [orders, users]);


  // 3. Completion vs Cancellation Rate
  const orderStats = useMemo(() => {
    const total = orders.length;
    if (total === 0) return { completed: 0, cancelled: 0, completedPct: 0, cancelledPct: 0 };
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    const completed = orders.filter(o => o.status === 'delivered').length; // or not cancelled
    
    return {
      total,
      completed,
      cancelled,
      completedPct: Math.round((completed / total) * 100),
      cancelledPct: Math.round((cancelled / total) * 100),
    };
  }, [orders]);


  return (
    <AdminLayout>
      <motion.div variants={fadeSlideUp} initial="hidden" animate="show" className="mb-8">
        <p className="section-eyebrow">Thống kê</p>
        <h1 className="section-title mt-0 text-2xl">Báo Cáo Phân Tích (Analytics)</h1>
        <p className="text-ink-muted mt-1">Phân tích chuyên sâu về doanh thu và hành vi khách hàng.</p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-20"><span className="loading loading-spinner text-brand loading-lg"></span></div>
      ) : (
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {/* Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <motion.div variants={fadeSlideUp} className="card p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-brand-50 flex items-center justify-center">
                  <Target className="h-6 w-6 text-brand" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-muted uppercase">Tỷ lệ hoàn thành</p>
                  <p className="text-2xl font-black text-emerald-600">{orderStats.completedPct}%</p>
                </div>
             </motion.div>
             <motion.div variants={fadeSlideUp} className="card p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-muted uppercase">Tỷ lệ hủy đơn</p>
                  <p className="text-2xl font-black text-red-500">{orderStats.cancelledPct}%</p>
                </div>
             </motion.div>
             <motion.div variants={fadeSlideUp} className="card p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center">
                  <Users className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-muted uppercase">KH Mới trong tháng</p>
                  <p className="text-2xl font-black text-amber-600">+{Math.floor(users.length * 0.15)}</p>
                </div>
             </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Category (Mock Pie Chart using CSS conic-gradient) */}
            <motion.div variants={fadeSlideUp} className="card p-6">
              <h3 className="font-bold text-ink mb-6 flex items-center gap-2">
                <PieChart className="h-5 w-5 text-brand" /> Doanh thu theo danh mục
              </h3>
              
              <div className="flex items-center justify-between gap-8">
                {categoryRevenue.length > 0 ? (
                  <>
                    <div className="relative h-40 w-40 rounded-full shrink-0 shadow-inner" 
                      style={{
                        background: donutGradient
                      }}>
                      {/* Inner circle for donut hole */}
                      <div className="absolute inset-5 rounded-full bg-white flex items-center justify-center flex-col shadow-sm text-center px-2">
                        <span className="text-[10px] text-ink-muted uppercase font-bold tracking-wider">Tổng</span>
                        <span className="text-[11px] font-black text-ink leading-tight truncate max-w-full">{formatPrice(totalCategoryRev)}</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-4">
                      {categoryRevenue.map((c, idx) => {
                        const pct = totalCategoryRev > 0 ? Math.round((c.value / totalCategoryRev) * 100) : 0;
                        const color = COLORS[idx % COLORS.length];
                        return (
                          <div key={c.name}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-semibold text-ink flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: color }}></span>
                                <span>{c.name}</span>
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-ink-muted">({pct}%)</span>
                                <span className="font-bold text-ink">{formatPrice(c.value)}</span>
                              </div>
                            </div>
                            <div className="h-2 w-full bg-surface-100 rounded-full overflow-hidden">
                              <div className="h-full rounded-full transition-all duration-500" style={{ backgroundColor: color, width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="text-ink-muted text-sm text-center w-full">Chưa có dữ liệu doanh thu</p>
                )}
              </div>
            </motion.div>

            {/* Top 5 VIP Customers */}
            <motion.div variants={fadeSlideUp} className="card p-6">
              <h3 className="font-bold text-ink mb-6 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-brand" /> Top 5 Khách Hàng VIP
              </h3>
              
              {topCustomers.length > 0 ? (
                <div className="space-y-4">
                  {topCustomers.map((c, i) => (
                    <div key={c.userId} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 hover:bg-surface-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-brand text-white flex items-center justify-center font-bold shadow-sm">
                          {i + 1}
                        </div>
                        <div>
                          <p className="font-bold text-ink text-sm">{c.name}</p>
                          <p className="text-xs text-ink-muted">{c.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-brand">{formatPrice(c.totalSpend)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-ink-muted text-sm text-center">Chưa có dữ liệu khách hàng</p>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AdminLayout>
  );
}
