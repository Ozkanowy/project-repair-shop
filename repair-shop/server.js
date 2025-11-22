const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// initialize db file
db.read();

// Customers API
app.get('/api/customers', (req, res) => {
  const { customers } = db.read();
  const q = (req.query.q || '').toLowerCase();
  const results = q ? customers.filter(c => (c.fullName + ' ' + c.phone + ' ' + (c.email||'')).toLowerCase().includes(q)) : customers;
  res.json(results);
});

app.post('/api/customers', (req, res) => {
  const payload = req.body;
  const data = db.read();
  const id = db.nextId('customer');
  const customer = {
    id,
    fullName: payload.fullName || 'Unknown',
    phone: payload.phone || '',
    email: payload.email || '',
    address: payload.address || '',
    createdAt: new Date().toISOString()
  };
  data.customers.push(customer);
  db.write(data);
  res.json(customer);
});

app.put('/api/customers/:id', (req, res) => {
  const id = req.params.id;
  const payload = req.body;
  const data = db.read();
  const idx = data.customers.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Customer not found' });
  data.customers[idx] = { ...data.customers[idx], ...payload };
  db.write(data);
  res.json(data.customers[idx]);
});

// Jobs API (includes device and repair details)
app.get('/api/jobs', (req, res) => {
  const { jobs } = db.read();
  const q = (req.query.q || '').toLowerCase();
  let results = jobs;
  if (q) {
    results = jobs.filter(j => ((j.jobId + ' ' + j.device.brand + ' ' + j.device.model + ' ' + (j.customerName||'') + ' ' + (j.device.serial||'')).toLowerCase()).includes(q));
  }
  res.json(results);
});

app.get('/api/jobs/:id', (req, res) => {
  const id = req.params.id;
  const data = db.read();
  const job = data.jobs.find(j => j.jobId === id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
});

app.post('/api/jobs', (req, res) => {
  const payload = req.body;
  const data = db.read();
  const jobId = db.nextId('job');
  const now = new Date().toISOString();
  const job = {
    jobId,
    createdAt: now,
    customerId: payload.customerId || null,
    customerName: payload.customerName || '',
    device: payload.device || {},
    repair: payload.repair || {},
  };

  // cost calc
  const partsCost = (job.repair.parts || []).reduce((s, p) => s + (Number(p.cost) || 0), 0);
  const labor = Number(job.repair.laborCost) || 0;
  job.totalCost = partsCost + labor;

  data.jobs.push(job);
  db.write(data);
  res.json(job);
});

app.put('/api/jobs/:id', (req, res) => {
  const id = req.params.id;
  const payload = req.body;
  const data = db.read();
  const idx = data.jobs.findIndex(j => j.jobId === id);
  if (idx === -1) return res.status(404).json({ error: 'Job not found' });
  data.jobs[idx] = { ...data.jobs[idx], ...payload };

  // recalc total cost if repair updated
  const partsCost = (data.jobs[idx].repair.parts || []).reduce((s, p) => s + (Number(p.cost) || 0), 0);
  const labor = Number(data.jobs[idx].repair.laborCost) || 0;
  data.jobs[idx].totalCost = partsCost + labor;

  db.write(data);
  res.json(data.jobs[idx]);
});

// fallback to index.html for SPA-ish
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Repair Shop server listening on http://localhost:${PORT}`);
});
