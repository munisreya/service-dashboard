const SERVICES = [
  'auth-api', 'payments-api', 'search', 'notifications',
  'reports', 'media-resize', 'web-gateway', 'ledger'
];
const serviceNames = new Map(SERVICES.map((name) => [name.toLowerCase(), name]));
const numericFields = ['requests', 'errors', 'p95_ms', 'cost_usd'];

function cleanUsage(input) {
  const rows = Array.isArray(input) ? input : [];
  return rows.map((source) => {
    const row = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
    const cleaned = {
      date: typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date : null,
      service: typeof row.service === 'string' ? (serviceNames.get(row.service.trim().toLowerCase()) || row.service.trim() || null) : null,
      region: typeof row.region === 'string' && row.region.trim() ? row.region.trim() : null
    };
    const issues = [];
    if (cleaned.date === null) issues.push('date');
    if (cleaned.service === null) issues.push('service');
    if (cleaned.region === null) issues.push('region');
    for (const field of numericFields) {
      const value = row[field];
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        cleaned[field] = value;
      } else {
        cleaned[field] = null;
        issues.push(field);
      }
    }
    cleaned.issues = issues;
    return cleaned;
  });
}

module.exports = { cleanUsage, SERVICES };
