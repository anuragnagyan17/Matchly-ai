const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export async function matchResumeToJD({ resumeFile, jdText }) {
  const formData = new FormData();
  formData.append("resume_file", resumeFile);
  formData.append("jd_text", jdText);

  const token = localStorage.getItem("matchly_token");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE}/api/match`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getStats() {
  const token = localStorage.getItem("matchly_token");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE}/api/stats`, {
    headers,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getDashboard() {
  const token = localStorage.getItem("matchly_token");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE}/api/dashboard`, {
    headers,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}
