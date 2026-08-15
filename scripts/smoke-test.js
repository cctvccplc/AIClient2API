const base = process.env.BASE_URL || "http://localhost:3000";

(async () => {
  const health = await fetch(`${base}/api/health`);
  if (!health.ok) throw new Error(`Health failed: ${health.status}`);

  const models = await fetch(`${base}/v1/models`);
  if (!models.ok) throw new Error(`Models failed: ${models.status}`);

  const chat = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      model: "demo",
      messages: [{role: "user", content: "smoke test"}]
    })
  });
  if (!chat.ok) throw new Error(`Chat failed: ${chat.status}`);

  console.log("Smoke test passed.");
})();
