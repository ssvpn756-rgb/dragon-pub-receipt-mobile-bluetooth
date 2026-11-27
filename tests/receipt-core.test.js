import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeReceipt } from '../server/receipt-core.js';

const sample = {
  businessName: 'Dragon Pub',
  subtitleLine1: 'Chinese',
  subtitleLine2: 'Restaurant',
  address: 'G01 No 44\nKilimandala Mawaththa\nNarahenpita\nColombo 05',
  phone: '0701127832',
  receiptNo: '26-200-003129',
  date: '2026-11-23',
  time: '12:43:03',
  cashier: 'Cashier 01',
  orderNo: 'T.04',
  cash: '5000.00',
  paidAmount: '2196.00',
  manualTotal: false,
  items: [{ name: 'Chicken rice samba(1p)', unitPrice: '1098.00', quantity: '3' }],
};

test('calculates change as cash tendered minus total', () => {
  const result = normalizeReceipt(sample);
  assert.equal(result.ok, true);
  assert.equal(result.receipt.total, 3294);
  assert.equal(result.receipt.change, 1706);
  assert.equal(result.receipt.paidAmount, 2196);
});

test('does not show a negative change when cash is less than total', () => {
  const result = normalizeReceipt({ ...sample, cash: '2000.00' });
  assert.equal(result.ok, true);
  assert.equal(result.receipt.change, 0);
});
