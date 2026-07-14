import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Wallet, Trash2, Pencil } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Label, Input, Select } from '../../components/ui/Input';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { expensesAPI, usersAPI, businessAPI } from '../../services/api';

const fc = (n) => `$${Number(n || 0).toFixed(2)}`;
const todayStr = () => new Date().toISOString().split('T')[0];
const EMPTY = { title: '', amount: '', category: '', note: '', date: todayStr(), userId: '' };

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [eRes, bRes, uRes] = await Promise.all([expensesAPI.getAll(), businessAPI.get(), usersAPI.getAll()]);
      setExpenses(eRes.data.data);
      setCategories(bRes.data.data.expenseCategories || []);
      setStaff(uRes.data.data);
    } catch { toast.error('Failed to load expenses'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY, category: categories[0] || '' }); setShowForm(true); };
  const openEdit = (e) => { setEditing(e); setForm({ ...e, amount: String(e.amount), userId: e.userId?._id || '' }); setShowForm(true); };

  const save = async () => {
    if (!form.title.trim() || !form.amount || !form.category) return toast.error('Title, amount and category are required');
    setSaving(true);
    try {
      const payload = { title: form.title, amount: Number(form.amount), category: form.category, note: form.note, date: form.date, userId: form.userId || null };
      if (editing) { await expensesAPI.update(editing._id, payload); toast.success('Expense updated'); }
      else { await expensesAPI.create(payload); toast.success('Expense added'); }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save expense');
    } finally { setSaving(false); }
  };

  const del = async (e) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await expensesAPI.delete(e._id); toast.success('Deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Expenses</h1>
          <p className="text-sm text-ink/45 mt-1">{expenses.length} recorded · <span className="font-semibold text-danger">{fc(total)}</span> total</p>
        </div>
        <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Expense</Button>
      </div>

      {expenses.length === 0 ? (
        <Card><EmptyState icon={Wallet} title="No expenses recorded" description="Track what leaves the business, not just what comes in." action={<Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Expense</Button>} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/8 text-left text-xs font-semibold text-ink/40">
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Paid by</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(e => (
                <tr key={e._id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{e.title}</p>
                    {e.note && <p className="text-xs text-ink/35">{e.note}</p>}
                  </td>
                  <td className="px-5 py-3 text-ink/60">{e.category}</td>
                  <td className="px-5 py-3 text-ink/60">{e.date}</td>
                  <td className="px-5 py-3 text-ink/60">{e.userId?.name || '—'}</td>
                  <td className="px-5 py-3 font-mono-num font-semibold text-danger">{fc(e.amount)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(e)} className="h-8 w-8 rounded-lg flex items-center justify-center text-ink/40 hover:bg-ink/5 hover:text-ink"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => del(e)} className="h-8 w-8 rounded-lg flex items-center justify-center text-danger/60 hover:bg-danger-dim hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit expense' : 'Add expense'}>
        <div className="space-y-4">
          <div><Label>Title *</Label><Input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Supplier invoice" autoFocus /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Amount *</Label><Input type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" /></div>
            <div><Label>Date *</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
          </div>
          <div>
            <Label>Category *</Label>
            <Select value={form.category} onChange={e => set('category', e.target.value)}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <div>
            <Label>Paid by</Label>
            <Select value={form.userId} onChange={e => set('userId', e.target.value)}>
              <option value="">Unassigned</option>
              {staff.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </Select>
          </div>
          <div><Label>Note</Label><Input value={form.note} onChange={e => set('note', e.target.value)} placeholder="Optional" /></div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={save} loading={saving}>{editing ? 'Save changes' : 'Add expense'}</Button>
          <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
