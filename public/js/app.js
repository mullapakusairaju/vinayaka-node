/**
 * public/js/app.js — Bootstrap & Tab Navigation
 */

'use strict';

function switchTab(name) {
  const tabNames = ['donations', 'donors', 'yearly'];
  document.querySelectorAll('.tab').forEach((btn, i) => {
    const active = tabNames[i] === name;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active);
  });
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${name}`)?.classList.add('active');
  if (name === 'yearly') renderYearly();
  if (name === 'donors') renderDonors();
}

async function init() {
  await loadAllData();
  buildYearOptions();
  updateStats();
  renderDonations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
