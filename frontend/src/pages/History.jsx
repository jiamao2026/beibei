import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadHistory } from "../api";

export default function History() {
  const nav = useNavigate();
  const [history] = useState(loadHistory);

  function viewPlan(plan) {
    nav("/result", { state: { content: plan.plan } });
  }

  return (
    <div className="page history-page">
      <button className="btn-back" onClick={() => nav("/")}>
        ← 返回首页
      </button>

      <h2>历史方案</h2>

      {history.length === 0 && (
        <p className="empty-msg">还没有保存的方案，去首页生成一份吧。</p>
      )}

      {history.map((h) => (
        <div key={h.id} className="history-card" onClick={() => viewPlan(h)}>
          <span className="history-date">{h.date}</span>
          <span className="history-preview">
            {(h.plan || "").slice(0, 80).replace(/[#*]/g, "")}...
          </span>
        </div>
      ))}
    </div>
  );
}
