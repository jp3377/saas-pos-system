import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/ui/Button';
import { Label, Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ businessName: '', ownerName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register(form);
      toast.success('Business created — welcome to Tillo');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Set up your business"
      subtitle="You're registering as the business owner. You'll be able to create staff logins from inside the dashboard."
      footer={<>Already have an account? <Link to="/login" className="text-accent font-semibold">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label>Business name</Label>
          <Input required value={form.businessName} onChange={e => set('businessName', e.target.value)} placeholder="Corner Grocer" autoFocus />
        </div>
        <div>
          <Label>Your name</Label>
          <Input required value={form.ownerName} onChange={e => set('ownerName', e.target.value)} placeholder="Priya Nair" />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@yourbusiness.com" />
        </div>
        <div>
          <Label>Phone <span className="font-normal text-ink/35 normal-case">(optional)</span></Label>
          <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 555 010 0199" />
        </div>
        <div>
          <Label>Password</Label>
          <Input type="password" required value={form.password} onChange={e => set('password', e.target.value)} placeholder="At least 6 characters" />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" loading={loading} className="w-full mt-2">Create business account</Button>
        <p className="text-xs text-ink/35 text-center pt-1">Staff accounts can't self-register — you'll add your team from Settings after signup.</p>
      </form>
    </AuthLayout>
  );
}
