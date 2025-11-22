const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

function init() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      customers: [],
      jobs: [],
      counters: { customer: 0, job: 0 }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
  }
}

function read() {
  init();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

function write(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function nextId(type) {
  const db = read();
  if (!db.counters) db.counters = { customer: 0, job: 0 };
  if (type === 'customer') db.counters.customer += 1;
  if (type === 'job') db.counters.job += 1;
  write(db);
  const val = type === 'customer' ? db.counters.customer : db.counters.job;
  const pad = String(val).padStart(4, '0');
  return (type === 'customer' ? 'CUST-' : 'JOB-') + pad;
}

module.exports = { read, write, nextId, DB_FILE };
