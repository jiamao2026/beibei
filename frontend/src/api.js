const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function generatePlan(answers) {
  const res = await fetch(`${API_BASE}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "生成失败");
  }

  return res.json();
}

export function saveToHistory(plan) {
  const history = JSON.parse(localStorage.getItem("beibei_history") || "[]");
  history.unshift({
    id: Date.now(),
    date: new Date().toISOString().slice(0, 10),
    plan,
  });
  localStorage.setItem("beibei_history", JSON.stringify(history.slice(0, 10)));
}

export function loadHistory() {
  return JSON.parse(localStorage.getItem("beibei_history") || "[]");
}
