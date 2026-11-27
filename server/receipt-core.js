function cleanText(value, label, maxLength = 100) {
  const result = String(value ?? '').trim();
  if (!result) throw new Error(`${label} is required.`);
  if (result.length > maxLength) throw new Error(`${label} is too long (maximum ${maxLength} characters).`);
  return result;
}

function nonNegativeNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${label} must be a valid amount greater than or equal to zero.`);
  }
  return Math.round((number + Number.EPSILON) * 100) / 100;
}

export function normalizeReceipt(input) {
  try {
    if (!input || typeof input !== 'object') throw new Error('Receipt data is missing.');

    const businessName = cleanText(input.businessName, 'Restaurant name', 60);
    const subtitleLine1 = String(input.subtitleLine1 ?? '').trim().slice(0, 50);
    const subtitleLine2 = String(input.subtitleLine2 ?? '').trim().slice(0, 50);
    const address = String(input.address ?? '').trim().slice(0, 300);
    const phone = String(input.phone ?? '').trim().slice(0, 40);
    const receiptNo = cleanText(input.receiptNo, 'Receipt number', 80);
    const date = cleanText(input.date, 'Date', 20);
    const time = cleanText(input.time, 'Time', 20);
    const cashier = cleanText(input.cashier, 'Cashier', 50);
    const orderNo = cleanText(input.orderNo, 'Order number', 50);

    if (!Array.isArray(input.items) || input.items.length === 0) {
      throw new Error('Add at least one product.');
    }
    if (input.items.length > 30) throw new Error('A receipt can contain up to 30 product lines.');

    const items = input.items.map((item, index) => {
      const name = cleanText(item?.name, `Product ${index + 1}`, 100);
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
        throw new Error(`Quantity for ${name} must be a whole number greater than zero.`);
      }
      const unitPrice = nonNegativeNumber(item?.unitPrice, `Unit price for ${name}`);
      const lineTotal = Math.round((unitPrice * quantity + Number.EPSILON) * 100) / 100;
      return { name, quantity, unitPrice, lineTotal };
    });

    const calculatedTotal = Math.round((items.reduce((sum, item) => sum + item.lineTotal, 0) + Number.EPSILON) * 100) / 100;
    const manualTotal = Boolean(input.manualTotal);
    const total = manualTotal ? nonNegativeNumber(input.total, 'Total') : calculatedTotal;
    const cash = nonNegativeNumber(input.cash, 'Cash');
    const paidAmount = nonNegativeNumber(input.paidAmount, 'Paid amount');
    // Change is cash tendered minus the receipt total; never display a negative change.
    const change = Math.max(0, Math.round((cash - total + Number.EPSILON) * 100) / 100);
    const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      ok: true,
      receipt: {
        businessName,
        subtitleLine1,
        subtitleLine2,
        address,
        phone,
        receiptNo,
        date,
        time,
        cashier,
        orderNo,
        items,
        itemCount: items.length,
        totalQty,
        calculatedTotal,
        total,
        cash,
        paidAmount,
        change,
      },
    };
  } catch (error) {
    return { ok: false, error: error.message || 'Invalid receipt data.' };
  }
}
