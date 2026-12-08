require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');

const app = express();
const port = Number(process.env.PORT || 3000);
const publicDir = path.join(__dirname, '..', 'public');
if (process.env.TRUST_PROXY === 'true') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '20kb', type: 'application/json' }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));

const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined, max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 }) : null;
const dataDir = path.join(__dirname, '..', 'data');
const demoLeadsFile = path.join(dataDir, 'demo-leads.json');
// No database? Use a local, persistent demo store so the request flow works during a classroom/interviewer demo.
async function saveDemoLead(lead) {
  await fs.mkdir(dataDir, { recursive: true });
  let leads = [];
  try { leads = JSON.parse(await fs.readFile(demoLeadsFile, 'utf8')); if (!Array.isArray(leads)) leads = []; }
  catch (err) { if (err.code !== 'ENOENT') throw err; }
  leads.push(lead);
  await fs.writeFile(demoLeadsFile, JSON.stringify(leads, null, 2), { mode: 0o600 });
}
app.get('/api/health', async (_req, res) => {
  if (!pool) return res.json({ status: 'demo_mode', database: false, submissions: 'saved locally' });
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: true }); }
  catch (_e) { res.status(503).json({ status: 'unavailable', database: false }); }
});
const allowedTypes = new Set(['Independent house', 'Apartment / flat', 'Villa / second home', 'Other']);
const allowedServices = new Set(['Basic inspection', 'Standard upkeep', 'Premium coordination', 'Not sure yet']);
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
app.post('/api/leads', async (req, res) => {
  const name = clean(req.body?.name, 120), email = clean(req.body?.email, 254).toLowerCase();
  const phone = clean(req.body?.phone, 32) || null, city = clean(req.body?.city, 120);
  const propertyType = clean(req.body?.propertyType, 60), plan = clean(req.body?.plan, 80);
  const message = clean(req.body?.message, 1500) || null, consent = req.body?.consent === 'on' || req.body?.consent === true;
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (name.length < 2 || !validEmail || !city || !allowedTypes.has(propertyType) || !allowedServices.has(plan) || !consent) {
    return res.status(400).json({ success: false, error: 'validation_failed' });
  }
  try {
    let id;
    if (pool) {
      const q = `INSERT INTO leads (name,email,phone,property_city,property_type,service_interest,message,consent_at,source)
        VALUES ($1,$2,$3,$4,$5,$6,$7,now(),$8) RETURNING id`;
      const result = await pool.query(q, [name, email, phone, city, propertyType, plan, message, clean(req.body?.source, 40) || 'website']);
      id = result.rows[0].id;
    } else {
      id = `PS-${new Date().toISOString().slice(0,10).replaceAll('-', '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      await saveDemoLead({ id, name, email, phone, city, propertyType, plan, message, createdAt: new Date().toISOString(), status: 'new', source: clean(req.body?.source, 40) || 'website' });
    }
    return res.status(201).json({ success: true, id, mode: pool ? 'database' : 'demo' });
  } catch (err) {
    console.error('Lead insert failed:', err.code || 'storage_error');
    return res.status(500).json({ success: false, error: 'internal_error' });
  }
});
app.use(express.static(publicDir, { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use((req, res) => res.status(404).sendFile(path.join(publicDir, '404.html')));
app.listen(port, () => console.log(`Propsure listening on port ${port}`));
process.on('SIGTERM', async () => { if (pool) await pool.end(); process.exit(0); });
