import test from 'node:test';
import assert from 'node:assert/strict';
import { canvasToEscPosRaster } from '../src/escpos-raster.js';

function createCanvas(width, height, color = [255, 255, 255, 255]) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    pixels.set(color, index * 4);
  }
  return {
    width,
    height,
    getContext() {
      return { getImageData: () => ({ data: pixels }) };
    },
  };
}

test('builds an ESC/POS raster image command for a 384-dot receipt', () => {
  const canvas = createCanvas(384, 1);
  // Make the first eight dots black. They must become 0xFF in the first raster byte.
  const pixels = canvas.getContext().getImageData().data;
  for (let x = 0; x < 8; x += 1) {
    pixels.set([0, 0, 0, 255], x * 4);
  }
  const bytes = canvasToEscPosRaster(canvas);
  assert.deepEqual(Array.from(bytes.slice(0, 13)), [
    0x1b, 0x40,             // initialize
    0x1b, 0x61, 0x01,       // center
    0x1d, 0x76, 0x30, 0x00, // GS v 0 raster image
    48, 0, 1, 0,            // 48 bytes per row, one row
  ]);
  assert.equal(bytes[13], 0xff);
  assert.deepEqual(Array.from(bytes.slice(-3)), [0x0a, 0x0a, 0x0a]);
});

test('splits tall receipts into multiple supported raster blocks', () => {
  const bytes = canvasToEscPosRaster(createCanvas(384, 257));
  let commandCount = 0;
  for (let index = 0; index < bytes.length - 2; index += 1) {
    if (bytes[index] === 0x1d && bytes[index + 1] === 0x76 && bytes[index + 2] === 0x30) {
      commandCount += 1;
    }
  }
  assert.equal(commandCount, 2);
});


test('prints a light grey separator as one continuous solid black row', () => {
  const canvas = createCanvas(384, 1, [208, 208, 208, 255]);
  const bytes = canvasToEscPosRaster(canvas);
  // The first raster data byte starts after the 13-byte ESC/POS header.
  assert.equal(bytes[13], 0xff);
  assert.equal(bytes[60], 0xff);
});
