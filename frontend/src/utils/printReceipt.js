export function printReceipt(order, business) {
  const w = business?.paperWidth === '80mm' ? 320 : 216;
  const fc = (n) => `$${Number(n).toFixed(2)}`;
  const fDate = (iso) => new Date(iso).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  const fTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const rows = order.items.map(item => `
    <tr>
      <td>${item.emoji || ''} ${item.name}</td>
      <td style="text-align:center">x${item.qty}</td>
      <td style="text-align:right">${fc(item.price * item.qty)}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>Receipt — ${business?.name || 'Tillo'}</title>
<style>
  @media print { @page { margin: 0; size: ${business?.paperWidth || '58mm'} auto; } body { margin: 3mm; } }
  body { font-family: 'Courier New', Courier, monospace; font-size: ${business?.paperWidth === '80mm' ? '12px' : '10px'}; width: ${w}px; margin: 0 auto; color: #000; background: #fff; }
  .c { text-align: center; }
  .b { font-weight: bold; }
  hr { border: none; border-top: 1px dashed #000; margin: 5px 0; }
  table { width: 100%; border-collapse: collapse; }
  td, th { padding: 2px 3px; vertical-align: top; }
  .tr td { font-weight: bold; font-size: 1.15em; padding-top: 6px; }
  h2 { font-size: ${business?.paperWidth === '80mm' ? '16px' : '13px'}; letter-spacing: 2px; margin: 2px 0; }
  p { margin: 1px 0; font-size: 0.9em; }
</style>
</head><body>
<div class="c">
  <h2>${business?.name || 'Tillo'}</h2>
  <p>${business?.address || ''}</p>
  <p>${business?.phone || ''}</p>
</div>
<hr/>
<p class="b">Bill #: ${order.billNo}</p>
<p>Date: ${fDate(order.createdAt || Date.now())} | Time: ${fTime(order.createdAt || Date.now())}</p>
<hr/>
<table>
  <thead><tr><th style="text-align:left">Item</th><th>Qty</th><th style="text-align:right">Amt</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<hr/>
<table>
  <tr><td>Subtotal</td><td style="text-align:right">${fc(order.subtotal)}</td></tr>
  ${order.gstEnabled ? `<tr><td>Tax (${order.gstRate}%)</td><td style="text-align:right">${fc(order.gst)}</td></tr>` : ''}
  <tr class="tr"><td>*** TOTAL ***</td><td style="text-align:right">${fc(order.total)}</td></tr>
</table>
<hr/>
<div class="c">
  <p class="b" style="margin-top:6px">Thank you!</p>
</div>
<script>window.onload=()=>{window.print();setTimeout(()=>window.close(),1000);}<\/script>
</body></html>`;

  const win = window.open('', '_blank', `width=${w + 50},height=650,toolbar=0`);
  if (win) { win.document.write(html); win.document.close(); }
  else alert('Please allow popups to print the receipt.');
}
