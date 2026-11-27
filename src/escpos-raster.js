// Converts the same rendered receipt canvas used by preview/browser print into ESC/POS raster bytes.
const RASTER_ROWS_PER_BLOCK = 256;

export function canvasToEscPosRaster(canvas) {
  const { width, height } = canvas;
  if (width % 8 !== 0) throw new Error('Receipt bitmap width must be divisible by 8 dots.');
  if (height > 65535) throw new Error('Receipt is too long for this Bluetooth raster print mode.');

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Could not read the receipt bitmap.');
  const rgba = context.getImageData(0, 0, width, height).data;
  const bytesPerRow = width / 8;
  const raster = new Uint8Array(bytesPerRow * height);

  // A fixed threshold preserves thin CSS separators as continuous solid rules.
  // Thermal printers are monochrome, so the light grey rule is printed as a fine black line.
  const blackThreshold = 230;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = (y * width + x) * 4;
      const alpha = rgba[pixel + 3] / 255;
      // Composite transparency against white paper before thresholding.
      const red = rgba[pixel] * alpha + 255 * (1 - alpha);
      const green = rgba[pixel + 1] * alpha + 255 * (1 - alpha);
      const blue = rgba[pixel + 2] * alpha + 255 * (1 - alpha);
      const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;
      if (luminance < blackThreshold) {
        const byteIndex = y * bytesPerRow + (x >> 3);
        raster[byteIndex] |= 0x80 >> (x & 7);
      }
    }
  }

  const output = [];
  const add = (...values) => output.push(...values);
  add(0x1b, 0x40); // ESC @ — initialize printer
  add(0x1b, 0x61, 0x01); // ESC a 1 — center the receipt image

  // GS v 0 raster bit image. Split into short vertical blocks to avoid
  // firmware limits on the height parameter of some 58mm printers.
  for (let y = 0; y < height; y += RASTER_ROWS_PER_BLOCK) {
    const blockHeight = Math.min(RASTER_ROWS_PER_BLOCK, height - y);
    const yLow = blockHeight & 0xff;
    const yHigh = (blockHeight >> 8) & 0xff;
    add(0x1d, 0x76, 0x30, 0x00, bytesPerRow & 0xff, (bytesPerRow >> 8) & 0xff, yLow, yHigh);
    const start = y * bytesPerRow;
    const end = start + blockHeight * bytesPerRow;
    for (let index = start; index < end; index += 1) output.push(raster[index]);
  }

  add(0x1b, 0x61, 0x00); // Return to left alignment
  add(0x0a, 0x0a, 0x0a); // Feed a little paper after the receipt
  return new Uint8Array(output);
}

