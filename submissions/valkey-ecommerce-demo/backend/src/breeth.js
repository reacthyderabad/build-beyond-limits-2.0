const axios = require("axios");

const BREETH_API_KEY = process.env.BREETH_API_KEY || "ck_live_YhQWb-ZjIQxfs6AzDezC3zaPMPw4xJ8yRDkjIz7d16A";
const BREETH_BASE = "https://api.thebreeth.com/v1";

const breethClient = axios.create({
  baseURL: BREETH_BASE,
  headers: {
    Authorization: `Bearer ${BREETH_API_KEY}`,
    "Content-Type": "application/json",
  },
  timeout: 8000,
});

async function recordFact(subject, predicate, object, metadata = {}) {
  try {
    const res = await breethClient.post("/facts", {
      subject,
      predicate,
      object,
      metadata,
    });
    return res.data;
  } catch (err) {
    console.error("[Breeth] recordFact error:", err.message);
    return null;
  }
}

async function searchGraph(query, options = {}) {
  try {
    const res = await breethClient.get("/graph/search", {
      params: { q: query, ...options },
    });
    return res.data;
  } catch (err) {
    console.error("[Breeth] searchGraph error:", err.message);
    return { results: [] };
  }
}

async function getEntityView(entityId) {
  try {
    const res = await breethClient.get(`/graph/entity/${encodeURIComponent(entityId)}`);
    return res.data;
  } catch (err) {
    console.error("[Breeth] getEntityView error:", err.message);
    return null;
  }
}

async function getUserPreferences(userId) {
  try {
    const res = await breethClient.get("/graph/search", {
      params: { q: userId, limit: 20 },
    });
    return res.data?.results || [];
  } catch (err) {
    console.error("[Breeth] getUserPreferences error:", err.message);
    return [];
  }
}

module.exports = { recordFact, searchGraph, getEntityView, getUserPreferences };
