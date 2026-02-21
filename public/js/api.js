/**
 * js/api.js — API Service Layer
 * Talks to the Node.js / Express backend.
 * All fetch() calls live here — render.js and modals.js never touch fetch() directly.
 */

'use strict';

const API = {
  BASE: '/api',   // Express serves on same origin, so no port needed

  async _fetch(path, options = {}) {
    const url = `${API.BASE}${path}`;
    try {
      const res  = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'API error');
      return json.data ?? json;
    } catch (err) {
      console.error(`[API] ${path}:`, err.message);
      throw err;
    }
  },

  // ── Stats ─────────────────────────────────────────────────
  getStats()            { return API._fetch('/stats'); },
  getYearlySummary()    { return API._fetch('/stats/yearly'); },
  getPurposeBreakdown() { return API._fetch('/stats/purposes'); },
  getYears()            { return API._fetch('/stats/years'); },

  // ── Lookup ────────────────────────────────────────────────
  getLookups()          { return API._fetch('/lookup/all'); },

  // ── Donors ───────────────────────────────────────────────
  getDonors()           { return API._fetch('/donors'); },
  getDonor(id)          { return API._fetch(`/donors/${id}`); },
  createDonor(payload)  {
    return API._fetch('/donors', { method: 'POST', body: JSON.stringify(payload) });
  },
  deleteDonor(id)       { return API._fetch(`/donors/${id}`, { method: 'DELETE' }); },

  // ── Donations ─────────────────────────────────────────────
  getDonations(year = null) {
    return API._fetch('/donations' + (year ? `?year=${year}` : ''));
  },
  getDonation(id)  { return API._fetch(`/donations/${id}`); },
  createDonation(payload) {
    return API._fetch('/donations', { method: 'POST', body: JSON.stringify(payload) });
  },
  deleteDonation(id) { return API._fetch(`/donations/${id}`, { method: 'DELETE' }); },
};
