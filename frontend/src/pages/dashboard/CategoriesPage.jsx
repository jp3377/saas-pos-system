import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, X, Tags } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { businessAPI, productsAPI } from '../../services/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [bRes, pRes] = await Promise.all([businessAPI.get(), productsAPI.getAll({ all: 'true' })]);
        setCategories(bRes.data.data.productCategories || []);
        const counts = {};
        pRes.data.data.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
        setProductCounts(counts);
      } catch { toast.error('Failed to load categories'); }
      finally { setLoading(false); }
    })();
  }, []);

  const persist = async (next) => {
    setSaving(true);
    try {
      await businessAPI.update({ productCategories: next });
      setCategories(next);
    } catch { toast.error('Failed to save categories'); }
    finally { setSaving(false); }
  };

  const add = () => {
    const name = newCategory.trim();
    if (!name) return;
    if (categories.includes(name)) return toast.error('That category already exists');
    persist([...categories, name]);
    setNewCategory('');
  };

  const remove = (name) => {
    if (productCounts[name]) {
      return toast.error(`Can't remove "${name}" — ${productCounts[name]} product(s) still use it. Reassign them first.`);
    }
    persist(categories.filter(c => c !== name));
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Categories</h1>
        <p className="text-sm text-ink/45 mt-1">Organize your product catalog your way — nothing here is preset.</p>
      </div>

      <Card className="p-5">
        <div className="flex gap-2 mb-5">
          <Input value={newCategory} onChange={e => setNewCategory(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="e.g. Beverages" />
          <Button onClick={add} loading={saving}><Plus className="h-4 w-4" /> Add</Button>
        </div>

        {categories.length === 0 ? (
          <EmptyState icon={Tags} title="No categories yet" description="Add your first category to start organizing products." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <span key={c} className="inline-flex items-center gap-2 pl-3.5 pr-2 py-2 rounded-full bg-paper-dim text-sm font-medium text-ink">
                {c}
                <span className="text-xs text-ink/35">{productCounts[c] || 0}</span>
                <button onClick={() => remove(c)} className="h-5 w-5 rounded-full flex items-center justify-center text-ink/30 hover:bg-danger-dim hover:text-danger transition-colors">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
