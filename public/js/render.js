/**
 * render.js — DOM Rendering Functions
 * Vinayaka Chavithi Donations Management System
 *
 * Handles: Donations table, Donor cards, Yearly summary, Stats bar
 */

'use strict';

/* ── SORT STATE ──────────────────────────────────────────────────── */
let donPage = 1;
let donSort = { key: 'date', dir: -1 };

/* ── STATS BAR ───────────────────────────────────────────────────── */

/**
 * Recalculate and update all top-level stat numbers.
 */
function updateStats() {
  const received = donations.filter(d => d.status === 'Received');
  const total    = received.reduce((s, d) => s + d.amount, 0);
  const avg      = received.length ? Math.round(total / received.length) : 0;

  document.getElementById('statTotal').textContent     = fmt(total);
  document.getElementById('statDonors').textContent    = donors.length;
  document.getElementById('statDonations').textContent = donations.length;
  document.getElementById('statAvg').textContent       = fmt(avg);

  const now = new Date();
  document.getElementById('headerYear').textContent = `${now.getFullYear()}`;
}

/* ── YEAR FILTER OPTIONS ─────────────────────────────────────────── */

/**
 * Populate the year <select> from existing donation data.
 * Only adds years not already present to avoid duplicates.
 */
function buildYearOptions() {
  const sel     = document.getElementById('donYear');
  const existing = Array.from(sel.options).map(o => o.value);
  const years   = [...new Set(donations.map(d => getYear(d.date)))].sort((a, b) => b - a);

  years.forEach(y => {
    if (!existing.includes(String(y))) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      sel.appendChild(opt);
    }
  });
}

/* ── DONATIONS TABLE ─────────────────────────────────────────────── */

/**
 * Filter, sort and render the donations table with pagination.
 * Called on search input, filter changes, sort header clicks.
 */
function renderDonations() {
  const q    = document.getElementById('donSearch').value.toLowerCase();
  const yr   = document.getElementById('donYear').value;
  const pur  = document.getElementById('donPurpose').value;
  const mode = document.getElementById('donMode').value;

  // Filter
  let list = donations.filter(d => {
    const name = donorName(d.donorId).toLowerCase();
    if (q && !d.id.toLowerCase().includes(q)
          && !name.includes(q)
          && !d.purpose.toLowerCase().includes(q)
          && !d.remarks.toLowerCase().includes(q)) return false;
    if (yr   && getYear(d.date) != yr) return false;
    if (pur  && d.purpose !== pur)     return false;
    if (mode && d.mode    !== mode)    return false;
    return true;
  });

  // Sort
  list.sort((a, b) => {
    let av = a[donSort.key];
    let bv = b[donSort.key];
    if (donSort.key === 'amount') { av = Number(av); bv = Number(bv); }
    if (donSort.key === 'date')   { av = new Date(av); bv = new Date(bv); }
    if (av < bv) return -donSort.dir;
    if (av > bv) return  donSort.dir;
    return 0;
  });

  // Paginate
  const totalRecords = list.length;
  const totalPages   = Math.max(1, Math.ceil(totalRecords / PER_PAGE));
  if (donPage > totalPages) donPage = 1;
  const slice = list.slice((donPage - 1) * PER_PAGE, donPage * PER_PAGE);

  // Render rows
  const tbody = document.getElementById('donTable');
  tbody.innerHTML = slice.length
    ? slice.map(d => `
        <tr>
          <td><code>${d.id}</code></td>
          <td>
            <div class="fw-500">${donorName(d.donorId)}</div>
            <div class="fs-xs text-muted">${d.donorId}</div>
          </td>
          <td>${fmtDate(d.date)}</td>
          <td><span class="badge badge-gold">${getYear(d.date)}</span></td>
          <td><strong class="text-saffron">${fmt(d.amount)}</strong></td>
          <td>${purposeBadge(d.purpose)}</td>
          <td>${modeBadge(d.mode)}</td>
          <td>${statusBadge(d.status)}</td>
          <td>
            <button class="action-btn" title="View details"   onclick="viewDonation('${d.id}')">👁</button>
            <button class="action-btn" title="Delete donation" onclick="deleteDonation('${d.id}')">🗑</button>
          </td>
        </tr>`).join('')
    : `<tr><td colspan="9" class="no-data">🐘 No donations found</td></tr>`;

  // Info & pages
  document.getElementById('donCount').textContent =
    `Showing ${slice.length} of ${totalRecords} record${totalRecords !== 1 ? 's' : ''}`;

  renderPages('donPages', totalPages, donPage, p => { donPage = p; renderDonations(); });
}

/**
 * Toggle sort direction or set new sort key for the donations table.
 * @param {'donations'} tbl
 * @param {string} key
 */
