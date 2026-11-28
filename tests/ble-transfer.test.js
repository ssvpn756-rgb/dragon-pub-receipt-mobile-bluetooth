import test from 'node:test';
import assert from 'node:assert/strict';
import { ESC_POS_BLE_CHUNK_SIZE, ESC_POS_BLE_WRITE_WITHOUT_RESPONSE_DELAY_MS, splitBlePayload } from '../src/ble-transfer.js';

test('standard ESC/POS BLE defaults use faster conservative packet pacing', () => {
  assert.equal(ESC_POS_BLE_CHUNK_SIZE, 20);
  assert.equal(ESC_POS_BLE_WRITE_WITHOUT_RESPONSE_DELAY_MS, 8);
});

test('splitBlePayload keeps packet sizes within the selected MTU-safe limit', () => {
  const payload = Uint8Array.from({ length: 51 }, (_, index) => index);
  const chunks = splitBlePayload(payload);
  assert.deepEqual(chunks.map((chunk) => chunk.length), [20, 20, 11]);
  assert.deepEqual(chunks.flatMap((chunk) => Array.from(chunk)), Array.from(payload));
});

test('splitBlePayload validates input and chunk size', () => {
  assert.throws(() => splitBlePayload([1, 2, 3]), TypeError);
  assert.throws(() => splitBlePayload(new Uint8Array(1), 0), RangeError);
});
