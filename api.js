// backend চালু হলে MOCK = false করুন
const MOCK = true;
const API_BASE = "http://localhost:8000/api/v1";

function getToken() { return localStorage.getItem("token"); }
function authHeaders() {
  return { "Content-Type": "application/json",
           "Authorization": "Bearer " + (getToken() || "") };
}

/* ---------- Mock ডেটা ---------- */
const mockScans = [
  { id: 1, target_url: "https://demo.testfire.net", status: "completed",
    progress: 100, created_at: "2026-12-10 14:20" },
  { id: 2, target_url: "https://juice-shop.local", status: "running",
    progress: 45, created_at: "2026-12-13 09:10" },
];
const mockFindings = [
  { id: 1, vuln_type: "SQL Injection", severity: "critical", confidence: 0.93,
    endpoint: "/login.php?user=", ai_reasoning: "Error-based SQL error detected with quote payload." },
  { id: 2, vuln_type: "XSS", severity: "high", confidence: 0.81,
    endpoint: "/search?q=", ai_reasoning: "Reflected marker unescaped in HTML body context." },
  { id: 3, vuln_type: "Missing CSRF Token", severity: "medium", confidence: 0.88,
    endpoint: "/profile/update", ai_reasoning: "State-changing form has no anti-CSRF token." },
];

/* ---------- Auth ---------- */
async function apiLogin(email, pass) {
  if (MOCK) { localStorage.setItem("token", "mock-token"); return { ok: true }; }
  const r = await fetch(`${API_BASE}/auth/login`, {
    method: "POST", headers: authHeaders(),
    body: JSON.stringify({ email, password: pass }) });
  return { ok: r.ok, data: await r.json() };
}

async function apiRegister(email, pass) {
  if (MOCK) { return { ok: true }; }
  const r = await fetch(`${API_BASE}/auth/register`, {
    method: "POST", headers: authHeaders(),
    body: JSON.stringify({ email, password: pass }) });
  return { ok: r.ok, data: await r.json() };
}

/* ---------- Scans ---------- */
async function apiGetScans() {
  if (MOCK) return mockScans;
  const r = await fetch(`${API_BASE}/scans`, { headers: authHeaders() });
  return await r.json();
}

async function apiCreateScan(url) {
  if (MOCK) return { id: Date.now(), status: "pending" };
  const r = await fetch(`${API_BASE}/scans`, {
    method: "POST", headers: authHeaders(),
    body: JSON.stringify({ target_url: url }) });
  return await r.json();
}

async function apiGetFindings(scanId) {
  if (MOCK) return mockFindings;
  const r = await fetch(`${API_BASE}/scans/${scanId}/findings`, { headers: authHeaders() });
  return await r.json();
}

/* ---------- WebSocket (real mode) ---------- */
function connectScanWS(scanId, onMsg) {
  if (MOCK) {
    // নকল প্রগ্রেস সিমুলেশন
    let p = 0;
    const steps = ["Domain release...", "Finding sub domain...",
      "Endpoint crolling...", "AI triage running...",
      "SQLi testing...", "XSS testing...", "Producing report..."];
    const iv = setInterval(() => {
      p += 10 + Math.random() * 12;
      if (p >= 100) { p = 100; clearInterval(iv); }
      onMsg({ progress: Math.floor(p),
              message: steps[Math.min(steps.length - 1, Math.floor(p / 15))] });
    }, 900);
    return { close: () => clearInterval(iv) };
  }
  const ws = new WebSocket(`ws://localhost:8000/api/v1/ws/scans/${scanId}`);
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  return ws;
}