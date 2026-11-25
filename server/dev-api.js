import express from 'express';
import { normalizeReceipt } from './receipt-core.js';

const app = express();
app.use(express.json({ limit: '100kb' }));

app.post('/api/receipt', (req, res) => {
  const result = normalizeReceipt(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(200).json({ receipt: result.receipt });
});

app.all('/api/receipt', (_req, res) => {
  res.set('Allow', 'POST');
  return res.status(405).json({ error: 'Use POST to validate receipt details.' });
});

const port = Number(process.env.API_PORT || 3001);
app.listen(port, '127.0.0.1', () => {
  console.log(`Local Node API listening at http://127.0.0.1:${port}`);
});
