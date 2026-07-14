import { useEffect, useState } from 'react';

const SAMPLE_LINES = [
  { item: 'Flat White', qty: 1, price: 4.50 },
  { item: 'Croissant', qty: 2, price: 3.20 },
  { item: 'Cold Brew', qty: 1, price: 5.00 },
  { item: 'Banana Bread', qty: 1, price: 3.75 },
  { item: 'Espresso x2', qty: 1, price: 3.60 },
  { item: 'Oat Milk Latte', qty: 1, price: 5.20 },
  { item: 'Bagel + Cream Cheese', qty: 1, price: 4.80 },
  { item: 'Matcha Latte', qty: 1, price: 5.50 },
];

export default function TillRoll() {
  const [lines, setLines] = useState(SAMPLE_LINES.slice(0, 4));
  const [total, setTotal] = useState(SAMPLE_LINES.slice(0, 4).reduce((s, l) => s + l.price * l.qty, 0));
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setLines(prev => {
        const next = SAMPLE_LINES[Math.floor(Math.random() * SAMPLE_LINES.length)];
        const updated = [...prev.slice(1), next];
        setTotal(updated.reduce((s, l) => s + l.price * l.qty, 0));
        return updated;
      });
      setPulse(true);
      setTimeout(() => setPulse(false), 400);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full max-w-sm mx-auto">
      <div className="absolute -inset-4 bg-gradient-to-br from-accent/15 to-signal/10 rounded-[2rem] blur-2xl" />
      <div className="relative bg-white rounded-2xl shadow-2xl shadow-ink/10 overflow-hidden border border-ink/8">
        <div className="bg-ink px-5 py-4 flex items-center justify-between">
          <span className="text-paper font-display font-semibold text-sm tracking-wide">LIVE SALE</span>
          <span className={`h-2 w-2 rounded-full bg-success transition-transform ${pulse ? 'scale-150' : 'scale-100'}`} />
        </div>
        <div className="px-5 py-5 font-mono-num text-sm">
          {lines.map((l, i) => (
            <div key={i} className="flex justify-between items-baseline py-1.5 border-b border-dashed border-ink/10 last:border-0 animate-[fadeIn_0.4s_ease-out]">
              <span className="text-ink/70">{l.qty}× {l.item}</span>
              <span className="text-ink font-medium">${(l.price * l.qty).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex justify-between items-baseline pt-4 mt-2 border-t-2 border-ink">
            <span className="font-display font-semibold text-ink">TOTAL</span>
            <span className={`font-display font-bold text-lg text-accent transition-transform ${pulse ? 'scale-105' : ''}`}>${total.toFixed(2)}</span>
          </div>
        </div>
        <div className="bg-paper-dim px-5 py-3 flex items-center justify-between text-xs text-ink/40">
          <span>Attributed to Maya · Cashier</span>
          <span>Stock synced ✓</span>
        </div>
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}
