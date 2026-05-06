import { useState } from "react";
import { useNavigate } from "react-router-dom";

const QUESTIONS = [
  {
    key: "allergies",
    label: "你有什么忌口或过敏源？",
    type: "select",
    options: ["无", "辣椒/辣", "海鲜", "坚果", "乳制品", "花生", "鸡蛋"],
    multi: true,
  },
  {
    key: "preference",
    label: "口味偏好？",
    type: "single",
    options: ["中西混合", "偏中式", "偏西式", "偏日韩", "清淡为主"],
  },
  {
    key: "ingredients",
    label: "家里已有哪些食材？（没有可跳过）",
    type: "text",
    placeholder: "如：鸡蛋 × 6，西兰花 1 颗，牛肉 300g...",
  },
  {
    key: "tools",
    label: "有哪些厨房工具/电器？",
    type: "select",
    options: ["电磁炉", "燃气灶", "炒锅", "汤锅", "电饭煲", "微波炉", "烤箱", "空气炸锅", "蒸锅", "洗碗机"],
    multi: true,
  },
  {
    key: "containers",
    label: "有哪些分装容器？",
    type: "text",
    placeholder: "如：玻璃饭盒 × 3（800ml），塑料饭盒 × 2...",
  },
];

export default function Questions() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const q = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  function setAnswer(val) {
    setAnswers((prev) => ({ ...prev, [q.key]: val }));
  }

  function next() {
    if (isLast) return submit();
    setStep((s) => s + 1);
  }

  function prev() {
    if (step === 0) nav("/");
    else setStep((s) => s - 1);
  }

  async function submit() {
    setLoading(true);
    setError("");
    try {
      const { generatePlan } = await import("../api");
      const result = await generatePlan(answers);
      nav("/result", { state: { content: result.content, answers } });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function renderInput() {
    if (q.type === "text") {
      return (
        <textarea
          className="text-input"
          placeholder={q.placeholder}
          value={answers[q.key] || ""}
          onChange={(e) => setAnswer(e.target.value)}
          rows={3}
          autoFocus
        />
      );
    }

    if (q.type === "select" && q.multi) {
      const selected = answers[q.key] || [];
      return (
        <div className="option-group">
          {q.options.map((opt) => {
            const active = selected.includes(opt);
            return (
              <button
                key={opt}
                className={`chip ${active ? "active" : ""}`}
                onClick={() =>
                  setAnswer(
                    active ? selected.filter((o) => o !== opt) : [...selected, opt]
                  )
                }
              >
                {opt}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="option-group">
        {q.options.map((opt) => (
          <button
            key={opt}
            className={`chip ${answers[q.key] === opt ? "active" : ""}`}
            onClick={() => setAnswer(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="page question-page">
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
        />
      </div>

      <button className="btn-back" onClick={prev}>
        ← 返回
      </button>

      <div className="question-wrap">
        <span className="step-label">
          第 {step + 1}/{QUESTIONS.length} 题
        </span>
        <h2>{q.label}</h2>
        <div className="input-area">{renderInput()}</div>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <button
        className="btn-primary"
        onClick={next}
        disabled={loading}
      >
        {loading ? "正在生成方案..." : isLast ? "生成我的备餐方案 →" : "下一题 →"}
      </button>
    </div>
  );
}
