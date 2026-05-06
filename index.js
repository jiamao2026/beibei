import "dotenv/config";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { SYSTEM_PROMPT } from "./prompt.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// 静态文件：前端打包产物
app.use(express.static(join(__dirname, "public")));

function buildUserPrompt(answers) {
  return [
    `忌口/过敏源：${answers.allergies || "无"}`,
    `口味偏好：${answers.preference || "中西混合，不要太油腻"}`,
    `已有食材：${answers.ingredients || "无"}`,
    `已有调料：${answers.seasonings || "盐、生抽、料酒"}`,
    `已有工具：${Array.isArray(answers.tools) ? answers.tools.join("、") : (answers.tools || "电磁炉、炒锅、电饭煲、微波炉")}`,
    `已有分装容器：${answers.containers || "玻璃饭盒 × 2"}`,
    `厨艺水平：${answers.skill || "2"}/5`,
    `需要天数：${answers.days || "5"} 天午餐 + ${answers.days || "5"} 天晚餐`,
    `可接受二次加工时间：早上 ${answers.morningTime || "5"} 分钟，午餐 ${answers.lunchTime || "10"} 分钟以内`,
  ].join("\n");
}

app.post("/api/generate", async (req, res) => {
  const { answers } = req.body;

  if (!answers) {
    return res.status(400).json({ error: "请提供备餐需求信息" });
  }

  const userMessage = buildUserPrompt(answers);

  try {
    const response = await fetch("https://api.deepseek.com/anthropic/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ANTHROPIC_AUTH_TOKEN}`,
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "deepseek-v4-pro",
        max_tokens: 4096,
        messages: [
          { role: "user", content: `${SYSTEM_PROMPT}\n\n---\n\n${userMessage}` },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("API error:", err);
      return res.status(500).json({ error: "AI 生成失败", detail: err.slice(0, 200) });
    }

    const data = await response.json();
    const content = (data.content || [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");

    if (!content) {
      console.error("No text content from API, response keys:", Object.keys(data));
      return res.status(500).json({ error: "AI 返回格式异常，请稍后重试" });
    }

    res.json({ content });
  } catch (e) {
    console.error("Generate error:", e);
    res.status(500).json({ error: "服务异常，请稍后重试" });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// SPA fallback: 非 /api 的请求返回 index.html
app.get("*", (_req, res) => {
  res.sendFile(join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`备备已启动: http://localhost:${PORT}`);
});
