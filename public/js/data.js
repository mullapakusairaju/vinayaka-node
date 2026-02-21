/**
 * public/js/data.js — Application State Manager
 * Loads from MySQL via Node.js / Express API
 */

'use strict';

let donors    = [];
let donations = [];
let purposes  = [];
let donorTypes = [];
let _loading  = false;

async function loadAllData() {
  if (_loading) return;
  _loading = true;
  showLoadingOverlay(true);

  try {
    const [donorRows, donationRows, lookups] = await Promise.all([
      API.getDonors(),
      API.getDonations(),
      API.getLookups(),
    ]);

    purposes   = lookups?.purposes    || [];
    donorTypes = lookups?.donor_types || [];

    // Normalise donor shape for render.js
    donors = (donorRows || []).map(d => ({
      id:           d.id,
      donor_code:   d.donor_code,
      firstName:    d.first_name,
      lastName:     d.last_name   || '',
      phone:        d.phone       || '',
      email:        d.email       || '',
      type:         d.donor_type  || 'Individual',
      city:         d.city        || '',
      address:      d.address     || '',
      totalDonated: Number(d.total_donated  || 0),
      donationCount:Number(d.donation_count || 0),
    }));

    // Normalise donation shape
    donations = (donationRows || []).map(d => ({
      _dbId:     d.id,
      id:        d.donation_code,
      donorId:   d.donor_code_ref || String(d.donor_id),
      donorDbId: d.donor_id,
      date:      d.donation_date,
      amount:    Number(d.amount),
      purpose:   d.purpose || '',
      mode:      d.payment_mode,
      ref:       d.transaction_ref || '',
      status:    d.status,
      receipt:   d.receipt_no  || '',
      remarks:   d.remarks     || '',
      donorName: d.donor_name  || '',
    }));

  } catch (err) {
    showToast('⚠️ Cannot connect to database. Is the server running?', 'error');
    console.error('[data.js] loadAllData failed:', err);
  } finally {
    _loading = false;
    showLoadingOverlay(false);
  }
}

function donorName(donorIdOrCode) {
  const d = donors.find(x => x.id == donorIdOrCode || x.donor_code === donorIdOrCode);
  if (d) return `${d.firstName} ${d.lastName}`.trim();
  const don = donations.find(x => x.donorId === donorIdOrCode);
  return don?.donorName || donorIdOrCode;
}

function showLoadingOverlay(show) {
  let el = document.getElementById('loadingOverlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loadingOverlay';
    el.innerHTML = '<div class="loading-spinner">🐘 Loading…</div>';
    document.body.appendChild(el);
  }
  el.style.display = show ? 'flex' : 'none';
}
