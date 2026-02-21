/**
 * public/js/modals.js — Modal Logic with Node.js API
 */

'use strict';

function openModal(id)  { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

/* ── ADD DONATION ──────────────────────────────────────────── */
function openAddDonation() {
  const sel = document.getElementById('fDonorId');
  sel.innerHTML = '<option value="">Select Donor</option>' +
    donors.map(d =>
      `<option value="${d.id}">${d.firstName} ${d.lastName} (${d.donor_code})</option>`
    ).join('');

  document.getElementById('fDate').value    = new Date().toISOString().split('T')[0];
  document.getElementById('fAmount').value  = '';
  document.getElementById('fRef').value     = '';
  document.getElementById('fReceipt').value = '(auto-generated)';
  document.getElementById('fRemarks').value = '';
  openModal('modalAddDonation');
}

async function saveDonation() {
  const donorDbId = document.getElementById('fDonorId').value;
  const date      = document.getElementById('fDate').value;
  const amount    = parseFloat(document.getElementById('fAmount').value);

  if (!donorDbId)           { showToast('Please select a donor', 'error');     return; }
  if (!date)                { showToast('Please select a date', 'error');      return; }
  if (!amount || amount <= 0){ showToast('Enter a valid amount', 'error');     return; }

  const btn = document.querySelector('#modalAddDonation .btn-save');
  btn.disabled = true; btn.textContent = 'Saving…';

  try {
    const res = await API.createDonation({
      donor_id:        donorDbId,
      donation_date:   date,
      amount,
      payment_mode:    document.getElementById('fMode').value,
      purpose:         document.getElementById('fPurpose').value,
      transaction_ref: document.getElementById('fRef').value.trim(),
      status:          document.getElementById('fStatus').value,
      remarks:         document.getElementById('fRemarks').value.trim(),
    });
    closeModal('modalAddDonation');
    await loadAllData();
    renderDonations(); updateStats(); buildYearOptions();
    showToast(`✅ Donation ${res.donation_code} saved!`, 'success');
  } catch (err) {
    showToast('❌ Failed: ' + err.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Save Donation';
  }
}

/* ── ADD DONOR ─────────────────────────────────────────────── */
function openAddDonor() {
  ['dFirst','dLast','dPhone','dEmail','dCity','dAddress']
    .forEach(id => { document.getElementById(id).value = ''; });
  openModal('modalAddDonor');
}

async function saveDonor() {
  const first = document.getElementById('dFirst').value.trim();
  if (!first) { showToast('First name is required', 'error'); return; }

  const btn = document.querySelector('#modalAddDonor .btn-save');
  btn.disabled = true; btn.textContent = 'Saving…';

  try {
    const res = await API.createDonor({
      first_name:  first,
      last_name:   document.getElementById('dLast').value.trim()    || null,
      phone:       document.getElementById('dPhone').value.trim()   || null,
      email:       document.getElementById('dEmail').value.trim()   || null,
      donor_type:  document.getElementById('dType').value,
      city:        document.getElementById('dCity').value.trim()    || null,
      address:     document.getElementById('dAddress').value.trim() || null,
    });
    closeModal('modalAddDonor');
    await loadAllData();
    renderDonors(); updateStats();
    showToast(`✅ Donor ${res.donor_code} added!`, 'success');
  } catch (err) {
    showToast('❌ Failed: ' + err.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Save Donor';
  }
}

/* ── VIEW DETAIL — DONATION ────────────────────────────────── */
function viewDonation(code) {
  const d = donations.find(x => x.id === code);
  if (!d) return;

  document.getElementById('detailTitle').textContent = `🪔 ${code}`;
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-grid">
      <div class="detail-item full" style="background:linear-gradient(135deg,#FFF3E0,#FFF8ED)">
        <div class="detail-key">Amount</div>
        <div class="detail-amount">${fmt(d.amount)}</div>
        <div style="margin-top:6px">${statusBadge(d.status)}</div>
      </div>
      <div class="detail-item"><div class="detail-key">Donation ID</div><div class="detail-val">${d.id}</div></div>
      <div class="detail-item"><div class="detail-key">Date</div><div class="detail-val">${fmtDate(d.date,'long')}</div></div>
      <div class="detail-item"><div class="detail-key">Donor</div><div class="detail-val">${d.donorName || donorName(d.donorId)}</div></div>
      <div class="detail-item"><div class="detail-key">Donor Code</div><div class="detail-val">${d.donorId}</div></div>
      <div class="detail-item"><div class="detail-key">Purpose</div><div class="detail-val">${purposeBadge(d.purpose)}</div></div>
      <div class="detail-item"><div class="detail-key">Payment Mode</div><div class="detail-val">${modeBadge(d.mode)}</div></div>
      <div class="detail-item"><div class="detail-key">Txn Ref.</div><div class="detail-val">${d.ref||'–'}</div></div>
      <div class="detail-item"><div class="detail-key">Receipt No.</div><div class="detail-val">${d.receipt||'–'}</div></div>
      ${d.remarks?`<div class="detail-item full"><div class="detail-key">Remarks</div><div class="detail-val">${d.remarks}</div></div>`:''}
    </div>`;
  openModal('modalDetail');
}

/* ── VIEW DETAIL — DONOR ───────────────────────────────────── */
function viewDonor(donorDbId) {
  const d = donors.find(x => x.id == donorDbId);
  if (!d) return;

  const dons  = donations.filter(x => x.donorDbId == donorDbId && x.status === 'Received');
  const total = dons.reduce((s, x) => s + x.amount, 0);
  const years = [...new Set(dons.map(x => getYear(x.date)))].sort();

  document.getElementById('detailTitle').textContent = `👤 ${d.firstName} ${d.lastName}`;
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-grid">
      <div class="donor-hero">
        <div class="donor-avatar-lg">${d.firstName[0]}${d.lastName?.[0]||''}</div>
        <div class="donor-hero-info">
          <h3>${d.firstName} ${d.lastName}</h3>
          <p>${d.donor_code}</p>
        </div>
      </div>
      <div class="detail-item"><div class="detail-key">Type</div><div class="detail-val">${d.type}</div></div>
      <div class="detail-item"><div class="detail-key">Phone</div><div class="detail-val">${d.phone||'–'}</div></div>
      <div class="detail-item"><div class="detail-key">Email</div><div class="detail-val">${d.email||'–'}</div></div>
      <div class="detail-item"><div class="detail-key">City</div><div class="detail-val">${d.city||'–'}</div></div>
      <div class="detail-item"><div class="detail-key">Total Donated</div>
        <div class="detail-val font-display text-saffron" style="font-size:1.2rem">${fmt(total)}</div></div>
      <div class="detail-item"><div class="detail-key">Donations</div><div class="detail-val">${dons.length}</div></div>
      <div class="detail-item"><div class="detail-key">Active Years</div><div class="detail-val">${years.join(', ')||'–'}</div></div>
      ${d.address?`<div class="detail-item full"><div class="detail-key">Address</div><div class="detail-val">${d.address}</div></div>`:''}
      ${dons.length?`
        <div class="detail-item full">
          <div class="detail-key" style="margin-bottom:10px">Donation History</div>
          <div class="history-list">
            ${dons.slice().reverse().map(x=>`
              <div class="history-item">
                <div class="history-item-left">
                  <span class="history-date">${fmtDate(x.date)}</span>
                  ${purposeBadge(x.purpose)}
                </div>
                <strong class="history-amount">${fmt(x.amount)}</strong>
              </div>`).join('')}
          </div>
        </div>`:''}
    </div>`;
  openModal('modalDetail');
}

/* ── DELETE DONATION ───────────────────────────────────────── */
async function deleteDonation(code) {
  const d = donations.find(x => x.id === code);
  if (!d || !confirm(`Delete ${code}? This cannot be undone.`)) return;
  try {
    await API.deleteDonation(d._dbId);
    await loadAllData();
    renderDonations(); updateStats();
    showToast('🗑 Donation deleted', 'error');
  } catch (err) {
    showToast('❌ Delete failed: ' + err.message, 'error');
  }
}

/* ── CLOSE ON OVERLAY / ESCAPE ─────────────────────────────── */
document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape')
    document.querySelectorAll('.modal-overlay.open').forEach(el => el.classList.remove('open'));
});
