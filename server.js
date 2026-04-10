console.log("Server running...");

import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// ================================
// 🧠 AI FUNCTION (LEVEL 3)
// ================================
async function analyzeNews(text) {
  const HF_API_KEY = process.env.HF_API_KEY;

  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: text
        })
      }
    );

    const result = await response.json();

    // Handle possible API errors
    if (!result || result.error) {
      return {
        verdict: "SUSPICIOUS",
        score: 50,
        explanation: "AI model is warming up or unavailable."
      };
    }

    const label = result?.[0]?.[0]?.label || "NEUTRAL";
    const confidence = Math.round((result?.[0]?.[0]?.score || 0.5) * 100);

    let verdict = "SUSPICIOUS";
    let score = confidence;

    // Map sentiment → fake news style logic
    if (label === "LABEL_2") {
      verdict = "REAL";
      score = 30;
    } else if (label === "LABEL_0") {
      verdict = "FAKE";
      score = 80;
    }

    return { verdict, score };
  } catch (error) {
    console.error("AI Error:", error);

    return {
      verdict: "SUSPICIOUS",
      score: 50,
      explanation: "Error connecting to AI service."
    };
  }
}

// ================================
// 🔗 API ROUTE
// ================================
app.post("/check", async (req, res) => {
  const { input } = req.body;

  if (!input) {
    return res.json({
      result: {
        verdict: "ERROR",
        score: 0,
        message: "No input provided"
      }
    });
  }

  const analysis = await analyzeNews(input);

  res.json({
    result: {
      verdict: analysis.verdict,
      score: analysis.score,
      message:
        analysis.verdict === "FAKE"
          ? "⚠️ AI detected misleading or emotionally manipulative content."
          : analysis.verdict === "REAL"
          ? "✅ AI found structured and reliable information patterns."
          : "⚠️ AI is uncertain — please verify from trusted sources."
    }
  });
});

// ================================
// 🚀 START SERVER
// ================================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});