function sortTable(tbl, key) {
  if (tbl === 'donations') {
    if (donSort.key === key) {
      donSort.dir *= -1;
    } else {
      donSort = { key, dir: 1 };
    }
    renderDonations();
  }
}

/* ── DONOR CARDS ─────────────────────────────────────────────────── */

/**
 * Filter and render the donor card grid.
 */
function renderDonors() {
  const q   = document.getElementById('dnrSearch').value.toLowerCase();
  const typ = document.getElementById('dnrType').value;

  const list = donors.filter(d => {
    const full = `${d.firstName} ${d.lastName} ${d.phone} ${d.city}`.toLowerCase();
    if (q   && !full.includes(q)) return false;
    if (typ && d.type !== typ)    return false;
    return true;
  });

  const wrap = document.getElementById('donorCards');

  if (!list.length) {
    wrap.innerHTML = `<div class="empty-state"> No donors found</div>`;
    return;
  }

  wrap.innerHTML = list.map(d => {
    const dons  = donations.filter(x => x.donorId === d.id && x.status === 'Received');
    const total = dons.reduce((s, x) => s + x.amount, 0);

    return `
      <div class="donor-card" onclick="viewDonor('${d.id}')" role="button" tabindex="0"
           onkeydown="if(event.key==='Enter')viewDonor('${d.id}')">
        <div class="donor-avatar">${d.firstName[0]}${d.lastName?.[0] || ''}</div>
        <div class="donor-name">${d.firstName} ${d.lastName}</div>
        <div class="donor-id">
          ${d.id} &nbsp;•&nbsp;
          <span class="badge ${typeBadgeClass(d.type)}" style="font-size:0.7rem">${d.type}</span>
        </div>
        <div class="donor-meta">
          ${d.phone ? `<div class="donor-meta-row">📞 ${d.phone}</div>` : ''}
          ${d.city  ? `<div class="donor-meta-row">📍 ${d.city}</div>`  : ''}
          ${d.email ? `<div class="donor-meta-row">✉️ ${d.email}</div>` : ''}
        </div>
        <div class="donor-total">
          <span class="donor-total-label">${dons.length} donation${dons.length !== 1 ? 's' : ''}</span>
          <span class="donor-total-val">${fmt(total)}</span>
        </div>
      </div>`;
  }).join('');
}

/* ── YEARLY REPORT ───────────────────────────────────────────────── */

/**
 * Render the yearly summary cards and purpose-wise breakdown table.
 */
function renderYearly() {
  const years  = [...new Set(donations.map(d => getYear(d.date)))].sort((a, b) => a - b);
  const maxAmt = Math.max(...years.map(y =>
    donations.filter(d => getYear(d.date) === y && d.status === 'Received')
             .reduce((s, d) => s + d.amount, 0)
  ));

  // ── Year cards ──
  document.getElementById('yrGrid').innerHTML = years.map(y => {
    const yDons = donations.filter(d => getYear(d.date) === y && d.status === 'Received');
    const total = yDons.reduce((s, d) => s + d.amount, 0);
    const pct   = maxAmt ? Math.round((total / maxAmt) * 100) : 0;
    const uniqDonors = [...new Set(yDons.map(d => d.donorId))].length;

    return `
      <div class="yr-card">
        <div class="yr-year">Year</div>
        <div class="yr-amount">${fmt(total)}</div>
        <div class="yr-year-num">${y}</div>
        <div class="yr-meta">${yDons.length} donation${yDons.length !== 1 ? 's' : ''} &nbsp;•&nbsp; ${uniqDonors} donor${uniqDonors !== 1 ? 's' : ''}</div>
        <div class="yr-bar-wrap">
          <div class="yr-bar" style="width:${pct}%"></div>
        </div>
      </div>`;
  }).join('');

  // ── Purpose breakdown table ──
  const purposes = [...new Set(donations.map(d => d.purpose))];
  const last3    = years.slice(-3);

  // Set column headers
  ['yrH1', 'yrH2', 'yrH3'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.textContent = last3[i] || '';
  });

  document.getElementById('yrPurposeTable').innerHTML = purposes.map(p => {
    const cols = last3.map(y =>
      donations
        .filter(d => d.purpose === p && getYear(d.date) === y && d.status === 'Received')
        .reduce((s, d) => s + d.amount, 0)
    );
    const rowTotal = cols.reduce((s, v) => s + v, 0);

    return `
      <tr>
        <td>${purposeBadge(p)}</td>
        ${cols.map(c => `<td class="text-right">${c ? fmt(c) : '–'}</td>`).join('')}
        <td class="text-right"><strong>${fmt(rowTotal)}</strong></td>
      </tr>`;
  }).join('');
}
