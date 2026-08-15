const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const CONFIG_PATH = path.join(__dirname, "config.json");

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const defaultConfig = {
  adminPassword: process.env.ADMIN_PASSWORD || "admin123",
  defaultModel: process.env.DEFAULT_MODEL || "gemini-pro",
  providers: {
    demo: {
      enabled: true,
      baseUrl: "",
      apiKey: "",
      models: ["demo"]
    }
  },
  routes: {
    "demo": "demo"
  }
};

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  } catch {
    const examplePath = path.join(__dirname, "config.example.json");
    let initial = structuredClone(defaultConfig);
    try {
      initial = JSON.parse(fs.readFileSync(examplePath, "utf8"));
    } catch {}
    initial.adminPassword = process.env.ADMIN_PASSWORD || initial.adminPassword || "admin123";
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
}

let config = loadConfig();
const logs = [];

function addLog(message, level = "info") {
  logs.unshift({ time: new Date().toISOString(), level, message });
  if (logs.length > 300) logs.pop();
}

function publicConfig() {
  const providers = {};
  for (const [name, p] of Object.entries(config.providers || {})) {
    providers[name] = {
      enabled: !!p.enabled,
      baseUrl: p.baseUrl || "",
      models: p.models || [],
      hasApiKey: Boolean(p.apiKey)
    };
  }
  return {
    defaultModel: config.defaultModel,
    providers,
    routes: config.routes || {}
  };
}

function saveConfig() {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "AIClient2API", uptime: process.uptime() });
});

app.get("/api/config", (_req, res) => res.json(publicConfig()));

app.put("/api/config", (req, res) => {
  if (req.body.defaultModel) config.defaultModel = req.body.defaultModel;
  if (req.body.routes) config.routes = req.body.routes;
  saveConfig();
  addLog("Configuration updated", "success");
  res.json(publicConfig());
});

app.get("/api/providers", (_req, res) => res.json(publicConfig().providers));

app.post("/api/providers", (req, res) => {
  const { name, baseUrl, apiKey, models = [], enabled = true } = req.body || {};
  if (!name) return res.status(400).json({ error: "name is required" });
  config.providers[name] = { enabled, baseUrl: baseUrl || "", apiKey: apiKey || "", models };
  saveConfig();
  addLog(`Provider added: ${name}`, "success");
  res.status(201).json(publicConfig().providers[name]);
});

app.patch("/api/providers/:name", (req, res) => {
  const p = config.providers[req.params.name];
  if (!p) return res.status(404).json({ error: "provider not found" });
  Object.assign(p, req.body || {});
  saveConfig();
  addLog(`Provider updated: ${req.params.name}`, "success");
  res.json(publicConfig().providers[req.params.name]);
});

app.get("/api/logs", (_req, res) => res.json(logs));

function pickProvider(model) {
  const providerName = config.routes?.[model] || model;
  const provider = config.providers?.[providerName];
  if (provider?.enabled) return { name: providerName, provider };
  const fallback = Object.entries(config.providers || {}).find(([, p]) => p.enabled && p.baseUrl);
  return fallback ? { name: fallback[0], provider: fallback[1] } : null;
}

async function proxyOpenAI(req, res) {
  const body = req.body || {};
  const model = body.model || config.defaultModel;
  const selected = pickProvider(model);

  if (!selected) {
    return res.status(503).json({
      error: {
        message: "No enabled provider with a configured baseUrl. Add a provider in config.json.",
        type: "gateway_configuration_error"
      }
    });
  }

  const { name, provider } = selected;

  // Demo provider: lets the UI be tested without external credentials.
  if (name === "demo" || !provider.baseUrl) {
    const text = body.messages?.map(m => m.content).filter(Boolean).slice(-1)[0] || "Hello";
    addLog(`DEMO request model=${model}`, "success");
    return res.json({
      id: "chatcmpl_demo_" + Date.now(),
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [{
        index: 0,
        message: {
          role: "assistant",
          content: `Demo gateway response. Your message was: ${typeof text === "string" ? text : JSON.stringify(text)}`
        },
        finish_reason: "stop"
      }],
      usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 }
    });
  }

  // Generic OpenAI-compatible upstream.
  const upstream = provider.baseUrl.replace(/\/+$/, "") + "/v1/chat/completions";
  const headers = { "Content-Type": "application/json" };
  if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;

  addLog(`Proxy request -> ${name} -> ${model}`, "request");

  try {
    const upstreamResponse = await fetch(upstream, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });

    const text = await upstreamResponse.text();
    res.status(upstreamResponse.status);
    res.setHeader("Content-Type", upstreamResponse.headers.get("content-type") || "application/json");
    res.send(text);
    addLog(`Upstream ${name} returned HTTP ${upstreamResponse.status}`, upstreamResponse.ok ? "success" : "warn");
  } catch (err) {
    addLog(`Upstream ${name} error: ${err.message}`, "error");
    res.status(502).json({
      error: { message: `Upstream provider error: ${err.message}`, type: "upstream_error" }
    });
  }
}

app.post("/v1/chat/completions", proxyOpenAI);

app.get("/v1/models", (_req, res) => {
  const data = [];
  for (const [name, p] of Object.entries(config.providers || {})) {
    if (!p.enabled) continue;
    for (const model of p.models || []) data.push({ id: model, object: "model", owned_by: name });
  }
  if (!data.length) data.push({ id: "demo", object: "model", owned_by: "aiclient2api" });
  res.json({ object: "list", data });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});
app.listen(PORT, () => {
  addLog(`AIClient2API backend listening on :${PORT}`, "success");
  console.log(`AIClient2API running at http://localhost:${PORT}`);
});
