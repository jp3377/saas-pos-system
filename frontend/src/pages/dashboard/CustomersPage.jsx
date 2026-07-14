import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, UserSquare2, Phone, Mail, ShoppingBag, Star } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Label, Input, Textarea } from '../../components/ui/Input';
import { EmptyState, PageLoader, Badge } from '../../components/ui/Feedback';
import { customersAPI } from '../../services/api';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;
const EMPTY = { name: '', phone: '', email: '', note: '' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState(null); // { customer, orders, totalSpent, orderCount }
  const [profileLoading, setProfileLoading] = useState(false);

  const load = async (q) => {
    try {
      const res = await customersAPI.getAll(q ? { search: q } : {});
      setCustomers(res.data.data);
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const id = setTimeout(() => load(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      await customersAPI.create(form);
      toast.success('Customer added');
      setShowForm(false); setForm(EMPTY);
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save customer');
    } finally { setSaving(false); }
  };

  const openProfile = async (c) => {
    setProfileLoading(true);
    try {
      const res = await customersAPI.getOne(c._id);
      setProfile(res.data.data);
    } catch { toast.error('Failed to load customer'); }
    finally { setProfileLoading(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Customers</h1>
          <p className="text-sm text-ink/45 mt-1">{customers.length} customers</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Add Customer</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone, or email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent" />
      </div>

      {customers.length === 0 ? (
        <Card><EmptyState icon={UserSquare2} title="No customers yet" description="Add your first customer to start tracking purchase history." action={<Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Add Customer</Button>} /></Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map(c => (
            <button key={c._id} onClick={() => openProfile(c)} className="text-left">
              <Card className="p-5 h-full hover:border-accent/30 hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <span className="h-10 w-10 rounded-full bg-accent-dim flex items-center justify-center font-display font-semibold text-accent-strong">
                    {c.name[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-ink truncate">{c.name}</p>
                    {c.loyaltyPoints > 0 && <p className="text-xs text-signal flex items-center gap-1"><Star className="h-3 w-3" /> {c.loyaltyPoints} points</p>}
                  </div>
                </div>
                <div className="space-y-1.5">
                  {c.phone && <p className="text-xs text-ink/50 flex items-center gap-1.5"><Phone className="h-3 w-3" /> {c.phone}</p>}
                  {c.email && <p className="text-xs text-ink/50 flex items-center gap-1.5"><Mail className="h-3 w-3" /> {c.email}</p>}
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* Add customer modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add customer">
        <div className="space-y-4">
          <div><Label>Name *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name" autoFocus /></div>
          <div><Label>Phone</Label><Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Optional" /></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="Optional" /></div>
          <div><Label>Note</Label><Textarea rows={2} value={form.note} onChange={e => set('note', e.target.value)} placeholder="Optional" /></div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={save} loading={saving}>Add customer</Button>
          <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
        </div>
      </Modal>

      {/* Profile modal */}
      <Modal open={!!profile || profileLoading} onClose={() => setProfile(null)} title={profile?.customer?.name || 'Customer'} maxWidth="max-w-lg">
        {profile && (
          <div>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3 rounded-xl bg-paper-dim text-center">
                <p className="text-xs text-ink/40 mb-1">Total spent</p>
                <p className="font-display font-bold text-lg text-ink font-mono-num">{fc(profile.totalSpent)}</p>
              </div>
              <div className="p-3 rounded-xl bg-paper-dim text-center">
                <p className="text-xs text-ink/40 mb-1">Orders</p>
                <p className="font-display font-bold text-lg text-ink font-mono-num">{profile.orderCount}</p>
              </div>
            </div>
            <p className="text-xs font-semibold text-ink/40 mb-2">PURCHASE HISTORY</p>
            {profile.orders.length === 0 ? (
              <p className="text-sm text-ink/40 text-center py-6">No orders yet for this customer.</p>
            ) : (
              <div className="space-y-1 max-h-72 overflow-y-auto">
                {profile.orders.map(o => (
                  <div key={o._id} className="flex items-center justify-between py-2.5 border-b border-ink/5 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-ink font-mono-num">#{o.billNo}</p>
                      <p className="text-xs text-ink/40">{new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {o.status === 'cancelled' && <Badge tone="danger">Cancelled</Badge>}
                      <span className="text-sm font-semibold font-mono-num">{fc(o.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
