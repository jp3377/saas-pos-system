import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DollarSign, ShoppingBag, UserSquare2, AlertTriangle, ArrowUpRight, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import { Badge } from '../../components/ui/Feedback';
import { PageLoader } from '../../components/ui/Feedback';
import { ordersAPI, productsAPI, customersAPI, reportsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;
const fDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function StatCard({ icon: Icon, label, value, sub, tone = 'accent' }) {
  const tones = {
    accent: 'bg-accent-dim text-accent-strong',
    success: 'bg-success-dim text-success',
    signal: 'bg-signal-dim text-signal',
    danger: 'bg-danger-dim text-danger',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-xs font-medium text-ink/45 mb-1">{label}</p>
      <p className="font-display font-bold text-2xl text-ink font-mono-num">{value}</p>
      {sub && <p className="text-xs text-ink/40 mt-1">{sub}</p>}
    </Card>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(null);
  const [summary, setSummary] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [staffPerf, setStaffPerf] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [t, s, ls, c, orders, staff] = await Promise.all([
          ordersAPI.getToday(),
          ordersAPI.getSummary(14),
          productsAPI.getLowStock(),
          customersAPI.getAll(),
          ordersAPI.getAll({ limit: 6 }),
          reportsAPI.staff(),
        ]);
        setToday(t.data.data);
        setSummary(s.data.data.slice().reverse());
        setLowStock(ls.data.data);
        setCustomerCount(c.data.data.length);
        setRecentOrders(orders.data.data);
        setStaffPerf(staff.data.data);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <PageLoader />;

  const monthlyRevenue = summary.reduce((s, d) => s + d.totalRevenue, 0);
  const monthlyOrders = summary.reduce((s, d) => s + d.totalOrders, 0);
  const chartData = summary.map(d => ({ date: fDate(d._id), revenue: d.totalRevenue }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="text-sm text-ink/45 mt-1">Here's what's happening across your business today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Today's Sales" value={fc(today?.revenue)} sub={`${today?.orders || 0} orders`} tone="accent" />
        <StatCard icon={ArrowUpRight} label="Revenue (14 days)" value={fc(monthlyRevenue)} sub={`${monthlyOrders} orders`} tone="success" />
        <StatCard icon={UserSquare2} label="Customers" value={customerCount} sub="in your directory" tone="accent" />
        <StatCard icon={AlertTriangle} label="Low Stock Products" value={lowStock.length} sub={lowStock.length ? 'needs restocking' : 'all good'} tone={lowStock.length ? 'danger' : 'success'} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <Card className="lg:col-span-2 p-6">
          <h3 className="font-display font-semibold text-ink mb-1">Revenue, last 14 days</h3>
          <p className="text-xs text-ink/40 mb-4">Daily revenue across all completed orders</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5b5fef" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#5b5fef" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#12131a10" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#12131a80' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#12131a80' }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v) => fc(v)} contentStyle={{ borderRadius: 12, border: '1px solid #12131a15', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#5b5fef" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Staff performance */}
        <Card className="p-6">
          <h3 className="font-display font-semibold text-ink mb-1">Staff Performance</h3>
          <p className="text-xs text-ink/40 mb-4">Revenue attributed per team member</p>
          <div className="space-y-3">
            {staffPerf.length === 0 && <p className="text-sm text-ink/40 py-6 text-center">No sales attributed yet</p>}
            {staffPerf.slice(0, 6).map(s => (
              <div key={s.userId} className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-full bg-accent-dim flex items-center justify-center text-sm shrink-0">{s.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{s.name}</p>
                  <p className="text-xs text-ink/40">{s.orderCount} orders</p>
                </div>
                <span className="text-sm font-semibold text-ink font-mono-num">{fc(s.totalRevenue)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink">Recent Orders</h3>
            <Link to="/dashboard/reports" className="text-xs font-semibold text-accent">View all</Link>
          </div>
          <div className="space-y-1">
            {recentOrders.length === 0 && <p className="text-sm text-ink/40 py-6 text-center">No orders yet — head to the POS to make your first sale</p>}
            {recentOrders.map(o => (
              <div key={o._id} className="flex items-center justify-between py-2.5 border-b border-ink/5 last:border-0">
                <div>
                  <p className="text-sm font-medium text-ink font-mono-num">#{o.billNo}</p>
                  <p className="text-xs text-ink/40">{o.createdBy?.name || 'Unknown'} · {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Badge tone={o.paymentMethod === 'online' ? 'accent' : 'success'}>{o.paymentMethod === 'online' ? 'Online' : 'Cash'}</Badge>
                  <span className="text-sm font-semibold text-ink font-mono-num w-16 text-right">{fc(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Inventory summary */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink">Inventory Summary</h3>
            <Link to="/dashboard/products" className="text-xs font-semibold text-accent">Manage</Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="flex flex-col items-center text-center py-8">
              <Package className="h-8 w-8 text-success mb-2" />
              <p className="text-sm text-ink/50">All tracked stock is above threshold</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 6).map(p => (
                <div key={p._id} className="flex items-center gap-3">
                  <span className="text-lg">{p.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                    <p className="text-xs text-ink/40">threshold {p.lowStockThreshold}</p>
                  </div>
                  <Badge tone={p.stock === 0 ? 'danger' : 'signal'}>{p.stock} left</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
