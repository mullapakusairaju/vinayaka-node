/**
 * utils.js — Shared Helper / Utility Functions
 * Vinayaka Chavithi Donations Management System
 */

'use strict';

/* ── CONSTANTS ───────────────────────────────────────────────────── */
const PER_PAGE = 8;

/* ── FORMATTING ──────────────────────────────────────────────────── */

/**
 * Format a number as Indian Rupee string.
 * @param {number} n
 * @returns {string} e.g. "₹1,50,000"
 */
function fmt(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

/**
 * Extract 4-digit year from an ISO date string.
 * @param {string} dateStr
 * @returns {number}
 */
function getYear(dateStr) {
  return new Date(dateStr).getFullYear();
}

/**
 * Format ISO date string to human-readable Indian format.
 * @param {string} dateStr
 * @param {'short'|'long'} [style='short']
 * @returns {string}
 */
function fmtDate(dateStr, style = 'short') {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day:   '2-digit',
    month: style === 'long' ? 'long' : 'short',
    year:  'numeric'
  });
}

/* ── DONOR LOOKUP ────────────────────────────────────────────────── */

/**
 * Get full name of a donor by ID.
 * @param {string} id
 * @returns {string}
 */
function donorName(id) {
  const d = donors.find(x => x.id === id);
  return d ? `${d.firstName} ${d.lastName}` : id;
}

/**
 * Get 1-2 character initials for avatar display.
 * @param {string} id
 * @returns {string}
 */
function donorInitials(id) {
  const d = donors.find(x => x.id === id);
  if (!d) return '?';
  return (d.firstName[0] + (d.lastName?.[0] || '')).toUpperCase();
}

/* ── BADGE GENERATORS ────────────────────────────────────────────── */

/** Purpose → badge HTML */
function purposeBadge(p) {
  const map = {
    'Pooja Expenses': 'badge-gold',
    'Decorations':    'badge-purple',
    'Prasadam':       'badge-green',
    'Sound System':   'badge-blue',
    'Pandal':         'badge-orange',
    'General':        'badge-red'
  };
  return `<span class="badge ${map[p] || 'badge-blue'}">${p}</span>`;
}

/** Status → badge HTML */
function statusBadge(s) {
  const map = {
    Received: 'badge-green',
    Pending:  'badge-gold',
    Failed:   'badge-red'
  };
  return `<span class="badge ${map[s] || 'badge-blue'}">${s}</span>`;
}

/** Payment mode → badge HTML */
function modeBadge(m) {
  const map = {
    Cash:   'badge-gold',
    UPI:    'badge-blue',
    NEFT:   'badge-green',
    Cheque: 'badge-purple',
    RTGS:   'badge-orange'
  };
  return `<span class="badge ${map[m] || 'badge-blue'}">${m}</span>`;
}

/** Donor type → badge class name */
function typeBadgeClass(t) {
  const map = {
    Individual: 'badge-blue',
    Family:     'badge-green',
    Corporate:  'badge-orange',
    Trust:      'badge-purple'
  };
  return map[t] || 'badge-blue';
}

/* ── PAGINATION ──────────────────────────────────────────────────── */

/**
 * Render page-number buttons into a container element.
 * @param {string}   containerId  - ID of the buttons container element
 * @param {number}   totalPages
 * @param {number}   currentPage
 * @param {Function} onPageClick  - Callback receiving page number
 */
function renderPages(containerId, totalPages, currentPage, onPageClick) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;

  if (totalPages <= 1) {
    wrap.innerHTML = '';
    return;
  }

  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    const active = i === currentPage ? ' active' : '';
    html += `<button class="page-btn${active}" onclick="(${onPageClick})(${i})">${i}</button>`;
  }
  wrap.innerHTML = html;
}

/* ── ID GENERATORS ───────────────────────────────────────────────── */

/**
 * Generate next sequential donation ID.
 * @returns {string} e.g. "DON-014"
 */
function nextDonationId() {
  return 'DON-' + String(donations.length + 1).padStart(3, '0');
}

/**
 * Generate next sequential donor ID.
 * @returns {string} e.g. "DNR-007"
 */
function nextDonorId() {
  return 'DNR-' + String(donors.length + 1).padStart(3, '0');
}

/**
 * Generate next sequential receipt number.
 * @returns {string} e.g. "RCP-014"
 */
function nextReceiptNo() {
  return 'RCP-' + String(donations.length + 1).padStart(3, '0');
}

/* ── TOAST ───────────────────────────────────────────────────────── */

/**
 * Show a toast notification.
 * @param {string}          msg
 * @param {'success'|'error'} [type='success']
 */
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className   = `toast show ${type}`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}
