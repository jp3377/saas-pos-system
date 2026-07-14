import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Search, Plus, Minus, Trash2, Barcode, Printer, CheckCircle2, X } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/Feedback';
import { productsAPI, ordersAPI, businessAPI, customersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { printReceipt } from '../../utils/printReceipt';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function POSPage() {
  const { user, business } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [barcode, setBarcode] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payMethod, setPayMethod] = useState('cash');
  const [placing, setPlacing] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const barcodeRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, bRes, cRes] = await Promise.all([productsAPI.getAll(), businessAPI.get(), customersAPI.getAll()]);
        setProducts(pRes.data.data);
        setCategories(['All', ...(bRes.data.data.productCategories || [])]);
        setCustomers(cRes.data.data);
      } catch {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = products.filter(p =>
    (activeCategory === 'All' || p.category === activeCategory) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (p) => {
    if (p.trackStock && p.stock <= 0) return toast.error(`${p.name} is out of stock`);
    setCart(prev => {
      const existing = prev.find(i => i._id === p._id);
      const currentQty = existing?.qty || 0;
      if (p.trackStock && currentQty + 1 > p.stock) {
        toast.error(`Only ${p.stock} left in stock`);
        return prev;
      }
      if (existing) return prev.map(i => i._id === p._id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...p, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i._id !== id) return i;
      const nextQty = i.qty + delta;
      if (i.trackStock && nextQty > i.stock) {
        toast.error(`Only ${i.stock} left in stock`);
        return i;
      }
      return { ...i, qty: Math.max(0, nextQty) };
    }).filter(i => i.qty > 0));
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const match = products.find(p => p.barcode && p.barcode === barcode.trim());
    if (match) { addToCart(match); setBarcode(''); }
    else if (barcode.trim()) toast.error('No product found for that barcode');
  };

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal;
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const checkout = async () => {
    if (!cart.length || placing) return;
    setPlacing(true);
    try {
      const res = await ordersAPI.place({
        items: cart.map(i => ({ productId: i._id, name: i.name, emoji: i.emoji, price: i.price, qty: i.qty })),
        gstEnabled: business?.gstEnabled, gstRate: business?.gstRate,
        paymentMethod: payMethod,
        customerId: selectedCustomer || null,
      });
      setLastOrder(res.data.data);
      setCart([]);
      setSelectedCustomer('');
      // refresh product stock levels locally
      const pRes = await productsAPI.getAll();
      setProducts(pRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-6rem)]">
      {/* Product area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent" />
          </div>
          <form onSubmit={handleBarcodeSubmit} className="relative sm:w-56">
            <Barcode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
            <input ref={barcodeRef} value={barcode} onChange={e => setBarcode(e.target.value)} placeholder="Scan barcode..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent" />
          </form>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-3 mb-1">
          {categories.map(c => (
            <button key={c} onClick={() => setActiveCategory(c)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${activeCategory === c ? 'bg-accent text-white' : 'bg-white dark:bg-ink-soft text-ink/60 hover:bg-ink/5'}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {!loading && filtered.length === 0 && (
            <EmptyState icon={Search} title="No products found" description="Try a different search or category, or add products in Inventory." />
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(p => {
              const inCart = cart.find(i => i._id === p._id);
              const outOfStock = p.trackStock && p.stock <= 0;
              return (
                <button key={p._id} onClick={() => addToCart(p)} disabled={outOfStock}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    outOfStock ? 'opacity-40 cursor-not-allowed border-ink/8 bg-white dark:bg-ink-soft' :
                    inCart ? 'border-accent bg-accent-dim shadow-sm' : 'border-ink/8 bg-white dark:bg-ink-soft hover:border-accent/40 hover:shadow-md'
                  }`}>
                  {inCart && <span className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center">{inCart.qty}</span>}
                  <div className="text-2xl mb-2">{p.emoji}</div>
                  <p className="text-sm font-semibold text-ink leading-snug mb-1">{p.name}</p>
                  <p className="text-sm font-bold text-accent-strong font-mono-num">{fc(p.price)}</p>
                  {p.trackStock && <p className="text-[11px] text-ink/35 mt-1">{outOfStock ? 'Out of stock' : `${p.stock} in stock`}</p>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cart */}
      <Card className="lg:w-96 flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-ink/8">
          <h3 className="font-display font-semibold text-ink">Current Order</h3>
          <p className="text-xs text-ink/40 mt-0.5">{cartCount} item{cartCount !== 1 ? 's' : ''} · placed by {user?.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-ink/35 py-10">
              <Barcode className="h-8 w-8 mb-2" />
              <p className="text-sm">Tap a product to add it</p>
            </div>
          ) : cart.map(item => (
            <div key={item._id} className="flex items-center gap-3 py-3 border-b border-ink/5 last:border-0">
              <span className="text-xl">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                <p className="text-xs text-ink/40 font-mono-num">{fc(item.price)} each</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => updateQty(item._id, -1)} className="h-7 w-7 rounded-lg border border-ink/12 flex items-center justify-center text-ink/60 hover:bg-ink/5"><Minus className="h-3 w-3" /></button>
                <span className="text-sm font-semibold w-5 text-center">{item.qty}</span>
                <button onClick={() => updateQty(item._id, 1)} className="h-7 w-7 rounded-lg bg-accent text-white flex items-center justify-center hover:bg-accent-strong"><Plus className="h-3 w-3" /></button>
              </div>
              <span className="text-sm font-semibold w-14 text-right font-mono-num">{fc(item.price * item.qty)}</span>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-ink/8 p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-ink/50 mb-2">CUSTOMER (OPTIONAL)</p>
              <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none focus:ring-2 focus:ring-accent/10">
                <option value="">Walk-in customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name}{c.phone ? ` · ${c.phone}` : ''}</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink/50 mb-2">PAYMENT METHOD</p>
              <div className="grid grid-cols-3 gap-2">
                {[{ key: 'cash', label: 'Cash' }, { key: 'online', label: 'UPI' }, { key: 'online', label: 'Card' }].map(({ key, label }) => (
                  <button key={label} onClick={() => setPayMethod(key)}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                      payMethod === key ? 'border-accent bg-accent-dim text-accent-strong' : 'border-ink/12 text-ink/60 hover:bg-ink/5'
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-ink/35 mt-1.5">UPI and Card both route through your online payment method — the backend doesn't yet distinguish card processors.</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-dashed border-ink/15">
              <span className="font-display font-semibold text-ink">Total</span>
              <span className="font-display font-bold text-2xl text-accent-strong font-mono-num">{fc(total)}</span>
            </div>
            <Button className="w-full" size="lg" onClick={checkout} loading={placing}>
              Complete Sale
            </Button>
          </div>
        )}
      </Card>

      {/* Order success modal */}
      <Modal open={!!lastOrder} onClose={() => setLastOrder(null)} title="Sale complete">
        {lastOrder && (
          <div className="text-center py-2">
            <CheckCircle2 className="h-14 w-14 text-success mx-auto mb-3" />
            <p className="font-display font-bold text-2xl text-ink font-mono-num">{fc(lastOrder.total)}</p>
            <p className="text-sm text-ink/50 mt-1">Bill #{lastOrder.billNo}</p>
            <div className="flex gap-3 mt-6">
              <Button variant="outline" className="flex-1" onClick={() => printReceipt(lastOrder, business)}>
                <Printer className="h-4 w-4" /> Print receipt
              </Button>
              <Button className="flex-1" onClick={() => setLastOrder(null)}>New sale</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
