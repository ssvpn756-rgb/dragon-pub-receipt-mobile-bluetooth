import { useMemo, useState } from 'react';

const initialItems = [
  { id: 1, name: 'Chicken rice samba(1p)', unitPrice: '1098.00', quantity: '2' },
];

const initialForm = {
  businessName: 'Dragon Pub',
  subtitleLine1: 'Chinese',
  subtitleLine2: 'Restaurant',
  address: 'G01 No 44\nKirimandala Mawaththa\nNarahenpita\nColombo 05',
  phone: '0701127832',
  receiptNo: '26-200-003129',
  date: '2026-11-23',
  time: '12:43:03',
  cashier: 'Cashier 01',
  orderNo: 'T.04',
  cash: '2196.00',
  paidAmount: '2196.00',
  total: '2196.00',
};

function money(value) {
  const amount = Number(value || 0);
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function receiptDate(value) {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  return year && month && day ? `${month}/${day}/${year}` : value;
}

function receiptTime(value) {
  if (!value) return '';
  const [rawHour = '0', minute = '00', second = '00'] = value.split(':');
  const hour = Number(rawHour);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute}:${second} ${suffix}`;
}

// Uses the BLE GATT printer service and characteristic from the supplied working FAB HTML.
const PRINTER_SERVICE_UUID = '000018f0-0000-1000-8000-00805f9b34fb';
const PRINTER_CHARACTERISTIC_UUID = '00002af1-0000-1000-8000-00805f9b34fb';

function wrapPrinterText(value, width = 32) {
  const words = String(value ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (word.length > width) {
      if (current) { lines.push(current); current = ''; }
      for (let i = 0; i < word.length; i += width) lines.push(word.slice(i, i + width));
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > width) { lines.push(current); current = word; }
    else current = candidate;
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function buildEscPosReceipt(receipt) {
  const encoder = new TextEncoder();
  const output = [];
  const ESC = 0x1b;
  const GS = 0x1d;
  const LF = 0x0a;
  const add = (...bytes) => output.push(...bytes);
  const write = (value) => output.push(...encoder.encode(String(value)));
  const line = (value = '') => { write(value); add(LF); };
  const centeredLine = (value = '') => {
    add(ESC, 0x61, 0x01);
    line(value);
    add(ESC, 0x61, 0x00);
  };
  const twoColumns = (left, right, width = 32) => {
    const l = String(left);
    const r = String(right);
    return `${l}${' '.repeat(Math.max(1, width - l.length - r.length))}${r}`;
  };
  // A sparse dotted divider looks lighter than a solid ESC/POS rule on thermal paper.
  const faintRule = () => line('-  -  -  -  -  -  -  -  -  -');

  add(ESC, 0x40); // initialize
  add(ESC, 0x61, 0x01); // center
  add(ESC, 0x45, 0x01); // bold heading
  add(GS, 0x21, 0x10); // double height, normal width
  centeredLine(receipt.businessName);
  if (receipt.subtitleLine1) centeredLine(receipt.subtitleLine1);
  if (receipt.subtitleLine2) centeredLine(receipt.subtitleLine2);
  add(GS, 0x21, 0x00);
  add(ESC, 0x45, 0x00);
  for (const addressLine of String(receipt.address || '').split('\n').filter(Boolean)) centeredLine(addressLine);
  if (receipt.phone) centeredLine(receipt.phone);
  add(LF);

  add(ESC, 0x61, 0x00); // left align
  line(`Receipt No.: ${receipt.receiptNo}`);
  line(`${receiptDate(receipt.date)} ${receiptTime(receipt.time)}`);
  line(`User: ${receipt.cashier}`);
  line(`Order No.: ${receipt.orderNo}`);
  faintRule();

  for (const item of receipt.items) {
    for (const nameLine of wrapPrinterText(item.name, 32)) line(nameLine);
    line(twoColumns(`${item.quantity} x ${money(item.unitPrice)}`, money(item.lineTotal)));
    faintRule();
  }

  line(`Items count: ${receipt.itemCount}`);
  faintRule();
  add(ESC, 0x45, 0x01);
  add(GS, 0x21, 0x10); // double height, normal width
  line(twoColumns('TOTAL:', money(receipt.total)));
  add(GS, 0x21, 0x00);
  add(ESC, 0x45, 0x00);
  faintRule();
  line(twoColumns('Cash:', money(receipt.cash)));
  line(twoColumns('Paid amount:', money(receipt.paidAmount)));
  add(LF, LF, LF);
  return new Uint8Array(output);
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function ReceiptPreview({ receipt }) {
  if (!receipt) {
    return (
      <div className="empty-preview">
        <div className="empty-icon">▤</div>
        <strong>Receipt preview</strong>
        <span>Enter the receipt details, then tap Generate Preview.</span>
      </div>
    );
  }

  return (
    <div className="receipt-paper">
      <header className="receipt-header">
        <div className="receipt-brand-lines">
          {receipt.businessName && <div className="receipt-brand-line">{receipt.businessName}</div>}
          {receipt.subtitleLine1 && <div className="receipt-brand-line">{receipt.subtitleLine1}</div>}
          {receipt.subtitleLine2 && <div className="receipt-brand-line">{receipt.subtitleLine2}</div>}
        </div>
        {receipt.address && (
          <div className="receipt-address">
            {receipt.address.split('\n').filter(Boolean).map((line, index) => (
              <div key={`${line}-${index}`}>{line}</div>
            ))}
          </div>
        )}
        {receipt.phone && <div className="receipt-phone">{receipt.phone}</div>}
      </header>

      <section className="receipt-meta">
        <div>Receipt No.: {receipt.receiptNo}</div>
        <div>{receiptDate(receipt.date)} {receiptTime(receipt.time)}</div>
        <div>User: {receipt.cashier}</div>
        <div>Order No.: {receipt.orderNo}</div>
      </section>
      <div className="receipt-rule" aria-hidden="true" />

      <section className="receipt-lines" aria-label="Purchased items">
        {receipt.items.map((item, index) => (
          <div className="receipt-item" key={`${item.name}-${index}`}>
            <div className="receipt-item-name">{item.name}</div>
            <div className="receipt-item-detail">
              <span>{item.quantity} x {money(item.unitPrice)}</span>
              <span>{money(item.lineTotal)}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="receipt-items-count">Items count: {receipt.itemCount}</div>
      <div className="receipt-rule" aria-hidden="true" />
      <div className="receipt-total">
        <strong>TOTAL:</strong>
        <strong>{money(receipt.total)}</strong>
      </div>
      <div className="receipt-rule" aria-hidden="true" />
      <section className="receipt-payments">
        <div><span>Cash:</span><span>{money(receipt.cash)}</span></div>
        <div><span>Paid amount:</span><span>{money(receipt.paidAmount)}</span></div>
      </section>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [items, setItems] = useState(initialItems);
  const [manualTotal, setManualTotal] = useState(false);
  const [generatedReceipt, setGeneratedReceipt] = useState(null);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [mobileView, setMobileView] = useState('details');
  const [isBluetoothPrinting, setIsBluetoothPrinting] = useState(false);
  const [bluetoothMessage, setBluetoothMessage] = useState('');

  const calculatedTotal = useMemo(() => items.reduce((sum, item) => {
    const price = Number(item.unitPrice);
    const quantity = Number(item.quantity);
    if (!Number.isFinite(price) || !Number.isFinite(quantity)) return sum;
    return sum + price * quantity;
  }, 0), [items]);

  const displayedTotal = manualTotal ? form.total : calculatedTotal.toFixed(2);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setGeneratedReceipt(null);
    setMobileView('details');
  }

  function updateItem(id, field, value) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
    setGeneratedReceipt(null);
    setMobileView('details');
  }

  function addItem() {
    setItems((current) => [...current, {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name: '',
      unitPrice: '0.00',
      quantity: '1',
    }]);
    setGeneratedReceipt(null);
    setMobileView('details');
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
    setGeneratedReceipt(null);
    setMobileView('details');
  }

  async function generateReceipt(event) {
    event.preventDefault();
    setError('');
    setIsGenerating(true);

    const payload = {
      ...form,
      manualTotal,
      total: displayedTotal,
      items: items.map(({ name, unitPrice, quantity }) => ({ name, unitPrice, quantity })),
    };

    try {
      const response = await fetch('/api/receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not validate receipt details.');
      setGeneratedReceipt(result.receipt);
      setMobileView('preview');
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the Node.js API.');
    } finally {
      setIsGenerating(false);
    }
  }

  function printReceipt() {
    if (!generatedReceipt) return;
    window.print();
  }

  async function printViaBluetooth() {
    if (!generatedReceipt) return;
    if (!('bluetooth' in navigator)) {
      setBluetoothMessage('This browser does not support Web Bluetooth. Use Chrome on Android over HTTPS.');
      return;
    }

    let device;
    setIsBluetoothPrinting(true);
    setBluetoothMessage('Select the thermal printer from the Bluetooth device list.');
    try {
      // requestDevice() runs directly from the user's button click to satisfy browser permission rules.
      device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [PRINTER_SERVICE_UUID] }],
        optionalServices: [PRINTER_SERVICE_UUID],
      });
      setBluetoothMessage(`Connecting to ${device.name || 'Bluetooth printer'}…`);
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(PRINTER_SERVICE_UUID);
      const characteristic = await service.getCharacteristic(PRINTER_CHARACTERISTIC_UUID);
      const bytes = buildEscPosReceipt(generatedReceipt);
      const chunkSize = 15; // Same conservative BLE packet size used by the FAB HTML.

      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        const chunk = bytes.slice(offset, offset + chunkSize);
        if (characteristic.properties.writeWithoutResponse && characteristic.writeValueWithoutResponse) {
          await characteristic.writeValueWithoutResponse(chunk);
        } else if (characteristic.properties.write && characteristic.writeValueWithResponse) {
          await characteristic.writeValueWithResponse(chunk);
        } else if (characteristic.writeValue) {
          await characteristic.writeValue(chunk);
        } else {
          throw new Error('The selected printer characteristic does not support writing data.');
        }
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      setBluetoothMessage(`Receipt data sent to ${device.name || 'Bluetooth printer'}.`);
    } catch (printError) {
      const message = printError?.message || 'Bluetooth printing failed.';
      setBluetoothMessage(`Bluetooth print failed: ${message}`);
    } finally {
      if (device?.gatt?.connected) device.gatt.disconnect();
      setIsBluetoothPrinting(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setItems(initialItems);
    setManualTotal(false);
    setGeneratedReceipt(null);
    setError('');
    setMobileView('details');
  }

  return (
    <main className="app-shell">
      <div className="topbar no-print">
        <div className="brand-lockup">
          <div className="brand-icon">DP</div>
          <div>
            <div className="brand-name">Dragon Pub</div>
            <div className="brand-caption">RECEIPT DESK · 58MM THERMAL</div>
          </div>
        </div>
        <div className="status-pill"><span /> SYSTEM READY</div>
      </div>

      <section className="page-heading no-print">
        <div>
          <div className="eyebrow">POINT OF SALE / RECEIPT TOOLS</div>
          <h1>Receipt Builder</h1>
          <p>Enter the receipt details, review the 58mm layout, then print.</p>
        </div>
        <div className="heading-note">58mm<br /><span>THERMAL PAPER</span></div>
      </section>

      <nav className="mobile-view-switch no-print" aria-label="Receipt workflow">
        <button
          type="button"
          className={mobileView === 'details' ? 'active' : ''}
          onClick={() => setMobileView('details')}
          aria-pressed={mobileView === 'details'}
        >
          <span className="mobile-tab-step">01</span> Details
        </button>
        <button
          type="button"
          className={mobileView === 'preview' ? 'active' : ''}
          onClick={() => generatedReceipt && setMobileView('preview')}
          disabled={!generatedReceipt}
          aria-pressed={mobileView === 'preview'}
        >
          <span className="mobile-tab-step">02</span> Preview
        </button>
      </nav>

      <div className={`workspace ${mobileView === 'details' ? 'mobile-view-details' : 'mobile-view-preview'}`}>
        <form id="receipt-form" className="form-panel no-print" onSubmit={generateReceipt}>
          <div className="panel-heading">
            <div>
              <span className="step-label">STEP 01</span>
              <h2>Receipt information</h2>
            </div>
            <span className="editable-tag">EDITABLE</span>
          </div>

          <section className="form-section">
            <h3>Restaurant details</h3>
            <div className="form-grid">
              <Field label="Heading line 1">
                <input value={form.businessName} onChange={(e) => updateForm('businessName', e.target.value)} required maxLength={60} />
              </Field>
              <Field label="Heading line 2">
                <input value={form.subtitleLine1} onChange={(e) => updateForm('subtitleLine1', e.target.value)} maxLength={50} />
              </Field>
              <Field label="Heading line 3">
                <input value={form.subtitleLine2} onChange={(e) => updateForm('subtitleLine2', e.target.value)} maxLength={50} />
              </Field>
              <Field label="Address (one line per row)" className="full-width">
                <textarea rows={4} value={form.address} onChange={(e) => updateForm('address', e.target.value)} maxLength={300} />
              </Field>
              <Field label="Telephone" className="full-width">
                <input type="tel" inputMode="tel" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)} maxLength={40} />
              </Field>
            </div>
          </section>

          <section className="form-section">
            <h3>Receipt details</h3>
            <div className="form-grid">
              <Field label="Receipt number">
                <input value={form.receiptNo} onChange={(e) => updateForm('receiptNo', e.target.value)} required maxLength={80} />
              </Field>
              <Field label="Order number">
                <input value={form.orderNo} onChange={(e) => updateForm('orderNo', e.target.value)} required maxLength={50} />
              </Field>
              <Field label="Date">
                <input type="date" value={form.date} onChange={(e) => updateForm('date', e.target.value)} required />
              </Field>
              <Field label="Time">
                <input type="time" step="1" value={form.time} onChange={(e) => updateForm('time', e.target.value)} required />
              </Field>
              <Field label="Cashier / User" className="full-width">
                <input value={form.cashier} onChange={(e) => updateForm('cashier', e.target.value)} required maxLength={50} />
              </Field>
            </div>
          </section>

          <section className="form-section">
            <div className="section-title-row">
              <h3>Products / Items</h3>
              <span className="item-count-chip">{items.length} line{items.length === 1 ? '' : 's'}</span>
            </div>
            <div className="items-editor">
              {items.map((item, index) => (
                <div className="item-editor-row" key={item.id}>
                  <div className="item-editor-heading">
                    <strong>Item {index + 1}</strong>
                    <button className="remove-button" type="button" onClick={() => removeItem(item.id)} disabled={items.length === 1} aria-label={`Remove item ${index + 1}`}>Remove</button>
                  </div>
                  <Field label="Product name">
                    <input value={item.name} onChange={(e) => updateItem(item.id, 'name', e.target.value)} required maxLength={100} placeholder="e.g. Chicken rice samba(1p)" />
                  </Field>
                  <div className="form-grid item-numbers">
                    <Field label="Unit price (LKR)">
                      <input type="number" inputMode="decimal" min="0" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)} required />
                    </Field>
                    <Field label="Quantity">
                      <input type="number" inputMode="numeric" min="1" step="1" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', e.target.value)} required />
                    </Field>
                  </div>
                  <div className="line-total-preview"><span>Line total</span><strong>LKR {money(Number(item.unitPrice || 0) * Number(item.quantity || 0))}</strong></div>
                </div>
              ))}
            </div>
            <button type="button" className="add-item-button" onClick={addItem}>＋ Add another item</button>
          </section>

          <section className="form-section">
            <h3>Totals &amp; payment</h3>
            <div className="calculation-strip">
              <span>Calculated from items</span>
              <strong>LKR {money(calculatedTotal)}</strong>
            </div>
            <label className="check-row">
              <input type="checkbox" checked={manualTotal} onChange={(e) => { setManualTotal(e.target.checked); setGeneratedReceipt(null); }} />
              <span>Manually override the receipt total</span>
            </label>
            <div className="form-grid">
              <Field label="Total (LKR)">
                <input type="number" inputMode="decimal" min="0" step="0.01" value={displayedTotal} disabled={!manualTotal} onChange={(e) => updateForm('total', e.target.value)} />
              </Field>
              <Field label="Cash (LKR)">
                <input type="number" inputMode="decimal" min="0" step="0.01" value={form.cash} onChange={(e) => updateForm('cash', e.target.value)} required />
              </Field>
              <Field label="Paid amount (LKR)" className="full-width">
                <input type="number" inputMode="decimal" min="0" step="0.01" value={form.paidAmount} onChange={(e) => updateForm('paidAmount', e.target.value)} required />
              </Field>
            </div>
            <p className="helper-text">Items count is the number of product lines. Each line amount is unit price × quantity.</p>
          </section>

          {error && <div className="error-message" role="alert">{error}</div>}
          <div className="form-actions">
            <button className="generate-button" type="submit" disabled={isGenerating}>
              {isGenerating ? 'Checking details…' : 'Generate receipt preview'}
              <span>→</span>
            </button>
            <button className="reset-button" type="button" onClick={resetForm}>Reset form</button>
          </div>
        </form>

        <aside className="preview-panel">
          <div className="preview-top no-print">
            <div>
              <span className="step-label">STEP 02</span>
              <h2>Print preview</h2>
            </div>
            <span className="paper-size-tag">58mm</span>
          </div>
          <div className="preview-stage">
            <ReceiptPreview receipt={generatedReceipt} />
          </div>
          <div className="preview-actions no-print">
            <div className="print-action-grid">
              <button className="print-button" type="button" onClick={printReceipt} disabled={!generatedReceipt}><span>▣</span> Browser print</button>
              <button className="bluetooth-button" type="button" onClick={printViaBluetooth} disabled={!generatedReceipt || isBluetoothPrinting}><span>ᛒ</span> {isBluetoothPrinting ? 'Sending…' : 'Bluetooth print'}</button>
            </div>
            {bluetoothMessage && <p className="bluetooth-status" role="status">{bluetoothMessage}</p>}
            <p>Direct Bluetooth uses the BLE service and characteristic from the supplied FAB HTML.</p>
          </div>
          <div className="notice-card no-print">
            <strong>Before printing</strong>
            <p>Check the receipt preview and make sure the printer paper width is set to 58mm.</p>
          </div>
        </aside>
      </div>

      <div className="mobile-action-bar no-print">
        {mobileView === 'preview' && bluetoothMessage && (
          <div className="mobile-action-status" role="status">{bluetoothMessage}</div>
        )}
        {mobileView === 'details' ? (
          <button className="mobile-primary-action" type="submit" form="receipt-form" disabled={isGenerating}>
            {isGenerating ? 'Checking details…' : 'Generate receipt preview'} <span>→</span>
          </button>
        ) : (
          <>
            <button className="mobile-secondary-action" type="button" onClick={() => setMobileView('details')}>Edit</button>
            <button className="mobile-browser-action" type="button" onClick={printReceipt} disabled={!generatedReceipt}>Print</button>
            <button className="mobile-primary-action" type="button" onClick={printViaBluetooth} disabled={!generatedReceipt || isBluetoothPrinting}>
              {isBluetoothPrinting ? 'Sending…' : 'BT Print'} <span>ᛒ</span>
            </button>
          </>
        )}
      </div>

      <footer className="app-footer no-print">DRAGON PUB RECEIPT DESK <span>·</span> REACT + NODE.JS</footer>
    </main>
  );
}
