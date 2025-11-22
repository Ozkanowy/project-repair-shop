const api = (path, opts = {}) => fetch('/api/' + path, opts).then(r => r.json());

// load customers into select
async function loadCustomers() {
  const customers = await api('customers');
  const sel = document.getElementById('customerSelect');
  sel.innerHTML = '<option value="">-- Select or leave blank --</option>' + customers.map(c => `<option value="${c.id}">${c.fullName} — ${c.phone}</option>`).join('');
}

document.getElementById('customerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  const customer = await api('customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  alert('Customer added: ' + customer.id);
  e.target.reset();
  loadCustomers();
});

document.getElementById('jobForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const obj = {};
  obj.customerId = fd.get('customer') || null;
  obj.customerName = (document.querySelector('#customerSelect option:checked')||{}).text || '';
  obj.device = {
    type: fd.get('deviceType'),
    brand: fd.get('brand'),
    model: fd.get('model'),
    serial: fd.get('serial'),
    reportedIssue: fd.get('reportedIssue'),
    condition: fd.get('condition')
  };
  const partsRaw = fd.get('parts') || '';
  const parts = partsRaw.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const [name, cost] = line.split(':').map(s => s.trim());
    return { name, cost: Number(cost || 0) };
  });
  obj.repair = {
    technician: fd.get('technician'),
    parts,
    laborCost: Number(fd.get('laborCost') || 0),
    result: fd.get('result'),
    deliveryDate: fd.get('deliveryDate'),
    warrantyDays: Number(fd.get('warranty') || 0)
  };

  const job = await api('jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
  alert('Job created: ' + job.jobId);
  e.target.reset();
  renderJobs();
});

document.getElementById('searchBtn').addEventListener('click', renderJobs);
document.getElementById('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') renderJobs(); });

async function renderJobs() {
  const q = document.getElementById('q').value.trim();
  const params = q ? '?q=' + encodeURIComponent(q) : '';
  const jobs = await api('jobs' + params);
  const el = document.getElementById('jobsList');
  if (!jobs.length) el.innerHTML = '<div class="small">No jobs found</div>';
  el.innerHTML = jobs.map(j => `
    <div class="jobItem">
      <strong>${j.jobId}</strong> — ${j.device.brand} ${j.device.model} <div class="meta">${j.customerName || j.customerId} • ${j.device.reportedIssue || ''} • Total: $${(j.totalCost||0).toFixed(2)}</div>
      <div style="margin-top:6px"><button data-job="${j.jobId}" class="viewBtn">View / Edit / Print</button></div>
    </div>
  `).join('');

  document.querySelectorAll('.viewBtn').forEach(b => b.addEventListener('click', async (e) => {
    const id = e.currentTarget.dataset.job;
    const job = await api('jobs/' + id);
    showJobDetail(job);
  }));
}

function showJobDetail(job) {
  const div = document.getElementById('jobDetail');
  div.innerHTML = `
    <h3>${job.jobId}</h3>
    <div><strong>Customer:</strong> ${job.customerName || job.customerId}</div>
    <div><strong>Device:</strong> ${job.device.brand} ${job.device.model} (${job.device.type})</div>
    <div><strong>Issue:</strong> ${job.device.reportedIssue || ''}</div>
    <div><strong>Condition:</strong> ${job.device.condition || ''}</div>
    <div><strong>Technician:</strong> ${job.repair.technician || ''}</div>
    <div><strong>Parts:</strong> ${ (job.repair.parts||[]).map(p=>`${p.name} ($${Number(p.cost).toFixed(2)})`).join(', ')}</div>
    <div><strong>Labor:</strong> $${Number(job.repair.laborCost||0).toFixed(2)}</div>
    <div><strong>Total:</strong> $${Number(job.totalCost||0).toFixed(2)}</div>
    <div style="margin-top:8px"><button id="editJob">Edit</button> <button id="printJob">Print Receipt</button></div>
  `;

  document.getElementById('printJob').addEventListener('click', () => {
    window.open('/print.html?jobId=' + encodeURIComponent(job.jobId), '_blank');
  });

  document.getElementById('editJob').addEventListener('click', () => editJobForm(job));
}

function editJobForm(job) {
  const div = document.getElementById('jobDetail');
  div.innerHTML = `
    <h3>Edit ${job.jobId}</h3>
    <label>Technician<input id="editTech" value="${job.repair.technician || ''}" /></label>
    <label>Labor Cost<input id="editLabor" type="number" value="${Number(job.repair.laborCost||0).toFixed(2)}" /></label>
    <label>Parts (name:cost per line)<textarea id="editParts">${(job.repair.parts||[]).map(p=>p.name+':'+Number(p.cost).toFixed(2)).join('\n')}</textarea></label>
    <label>Final Result<select id="editResult"><option${job.repair.result==='Successful'?' selected':''}>Successful</option><option${job.repair.result==='Not Successful'?' selected':''}>Not Successful</option></select></label>
    <div style="margin-top:8px"><button id="saveEdit">Save</button></div>
  `;

  document.getElementById('saveEdit').addEventListener('click', async () => {
    const partsRaw = document.getElementById('editParts').value;
    const parts = partsRaw.split('\n').map(l=>l.trim()).filter(Boolean).map(line => { const [name,cost]=line.split(':').map(s=>s.trim()); return { name, cost: Number(cost||0) }; });
    const payload = { repair: { technician: document.getElementById('editTech').value, laborCost: Number(document.getElementById('editLabor').value||0), parts, result: document.getElementById('editResult').value } };
    await fetch('/api/jobs/' + job.jobId, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    alert('Saved');
    renderJobs();
  });
}

// initial load
loadCustomers();
renderJobs();
