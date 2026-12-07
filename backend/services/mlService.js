const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

async function recommend(mode, project, candidates, topK = 5) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const r = await fetch(`${ML_URL}/recommend/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project, candidates, top_k: topK }),
      signal: controller.signal,
    });
    if (!r.ok) throw new Error(`ML service error ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { recommend };
