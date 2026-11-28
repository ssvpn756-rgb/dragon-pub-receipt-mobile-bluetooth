// Conservative BLE GATT transfer defaults for standard ESC/POS printers.
// LX-D02 / FunnyPrint devices use a different protocol and do not use this helper.
export const ESC_POS_BLE_CHUNK_SIZE = 20;
export const ESC_POS_BLE_WRITE_WITHOUT_RESPONSE_DELAY_MS = 8;

export function splitBlePayload(payload, chunkSize = ESC_POS_BLE_CHUNK_SIZE) {
  if (!(payload instanceof Uint8Array)) {
    throw new TypeError('BLE payload must be a Uint8Array.');
  }
  if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 512) {
    throw new RangeError('BLE chunk size must be an integer between 1 and 512.');
  }
  const chunks = [];
  for (let offset = 0; offset < payload.length; offset += chunkSize) {
    chunks.push(payload.slice(offset, offset + chunkSize));
  }
  return chunks;
}
