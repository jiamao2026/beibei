import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { saveToHistory } from "../api";
import ReactMarkdown from "react-markdown";

const TABS = ["食谱", "购物清单", "执行流程"];

export default function Result() {
  const loc = useLocation();
  const nav = useNavigate();
  const [tab, setTab] = useState(0);
  const [saved, setSaved] = useState(false);

  const content = loc.state?.content || "# 暂无方案\n请返回重新生成。";

  function handleSave() {
    saveToHistory(content);
    setSaved(true);
  }

  return (
    <div className="page result-page">
      <div className="result-header">
        <button className="btn-back" onClick={() => nav("/")}>
          ← 返回
        </button>
        <h2>你的本周备餐方案</h2>
        <button
          className={`btn-save ${saved ? "saved" : ""}`}
          onClick={handleSave}
        >
          {saved ? "已保存" : "保存"}
        </button>
      </div>

      <div className="tab-bar">
        {TABS.map((t, i) => (
          <button
            key={t}
            className={`tab ${i === tab ? "active" : ""}`}
            onClick={() => setTab(i)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="markdown-body">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>

      <button className="btn-primary" onClick={() => nav("/questions")}>
        重新生成一份方案 →
      </button>
    </div>
  );
}
