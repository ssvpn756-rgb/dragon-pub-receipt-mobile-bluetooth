import { normalizeReceipt } from '../server/receipt-core.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to validate receipt details.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' });
    }
  }

  const result = normalizeReceipt(body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(200).json({ receipt: result.receipt });
}
