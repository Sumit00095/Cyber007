const express = require("express");

const router = express.Router();

// Normalize AI service base URL even if AI_SERVICE_URL includes /predict or /analyze-logs
const rawAiUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
const AI_SERVICE_BASE_URL = rawAiUrl
  .replace(/\/+(predict|analyze-logs)\/?$/, "")
  .replace(/\/+$/, "");

async function forwardToAiService(endpoint, payload, fallbackError) {
  const response = await fetch(`${AI_SERVICE_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const aiResult = await response.json();

  if (!response.ok) {
    const error = new Error(aiResult.detail || fallbackError);
    error.statusCode = response.status;
    throw error;
  }

  return aiResult;
}

// URL phishing detection endpoint
router.post("/predict", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string" || url.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid URL (at least 5 characters).",
      });
    }

    const aiResult = await forwardToAiService(
      "/predict",
      { url: url.trim() },
      "AI prediction failed."
    );

    res.json({
      success: true,
      data: aiResult,
    });
  } catch (error) {
    console.error("AI Service Error:", error.message);

    const status = error.statusCode || 503;
    res.status(status).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "AI service is unavailable. Please make sure Python AI service is running.",
    });
  }
});

// Security log analysis endpoint
router.post("/analyze-logs", async (req, res) => {
  try {
    const { logs } = req.body;

    if (!logs || typeof logs !== "string" || !logs.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide log data to analyze.",
      });
    }

    const aiResult = await forwardToAiService(
      "/analyze-logs",
      { logs },
      "Log analysis failed."
    );

    res.json({
      success: true,
      ...aiResult,
    });
  } catch (error) {
    console.error("AI Log Analyzer Error:", error.message);

    const status = error.statusCode || 503;
    res.status(status).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "AI service is unavailable. Please make sure Python AI service is running.",
    });
  }
});

module.exports = router;
