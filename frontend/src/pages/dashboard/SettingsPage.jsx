import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Building2, Receipt, User as UserIcon, Palette } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Label, Input, Select } from '../../components/ui/Input';
import { PageLoader } from '../../components/ui/Feedback';
import { businessAPI, usersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

function Section({ icon: Icon, title, desc, children }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="h-9 w-9 rounded-xl bg-accent-dim flex items-center justify-center"><Icon className="h-4 w-4 text-accent-strong" /></div>
        <h3 className="font-display font-semibold text-ink">{title}</h3>
      </div>
      <p className="text-xs text-ink/40 mb-5 ml-12">{desc}</p>
      {children}
    </Card>
  );
}

export default function SettingsPage() {
  const { user, isOwner, refreshBusiness } = useAuth();
  const { dark, toggle } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [biz, setBiz] = useState(null);
  const [profile, setProfile] = useState({ emoji: '', color: '', upiId: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [pw, setPw] = useState({ password: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await businessAPI.get();
        setBiz(res.data.data);
      } catch { toast.error('Failed to load settings'); }
      finally { setLoading(false); }
    })();
    if (user) setProfile({ emoji: user.emoji || '👤', color: user.color || '#5b5fef', upiId: user.upiId || '' });
  }, [user]);

  const setBizField = (k, v) => setBiz(p => ({ ...p, [k]: v }));

  const saveBusiness = async () => {
    setSaving(true);
    try {
      await businessAPI.update({
        name: biz.name, address: biz.address, phone: biz.phone, tagline: biz.tagline,
        currency: biz.currency, gstEnabled: biz.gstEnabled, gstRate: Number(biz.gstRate), paperWidth: biz.paperWidth,
      });
      toast.success('Business settings saved');
      refreshBusiness();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await usersAPI.update(user.id, profile);
      toast.success('Profile updated');
      refreshBusiness();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSavingProfile(false); }
  };

  const changePassword = async () => {
    if (pw.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (pw.password !== pw.confirm) return toast.error('Passwords do not match');
    setSavingPw(true);
    try {
      await usersAPI.resetPassword(user.id, pw.password);
      toast.success('Password changed');
      setPw({ password: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setSavingPw(false); }
  };

  if (loading || !biz) return <PageLoader />;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Settings</h1>
        <p className="text-sm text-ink/45 mt-1">Configure your business, receipts, and your own profile.</p>
      </div>

      {isOwner && (
        <Section icon={Building2} title="Business profile" desc="Shown on receipts and visible to your team.">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><Label>Business name</Label><Input value={biz.name} onChange={e => setBizField('name', e.target.value)} /></div>
            <div><Label>Phone</Label><Input value={biz.phone} onChange={e => setBizField('phone', e.target.value)} /></div>
            <div className="sm:col-span-2"><Label>Address</Label><Input value={biz.address} onChange={e => setBizField('address', e.target.value)} /></div>
            <div className="sm:col-span-2"><Label>Tagline</Label><Input value={biz.tagline} onChange={e => setBizField('tagline', e.target.value)} placeholder="Shown on receipts, optional" /></div>
            <div><Label>Currency symbol</Label><Input value={biz.currency} onChange={e => setBizField('currency', e.target.value)} maxLength={3} /></div>
          </div>
          <Button className="mt-5" onClick={saveBusiness} loading={saving}>Save business profile</Button>
        </Section>
      )}

      {isOwner && (
        <Section icon={Receipt} title="Tax & receipt" desc="Configure how tax and printed receipts behave.">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" id="gst" checked={biz.gstEnabled} onChange={e => setBizField('gstEnabled', e.target.checked)} className="h-4 w-4 rounded accent-accent" />
              <label htmlFor="gst" className="text-sm text-ink/70">Enable tax on orders</label>
            </div>
            {biz.gstEnabled && <div><Label>Tax rate (%)</Label><Input type="number" value={biz.gstRate} onChange={e => setBizField('gstRate', e.target.value)} /></div>}
            <div>
              <Label>Receipt paper width</Label>
              <Select value={biz.paperWidth} onChange={e => setBizField('paperWidth', e.target.value)}>
                <option value="58mm">58mm</option>
                <option value="80mm">80mm</option>
              </Select>
            </div>
          </div>
          <Button className="mt-5" onClick={saveBusiness} loading={saving}>Save tax & receipt settings</Button>
        </Section>
      )}

      <Section icon={UserIcon} title="Your profile" desc="How your name appears when attributed to a sale.">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div><Label>Display emoji</Label><Input value={profile.emoji} onChange={e => setProfile(p => ({ ...p, emoji: e.target.value }))} maxLength={2} /></div>
          <div><Label>UPI ID <span className="font-normal text-ink/35 normal-case">(for your own QR at checkout)</span></Label><Input value={profile.upiId} onChange={e => setProfile(p => ({ ...p, upiId: e.target.value }))} placeholder="you@bank" /></div>
        </div>
        <Button onClick={saveProfile} loading={savingProfile}>Save profile</Button>

        <div className="h-px bg-ink/8 my-6" />

        <p className="text-xs font-semibold text-ink/50 mb-3">CHANGE PASSWORD</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><Label>New password</Label><Input type="password" value={pw.password} onChange={e => setPw(p => ({ ...p, password: e.target.value }))} /></div>
          <div><Label>Confirm password</Label><Input type="password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} /></div>
        </div>
        <Button variant="outline" className="mt-4" onClick={changePassword} loading={savingPw}>Change password</Button>
      </Section>

      <Section icon={Palette} title="Appearance" desc="Switch between light and dark mode.">
        <Button variant="outline" onClick={toggle}>{dark ? 'Switch to light mode' : 'Switch to dark mode'}</Button>
      </Section>
    </div>
  );
}
