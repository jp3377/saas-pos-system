import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Download, TrendingUp, Package, ShoppingBag, Users, Wallet, PiggyBank } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Feedback';
import { reportsAPI } from '../../services/api';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;
const TABS = [
  { key: 'sales', label: 'Sales', icon: TrendingUp },
  { key: 'inventory', label: 'Inventory', icon: Package },
  { key: 'products', label: 'Products', icon: ShoppingBag },
  { key: 'staff', label: 'Staff', icon: Users },
  { key: 'expenses', label: 'Expenses', icon: Wallet },
  { key: 'profit', label: 'Profit', icon: PiggyBank },
];

function StatBlock({ label, value, tone = 'ink' }) {
  const tones = { ink: 'text-ink', success: 'text-success', danger: 'text-danger', accent: 'text-accent-strong' };
  return (
    <div className="p-4 rounded-xl bg-paper-dim">
      <p className="text-xs text-ink/40 mb-1">{label}</p>
      <p className={`font-display font-bold text-xl font-mono-num ${tones[tone]}`}>{value}</p>
    </div>
  );
}

export default function ReportsPage() {
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = { from: from || undefined, to: to || undefined };
      let res;
      if (tab === 'sales') res = await reportsAPI.sales(params);
      else if (tab === 'inventory') res = await reportsAPI.inventory();
      else if (tab === 'products') res = await reportsAPI.products(params);
      else if (tab === 'staff') res = await reportsAPI.staff(params);
      else if (tab === 'expenses') res = await reportsAPI.expenses(params);
      else if (tab === 'profit') res = await reportsAPI.profit(params);
      setData(res.data.data);
    } catch { toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [tab]);

  const exportCsv = async () => {
    if (!['sales', 'inventory', 'expenses'].includes(tab)) {
      return toast.error('CSV export is available for Sales, Inventory, and Expenses. Other reports are computed views without a raw-row export yet.');
    }
    try {
      const res = await reportsAPI.exportCsv(tab, { from: from || undefined, to: to || undefined });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${tab}-report.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Export failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Reports</h1>
          <p className="text-sm text-ink/45 mt-1">Numbers you can trust, filtered by date.</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t.key ? 'bg-ink text-paper' : 'bg-white text-ink/55 hover:bg-ink/5'}`}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab !== 'inventory' && (
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-ink/40 mb-1">From</label>
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="px-3 py-2 rounded-xl border border-ink/12 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs text-ink/40 mb-1">To</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} className="px-3 py-2 rounded-xl border border-ink/12 text-sm outline-none" />
          </div>
          <Button size="sm" variant="outline" onClick={load}>Apply</Button>
        </div>
      )}

      {loading ? <PageLoader /> : (
        <Card className="p-6">
          {tab === 'sales' && data && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-4 gap-3">
                <StatBlock label="Total orders" value={data.totalOrders} />
                <StatBlock label="Total revenue" value={fc(data.totalRevenue)} tone="success" />
                <StatBlock label="Cash revenue" value={fc(data.cashRevenue)} />
                <StatBlock label="Online revenue" value={fc(data.onlineRevenue)} tone="accent" />
              </div>
              <OrdersTable orders={data.orders} />
            </div>
          )}

          {tab === 'inventory' && data && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-4 gap-3">
                <StatBlock label="Total products" value={data.totalProducts} />
                <StatBlock label="Stock value (cost)" value={fc(data.stockValueAtCost)} />
                <StatBlock label="Stock value (retail)" value={fc(data.stockValueAtPrice)} tone="success" />
                <StatBlock label="Low / out of stock" value={`${data.lowStockCount} / ${data.outOfStockCount}`} tone="danger" />
              </div>
              <InventoryTable products={data.products} />
            </div>
          )}

          {tab === 'products' && data && <ProductsTable rows={data} />}
          {tab === 'staff' && data && <StaffTable rows={data} />}

          {tab === 'expenses' && data && (
            <div className="space-y-5">
              <StatBlock label="Total expenses" value={fc(data.total)} tone="danger" />
              <div className="grid sm:grid-cols-3 gap-3">
                {Object.entries(data.byCategory).map(([cat, amt]) => (
                  <StatBlock key={cat} label={cat} value={fc(amt)} />
                ))}
              </div>
            </div>
          )}

          {tab === 'profit' && data && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <StatBlock label="Revenue" value={fc(data.revenue)} />
              <StatBlock label="Cost of goods sold" value={fc(data.cogs)} tone="danger" />
              <StatBlock label="Gross profit" value={fc(data.grossProfit)} tone="success" />
              <StatBlock label="Expenses" value={fc(data.totalExpenses)} tone="danger" />
              <StatBlock label="Net profit" value={fc(data.netProfit)} tone={data.netProfit >= 0 ? 'success' : 'danger'} />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function OrdersTable({ orders }) {
  if (!orders.length) return <p className="text-sm text-ink/40 text-center py-8">No orders in this range.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs font-semibold text-ink/40 border-b border-ink/8"><th className="py-2">Bill</th><th className="py-2">Date</th><th className="py-2">Method</th><th className="py-2 text-right">Total</th></tr></thead>
        <tbody>
          {orders.slice(0, 50).map(o => (
            <tr key={o.billNo} className="border-b border-ink/5 last:border-0">
              <td className="py-2 font-mono-num">{o.billNo}</td>
              <td className="py-2 text-ink/60">{o.date}</td>
              <td className="py-2 text-ink/60 capitalize">{o.paymentMethod}</td>
              <td className="py-2 text-right font-mono-num font-medium">{fc(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InventoryTable({ products }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs font-semibold text-ink/40 border-b border-ink/8"><th className="py-2">Product</th><th className="py-2">Category</th><th className="py-2 text-right">Stock</th><th className="py-2 text-right">Price</th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.name + p.sku} className="border-b border-ink/5 last:border-0">
              <td className="py-2">{p.name}</td>
              <td className="py-2 text-ink/60">{p.category}</td>
              <td className="py-2 text-right font-mono-num">{p.trackStock ? p.stock : '—'}</td>
              <td className="py-2 text-right font-mono-num">{fc(p.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductsTable({ rows }) {
  if (!rows.length) return <p className="text-sm text-ink/40 text-center py-8">No sales in this range.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs font-semibold text-ink/40 border-b border-ink/8"><th className="py-2">Product</th><th className="py-2 text-right">Qty sold</th><th className="py-2 text-right">Revenue</th></tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.name} className="border-b border-ink/5 last:border-0">
              <td className="py-2">{r.name}</td>
              <td className="py-2 text-right font-mono-num">{r.qtySold}</td>
              <td className="py-2 text-right font-mono-num font-medium">{fc(r.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StaffTable({ rows }) {
  if (!rows.length) return <p className="text-sm text-ink/40 text-center py-8">No sales attributed in this range.</p>;
  return (
    <div className="space-y-3">
      {rows.map(r => (
        <div key={r.userId} className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-full bg-accent-dim flex items-center justify-center">{r.emoji}</span>
          <div className="flex-1">
            <p className="text-sm font-medium text-ink">{r.name}</p>
            <p className="text-xs text-ink/40">{r.orderCount} orders</p>
          </div>
          <span className="font-mono-num font-semibold">{fc(r.totalRevenue)}</span>
        </div>
      ))}
    </div>
  );
}
