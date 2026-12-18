const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanUsage } = require('../clean');

test('cleans missing, null, invalid, negative, and mixed-case values without throwing', () => {
  const [row, empty] = cleanUsage([
    { date: '2026-10-01', service: 'Payments-API', region: ' ap-south-1 ', requests: 12, errors: null, p95_ms: 'bad', cost_usd: -2 },
    null
  ]);
  assert.equal(row.service, 'payments-api');
  assert.equal(row.region, 'ap-south-1');
  assert.equal(row.requests, 12);
  assert.equal(row.errors, null);
  assert.equal(row.p95_ms, null);
  assert.equal(row.cost_usd, null);
  assert.deepEqual(row.issues, ['errors', 'p95_ms', 'cost_usd']);
  assert.equal(empty.date, null);
  assert.deepEqual(empty.issues, ['date', 'service', 'region', 'requests', 'errors', 'p95_ms', 'cost_usd']);
  assert.deepEqual(cleanUsage(null), []);
});
