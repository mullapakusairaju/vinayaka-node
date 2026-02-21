# Vinayaka Chavithi Donations — Node.js Setup Guide
Sri Ganesh Seva Samithi, Vinayaka Nagar, ObulavariPalli

## Project Structure

```
vinayaka-node/
├── server.js               ← Express app entry point
├── package.json            ← Dependencies
├── .env                    ← DB credentials (edit this!)
│
├── config/
│   └── db.js               ← MySQL connection pool
│
├── middleware/
│   └── errorHandler.js     ← Global error handling
│
├── routes/
│   ├── donors.js           ← GET/POST/PUT/DELETE /api/donors
│   ├── donations.js        ← GET/POST/DELETE /api/donations
│   ├── stats.js            ← GET /api/stats/*
│   └── lookup.js           ← GET /api/lookup/*
│
├── sql/
│   └── schema.sql          ← Run once to create DB + tables
│
└── public/                 ← Frontend (served as static files)
    ├── index.html
    ├── css/  (base, layout, components, modals, panels)
    └── js/   (api, data, utils, render, modals, app)
```

---

## Requirements

| Tool    | Version  |
|---------|----------|
| Node.js | 18+      |
| MySQL   | 5.7 / 8+ |
| npm     | 9+       |

---

## Step 1 — Import the Database

```bash
mysql -u root -p < sql/schema.sql
```

Or in phpMyAdmin → Import → select `sql/schema.sql`

This creates the `vinayaka_donations` database with:
- Tables: `donor_types`, `donors`, `purposes`, `donations`
- Views: `v_donations_full`, `v_yearly_summary`
- Seed data: donor types + purposes (auto-inserted)

---

## Step 2 — Configure Credentials

Open `.env` and update:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=vinayaka_donations
DB_USER=root
DB_PASS=your_password_here
PORT=3000
```

---

## Step 3 — Install Dependencies

```bash
npm install
```

---

## Step 4 — Start the Server

```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

Open your browser: **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint                  | Description               |
|--------|---------------------------|---------------------------|
| GET    | `/api/donors`             | All donors with totals    |
| GET    | `/api/donors/:id`         | Donor + donation history  |
| POST   | `/api/donors`             | Create donor              |
| PUT    | `/api/donors/:id`         | Update donor              |
| DELETE | `/api/donors/:id`         | Soft-delete donor         |
| GET    | `/api/donations`          | All donations             |
| GET    | `/api/donations?year=2024`| Filter by year            |
| POST   | `/api/donations`          | Create donation           |
| DELETE | `/api/donations/:id`      | Delete donation           |
| GET    | `/api/stats`              | Dashboard stats           |
| GET    | `/api/stats/yearly`       | Year-by-year summary      |
| GET    | `/api/stats/years`        | Distinct years list       |
| GET    | `/api/stats/purposes`     | Purpose-wise breakdown    |
| GET    | `/api/lookup/all`         | Donor types + purposes    |
| GET    | `/api/health`             | Health check              |

---

## Troubleshooting

**"MySQL connection failed"**
→ Make sure MySQL is running and `.env` credentials are correct.

**"Cannot GET /"**
→ Make sure `public/index.html` exists and you ran `npm install`.

**Port already in use**
→ Change `PORT=3000` in `.env` to another number (e.g. 4000).

**Module not found errors**
→ Run `npm install` again from the project root.
