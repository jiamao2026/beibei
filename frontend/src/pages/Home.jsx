import { useNavigate } from "react-router-dom";

const EXAMPLES = [
  {
    name: "轻中式",
    desc: "5 天 10 顿，少油少盐，家的味道",
    time: "2h",
    kcal: "580",
    icon: "🥢",
  },
  {
    name: "轻西式",
    desc: "意面牛排沙拉，换换口味",
    time: "1.5h",
    kcal: "620",
    icon: "🍝",
  },
  {
    name: "混合",
    desc: "中西轮换，每天不重样",
    time: "2h",
    kcal: "590",
    icon: "🍱",
  },
  {
    name: "快手",
    desc: "1 小时搞定，适合忙周末",
    time: "1h",
    kcal: "550",
    icon: "⚡",
  },
];

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="page home-page">
      <header className="home-header">
        <h1>备备</h1>
        <p className="sub">看看别人这周吃什么</p>
      </header>

      <div className="example-list">
        {EXAMPLES.map((e) => (
          <div key={e.name} className="example-card">
            <span className="example-icon">{e.icon}</span>
            <div>
              <strong>{e.name}</strong>
              <p>{e.desc}</p>
              <span className="meta">
                {e.time} · ~{e.kcal}kcal/餐
              </span>
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn-primary"
        onClick={() => nav("/questions")}
      >
        按我的条件生成一份方案 →
      </button>

      <button
        className="btn-ghost"
        onClick={() => nav("/history")}
      >
        查看历史方案
      </button>
    </div>
  );
}
