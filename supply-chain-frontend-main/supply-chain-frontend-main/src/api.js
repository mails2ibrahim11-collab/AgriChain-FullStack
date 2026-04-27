// ============================================================
// AgriChain - API Service
// All calls to Flask backend go through this file
// ============================================================

const BASE_URL = "http://localhost:5000/api";

// --- BLOCKCHAIN ---

export const getAllBatches = async () => {
  const res = await fetch(`${BASE_URL}/batches`);
  return res.json();
};

export const registerBatch = async (batchId, description) => {
  const res = await fetch(`${BASE_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ batchId, description }),
  });
  return res.json();
};

export const transferBatch = async (batchId, newOwner, status) => {
  const res = await fetch(`${BASE_URL}/transfer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ batchId, newOwner, status }),
  });
  return res.json();
};

export const traceBatch = async (batchId) => {
  const res = await fetch(`${BASE_URL}/trace/${batchId}`);
  return res.json();
};

// --- AI PREDICTION ---

export const getStates = async () => {
  const res = await fetch(`${BASE_URL}/states`);
  return res.json();
};

export const getDistricts = async (state) => {
  const res = await fetch(`${BASE_URL}/districts/${encodeURIComponent(state)}`);
  return res.json();
};

export const predictDemand = async (state, district, month) => {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state, district, month }),
  });
  return res.json();
};
