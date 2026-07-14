import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Users, KeyRound, UserX, Pencil } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Label, Input, Select } from '../../components/ui/Input';
import { EmptyState, PageLoader, Badge } from '../../components/ui/Feedback';
import { usersAPI, authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const EMPTY = { name: '', email: '', password: '', emoji: '👤', color: '#5b5fef', role: 'staff' };
const COLORS = ['#5b5fef', '#f5a623', '#1f9d55', '#e5484d', '#0891b2', '#7c3aed'];

export default function StaffPage() {
  const { user: me } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editRole, setEditRole] = useState('staff');

  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const load = async () => {
    try {
      const res = await usersAPI.getAll({ all: 'true' });
      setStaff(res.data.data);
    } catch { toast.error('Failed to load staff'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const createStaff = async () => {
    if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
      return toast.error('Name, email, and a password of at least 6 characters are required');
    }
    setSaving(true);
    try {
      await authAPI.createStaff(form);
      toast.success('Staff account created');
      setShowForm(false); setForm(EMPTY);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create staff account');
    } finally { setSaving(false); }
  };

  const saveRole = async () => {
    try {
      await usersAPI.update(editing._id, { role: editRole });
      toast.success('Role updated');
      setEditing(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update role'); }
  };

  const deactivate = async (u) => {
    if (!window.confirm(`Deactivate ${u.name}'s account? They'll lose access immediately. Their sales history stays intact.`)) return;
    try {
      await usersAPI.deactivate(u._id);
      toast.success('Account deactivated');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to deactivate'); }
  };

  const resetPassword = async () => {
    if (newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    try {
      await usersAPI.resetPassword(resetTarget._id, newPassword);
      toast.success(`Password reset for ${resetTarget.name}`);
      setResetTarget(null); setNewPassword('');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to reset password'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">Staff</h1>
          <p className="text-sm text-ink/45 mt-1">{staff.filter(s => s.active).length} active accounts</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Add Staff</Button>
      </div>

      {staff.length === 0 ? (
        <Card><EmptyState icon={Users} title="No staff accounts yet" description="Add your team so every sale gets attributed to the right person." action={<Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Add Staff</Button>} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/8 text-left text-xs font-semibold text-ink/40">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(u => (
                <tr key={u._id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-semibold" style={{ background: u.color }}>{u.emoji}</span>
                      <span className="font-medium text-ink">{u.name}{u._id === me?.id && <span className="text-ink/35 font-normal"> (you)</span>}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-ink/60">{u.email}</td>
                  <td className="px-5 py-3"><Badge tone={u.role === 'owner' ? 'accent' : 'default'}>{u.role === 'staff' ? 'Cashier' : u.role === 'manager' ? 'Manager' : 'Owner'}</Badge></td>
                  <td className="px-5 py-3"><Badge tone={u.active ? 'success' : 'danger'}>{u.active ? 'Active' : 'Deactivated'}</Badge></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {u.role !== 'owner' && (
                        <button onClick={() => { setEditing(u); setEditRole(u.role); }} title="Edit role" className="h-8 w-8 rounded-lg flex items-center justify-center text-ink/40 hover:bg-ink/5 hover:text-ink"><Pencil className="h-4 w-4" /></button>
                      )}
                      <button onClick={() => setResetTarget(u)} title="Reset password" className="h-8 w-8 rounded-lg flex items-center justify-center text-ink/40 hover:bg-ink/5 hover:text-ink"><KeyRound className="h-4 w-4" /></button>
                      {u._id !== me?.id && u.active && (
                        <button onClick={() => deactivate(u)} title="Deactivate" className="h-8 w-8 rounded-lg flex items-center justify-center text-danger/60 hover:bg-danger-dim hover:text-danger"><UserX className="h-4 w-4" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Create staff modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add staff account">
        <div className="space-y-4">
          <div><Label>Full name *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} autoFocus /></div>
          <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
          <div><Label>Temporary password *</Label><Input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="At least 6 characters" /></div>
          <div>
            <Label>Role</Label>
            <Select value={form.role} onChange={e => set('role', e.target.value)}>
              <option value="staff">Cashier</option>
              <option value="manager">Manager</option>
            </Select>
          </div>
          <div>
            <Label>Color tag</Label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => set('color', c)} className={`h-8 w-8 rounded-full border-2 ${form.color === c ? 'border-ink' : 'border-transparent'}`} style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
        <p className="text-xs text-ink/35 mt-4">This creates a "cashier" account. Every sale they ring up is automatically attributed to them — they can't select someone else.</p>
        <div className="flex gap-3 mt-5">
          <Button className="flex-1" onClick={createStaff} loading={saving}>Create account</Button>
          <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
        </div>
      </Modal>

      {/* Edit role modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Edit role — ${editing?.name || ''}`}>
        <Label>Role</Label>
        <Select value={editRole} onChange={e => setEditRole(e.target.value)}>
          <option value="staff">Cashier</option>
          <option value="manager">Manager</option>
          <option value="owner">Owner (full access)</option>
        </Select>
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={saveRole}>Save role</Button>
          <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
        </div>
      </Modal>

      {/* Reset password modal */}
      <Modal open={!!resetTarget} onClose={() => setResetTarget(null)} title={`Reset password — ${resetTarget?.name || ''}`}>
        <Label>New password</Label>
        <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 6 characters" autoFocus />
        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={resetPassword}>Reset password</Button>
          <Button variant="outline" onClick={() => setResetTarget(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
