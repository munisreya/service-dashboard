const filter = document.querySelector('#serviceFilter');
const fmt = new Intl.NumberFormat('en-US');
let records = [];

function money(value) { return value == null ? '—' : `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function render() {
  const selected = filter.value;
  const visible = records.filter((row) => selected === 'All' || row.service === selected);
  const sum = (field) => visible.reduce((total, row) => total + (row[field] ?? 0), 0);
  document.querySelector('#totalUsage').textContent = fmt.format(sum('requests'));
  document.querySelector('#totalErrors').textContent = fmt.format(sum('errors'));
  const services = [...new Set(records.map((row) => row.service).filter(Boolean))];
  const trend = services.map((service) => {
    const byDate = new Map(records.filter((row) => row.service === service && row.date).map((row) => [row.date, row.requests]));
    const dates = [...byDate.keys()].sort();
    if (dates.length < 14) return null;
    const prior = dates.slice(-14, -7).reduce((n, date) => n + (byDate.get(date) ?? 0), 0) / 7;
    const recent = dates.slice(-7).reduce((n, date) => n + (byDate.get(date) ?? 0), 0) / 7;
    return { service, change: prior ? (recent - prior) / prior : 0 };
  }).filter(Boolean).sort((a, b) => a.change - b.change)[0];
  document.querySelector('#declining').textContent = trend ? trend.service : '—';
  document.querySelector('#decliningNote').textContent = trend ? `${trend.change < 0 ? '' : '+'}${(trend.change * 100).toFixed(1)}% requests · latest 7 vs prior 7 days` : 'not enough data to compare';
  document.querySelector('#rowCount').textContent = `${visible.length} RECORDS`;
  const columns = ['requests', 'errors', 'p95_ms', 'cost_usd'];
  document.querySelector('#rows').innerHTML = visible.map((row) => {
    const issue = row.issues.length > 0;
    const cells = [row.date ?? '—', row.service ?? '—', row.region ?? '—', row.requests == null ? '—' : fmt.format(row.requests), row.errors == null ? '—' : fmt.format(row.errors), row.p95_ms == null ? '—' : `${fmt.format(row.p95_ms)} ms`, money(row.cost_usd)];
    const escaped = cells.map((cell) => String(cell).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
    return `<tr>${escaped.map((cell, i) => `<td class="${i >= 3 && i <= 6 ? 'num' : ''}">${cell}</td>`).join('')}<td><span class="badge ${issue ? 'warn' : ''}" title="${issue ? row.issues.join(', ') : 'All fields valid'}">${issue ? `Check ${row.issues.join(', ')}` : 'Clean'}</span></td></tr>`;
  }).join('');
}

filter.addEventListener('change', render);
fetch('/api/usage').then((response) => { if (!response.ok) throw new Error('API unavailable'); return response.json(); }).then(({ services, data }) => {
  records = data;
  services.forEach((service) => filter.add(new Option(service, service)));
  document.querySelector('#status').textContent = `${data.length} rows loaded`;
  render();
}).catch(() => { document.querySelector('#status').textContent = 'Unable to load data'; document.querySelector('#rows').innerHTML = '<tr><td colspan="8">Usage data could not be loaded.</td></tr>'; });
