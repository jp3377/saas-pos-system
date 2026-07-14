import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Download, Upload, History, PackagePlus, AlertTriangle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Label, Input, Select } from '../../components/ui/Input';
import { Badge, EmptyState, PageLoader } from '../../components/ui/Feedback';
import { productsAPI, businessAPI } from '../../services/api';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;
const EMPTY_FORM = { name: '', price: '', costPrice: '', category: '', emoji: '📦', sku: '', barcode: '', unit: 'pc', supplier: '', trackStock: false, stock: '', lowStockThreshold: 5, active: true };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [stockModal, setStockModal] = useState(null); // product
  const [stockDelta, setStockDelta] = useState('');
  const [stockNote, setStockNote] = useState('');

  const [historyModal, setHistoryModal] = useState(null); // product
  const [history, setHistory] = useState([]);

  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);

  const load = async () => {
    try {
      const [pRes, bRes] = await Promise.all([productsAPI.getAll({ all: 'true' }), businessAPI.get()]);
      setProducts(pRes.data.data);
      setCategories(bRes.data.data.productCategories || []);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY_FORM, category: categories[0] || 'General' }); setShowForm(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...p, price: String(p.price), costPrice: String(p.costPrice || 0), stock: String(p.stock) });
    setShowForm(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.price) return toast.error('Name and price are required');
    setSaving(true);
    try {
      const payload = {
        name: form.name, price: Number(form.price), costPrice: Number(form.costPrice) || 0,
        category: form.category, emoji: form.emoji, sku: form.sku, barcode: form.barcode,
        unit: form.unit, supplier: form.supplier, trackStock: !!form.trackStock,
        lowStockThreshold: Number(form.lowStockThreshold) || 5, active: form.active,
      };
      if (editing) {
        await productsAPI.update(editing._id, payload);
        toast.success('Product updated');
      } else {
        await productsAPI.create({ ...payload, stock: Number(form.stock) || 0 });
        toast.success('Product added');
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally { setSaving(false); }
  };

  const toggle = async (p) => {
    try {
      await productsAPI.toggle(p._id);
      setProducts(prev => prev.map(x => x._id === p._id ? { ...x, active: !x.active } : x));
    } catch { toast.error('Failed to toggle'); }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}" permanently? This can't be undone.`)) return;
    try {
      await productsAPI.delete(p._id);
      toast.success('Product deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const submitStockAdjust = async () => {
    if (!stockDelta) return toast.error('Enter a quantity');
    try {
      await productsAPI.adjustStock(stockModal._id, { delta: Number(stockDelta), note: stockNote });
      toast.success('Stock updated');
      setStockModal(null); setStockDelta(''); setStockNote('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to adjust stock');
    }
  };

  const openHistory = async (p) => {
    setHistoryModal(p);
    try {
      const res = await productsAPI.getStockHistory(p._id);
      setHistory(res.data.data);
    } catch { toast.error('Failed to load stock history'); }
  };

  const exportCsv = async () => {
    try {
      const res = await productsAPI.exportCsv();
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: 'products.csv' });
      a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Export failed'); }
  };

  const importCsv = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const res = await productsAPI.importCsv(text);
      const { created, updated, errors } = res.data.data;
      toast.success(`Imported: ${created} created, ${updated} updated`);
      if (errors.length) toast.error(`${errors.length} rows had errors`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const filtered = products.filter(p =>
    (categoryFilter === 'All' || p.category === categoryFilter) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Inventory</h1>
          <p className="text-sm text-ink/45 mt-1">{products.length} products · {products.filter(p => p.active).length} active</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={importCsv} />
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current.click()} loading={importing}>
            <Upload className="h-4 w-4" /> Import CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
          <Button size="sm" onClick={openAdd}><Plus className="h-4 w-4" /> Add Product</Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none">
          <option>All</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={Search} title="No products found" description="Add your first product or adjust your search." action={<Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Product</Button>} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink/8 text-left text-xs font-semibold text-ink/40">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id} className="border-b border-ink/5 last:border-0 hover:bg-paper-dim/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{p.emoji}</span>
                        <div>
                          <p className="font-medium text-ink">{p.name}</p>
                          {p.sku && <p className="text-xs text-ink/35 font-mono-num">SKU {p.sku}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink/60">{p.category}</td>
                    <td className="px-5 py-3 font-mono-num font-medium">{fc(p.price)}</td>
                    <td className="px-5 py-3">
                      {p.trackStock ? (
                        <button onClick={() => setStockModal(p)} className="flex items-center gap-1.5 group">
                          <span className={`font-mono-num font-medium ${p.stock <= p.lowStockThreshold ? 'text-signal' : 'text-ink'}`}>{p.stock} {p.unit}</span>
                          {p.stock <= p.lowStockThreshold && <AlertTriangle className="h-3.5 w-3.5 text-signal" />}
                          <PackagePlus className="h-3.5 w-3.5 text-ink/0 group-hover:text-accent transition-colors" />
                        </button>
                      ) : <span className="text-ink/30 text-xs">not tracked</span>}
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => toggle(p)}>
                        <Badge tone={p.active ? 'success' : 'default'}>{p.active ? 'Active' : 'Hidden'}</Badge>
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {p.trackStock && (
                          <button onClick={() => openHistory(p)} title="Stock history" className="h-8 w-8 rounded-lg flex items-center justify-center text-ink/40 hover:bg-ink/5 hover:text-ink">
                            <History className="h-4 w-4" />
                          </button>
                        )}
                        <button onClick={() => openEdit(p)} className="h-8 w-8 rounded-lg flex items-center justify-center text-ink/40 hover:bg-ink/5 hover:text-ink">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => del(p)} className="h-8 w-8 rounded-lg flex items-center justify-center text-danger/60 hover:bg-danger-dim hover:text-danger">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add/Edit modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit product' : 'Add product'} maxWidth="max-w-xl">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><Label>Product name *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. House Blend Coffee" /></div>
          <div><Label>Selling price *</Label><Input type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0.00" /></div>
          <div><Label>Cost price</Label><Input type="number" value={form.costPrice} onChange={e => set('costPrice', e.target.value)} placeholder="0.00" /></div>
          <div>
            <Label>Category</Label>
            <Select value={form.category} onChange={e => set('category', e.target.value)}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <div><Label>Emoji icon</Label><Input value={form.emoji} onChange={e => set('emoji', e.target.value)} maxLength={2} /></div>
          <div><Label>SKU</Label><Input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="Optional" /></div>
          <div><Label>Barcode</Label><Input value={form.barcode} onChange={e => set('barcode', e.target.value)} placeholder="Optional" /></div>
          <div><Label>Unit</Label><Input value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="pc, kg, l..." /></div>
          <div><Label>Supplier</Label><Input value={form.supplier} onChange={e => set('supplier', e.target.value)} placeholder="Optional" /></div>

          <div className="sm:col-span-2 flex items-center gap-2 pt-1">
            <input type="checkbox" id="trackStock" checked={form.trackStock} onChange={e => set('trackStock', e.target.checked)} className="h-4 w-4 rounded accent-accent" />
            <label htmlFor="trackStock" className="text-sm text-ink/70">Track stock quantity for this product</label>
          </div>

          {form.trackStock && (
            <>
              {!editing && <div><Label>Starting stock</Label><Input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="0" /></div>}
              <div><Label>Low stock threshold</Label><Input type="number" value={form.lowStockThreshold} onChange={e => set('lowStockThreshold', e.target.value)} /></div>
            </>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={save} loading={saving}>{editing ? 'Save changes' : 'Add product'}</Button>
          <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
        </div>
      </Modal>

      {/* Stock adjustment modal */}
      <Modal open={!!stockModal} onClose={() => setStockModal(null)} title={`Adjust stock — ${stockModal?.name || ''}`}>
        <p className="text-sm text-ink/50 mb-4">Current stock: <span className="font-semibold text-ink">{stockModal?.stock} {stockModal?.unit}</span></p>
        <Label>Quantity change (use a negative number to reduce)</Label>
        <Input type="number" value={stockDelta} onChange={e => setStockDelta(e.target.value)} placeholder="e.g. 20 or -5" autoFocus />
        <div className="mt-3">
          <Label>Note</Label>
          <Input value={stockNote} onChange={e => setStockNote(e.target.value)} placeholder="e.g. Restocked from supplier" />
        </div>
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={submitStockAdjust}>Update stock</Button>
          <Button variant="outline" onClick={() => setStockModal(null)}>Cancel</Button>
        </div>
      </Modal>

      {/* Stock history modal */}
      <Modal open={!!historyModal} onClose={() => setHistoryModal(null)} title={`Stock history — ${historyModal?.name || ''}`}>
        {history.length === 0 ? (
          <p className="text-sm text-ink/40 text-center py-8">No stock changes recorded yet.</p>
        ) : (
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {history.map(h => (
              <div key={h._id} className="flex items-center justify-between py-2.5 border-b border-ink/5 last:border-0">
                <div>
                  <p className="text-sm text-ink capitalize">{h.reason} {h.note && `— ${h.note}`}</p>
                  <p className="text-xs text-ink/35">{new Date(h.createdAt).toLocaleString()} {h.userId && `· ${h.userId.name}`}</p>
                </div>
                <div className="text-right">
                  <p className={`font-mono-num font-semibold ${h.change > 0 ? 'text-success' : 'text-danger'}`}>{h.change > 0 ? '+' : ''}{h.change}</p>
                  <p className="text-xs text-ink/35 font-mono-num">→ {h.resultingStock}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
