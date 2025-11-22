# Repair Shop Automation System

This is a simple web-based Repair Shop Automation System built with Node.js (Express) and a minimal file-based JSON database.

Features
- Customer management with automatic ID generation
- Device/job creation with automatic job ID
- Repair details: technician, parts (with cost), labor, result, delivery date, warranty
- Total cost auto-calculation
- Search/filter jobs
- Edit jobs
- Print-ready repair ticket

Project structure

- `server.js` — Express server and API routes
- `db.js` — simple file JSON DB helpers, ID generation
- `db.json` — created at runtime to store data
- `public/` — frontend static files
  - `index.html`, `styles.css`, `app.js`, `print.html`

Database schema (db.json)

{
  "customers": [
    { "id": "CUST-0001", "fullName": "John Doe", "phone": "...", "email": "...", "address": "...", "createdAt": "..." }
  ],
  "jobs": [
    {
      "jobId": "JOB-0001",
      "createdAt": "...",
      "customerId": "CUST-0001",
      "customerName": "John Doe — 555-5555",
      "device": { "type":"Phone","brand":"...","model":"...","serial":"...","reportedIssue":"...","condition":"..." },
      "repair": { "technician":"...","parts":[{"name":"Screen","cost":45}],"laborCost":20,"result":"Successful","deliveryDate":"2025-11-30","warrantyDays":30 },
      "totalCost": 65
    }
  ],
  "counters": { "customer": 1, "job": 1 }
}

Local setup

1. Ensure Node.js is installed (LTS recommended).
2. Open PowerShell and run:

```powershell
cd e:\project\repair-shop
npm install
npm start

# open http://localhost:3000 in your browser
```

Development

- Use `npm run dev` to start with `nodemon` for automatic reloads.

Notes and next steps
- This project uses a minimal file-based DB (`db.json`) for simplicity. For production, migrate to a proper database (Postgres, MySQL, MongoDB, Firebase, etc.).
- You can extend the UI with React/Vue, add authentication, add media/photo uploads for device images, or integrate printing via templates.
