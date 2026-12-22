const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

function authHeaders(extra = {}) {
  const token = localStorage.getItem("matchly_token");
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export async function matchResumeToJD({ resumeFile, jdText, jobTitle, company }) {
  const formData = new FormData();
  formData.append("resume_file", resumeFile);
  formData.append("jd_text", jdText);
  if (jobTitle && jobTitle.trim()) formData.append("job_title", jobTitle.trim());
  if (company && company.trim()) formData.append("company", company.trim());

  const response = await fetch(`${API_BASE}/api/match`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getStats() {
  const response = await fetch(`${API_BASE}/api/stats`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function getDashboard() {
  const response = await fetch(`${API_BASE}/api/dashboard`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function getHistory(params = {}) {
  const qs = new URLSearchParams();
  if (params.saved !== undefined) qs.set("saved", String(params.saved));
  if (params.status) qs.set("status", params.status);
  if (params.limit !== undefined) qs.set("limit", String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";

  const response = await fetch(`${API_BASE}/api/history${query}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function toggleSaveMatch(matchId) {
  const response = await fetch(`${API_BASE}/api/match/${matchId}/save`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function updateMatchStatus(matchId, status) {
  const response = await fetch(`${API_BASE}/api/match/${matchId}/status`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function submitContact({ name, email, message }) {
  const response = await fetch(`${API_BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, message }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}
