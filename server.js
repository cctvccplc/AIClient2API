const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const CONFIG_PATH = path.join(__dirname, "config.json");

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

function splitModels(value, fallback) {
  if (!value) return fallback;
  return value
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);
}

const defaultConfig = {
  adminPassword: process.env.ADMIN_PASSWORD || "admin123",

  defaultModel:
    process.env.DEFAULT_MODEL ||
    process.env.GEMINI_MODELS?.split(",")[0]?.trim() ||
    "gemini-2.5-flash",

  providers: {
    demo: {
      enabled: true,
      baseUrl: "",
      apiKey: "",
      models: ["demo"]
    },

    gemini: {
      enabled: Boolean(process.env.GEMINI_API_KEY),
      baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
      apiKey: process.env.GEMINI_API_KEY || "",
      models: splitModels(
        process.env.GEMINI_MODELS,
        ["gemini-2.5-flash"]
      )
    },

    openai: {
      enabled: Boolean(process.env.OPENAI_API_KEY),
      baseUrl: "https://api.openai.com",
      apiKey: process.env.OPENAI_API_KEY || "",
      models: splitModels(
        process.env.OPENAI_MODELS,
        ["gpt-4o-mini"]
      )
    },

    xai: {
      enabled: Boolean(process.env.XAI_API_KEY),
      baseUrl: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY || "",
      models: splitModels(
        process.env.XAI_MODELS,
        ["grok-3-mini"]
      )
    }
  },

  routes: {}
};

function loadConfig() {
  let initial;

  try {
    initial = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  } catch {
    initial = structuredClone(defaultConfig);
  }

  /*
   * Environment variables always override provider secrets.
   * This is important for Render because API keys should not
   * be stored in config.json or GitHub.
   */

  initial.adminPassword =
    process.env.ADMIN_PASSWORD ||
    initial.adminPassword ||
    "admin123";

  if (!initial.providers) {
    initial.providers = {};
  }

  // Gemini
  if (process.env.GEMINI_API_KEY) {
    initial.providers.gemini = {
      enabled: true,
      baseUrl:
        "https://generativelanguage.googleapis.com/v1beta/openai",
      apiKey: process.env.GEMINI_API_KEY,
      models: splitModels(
        process.env.GEMINI_MODELS,
        ["gemini-2.5-flash"]
      )
    };
  }

  // OpenAI
  if (process.env.OPENAI_API_KEY) {
    initial.providers.openai = {
      enabled: true,
      baseUrl: "https://api.openai.com",
      apiKey: process.env.OPENAI_API_KEY,
      models: splitModels(
        process.env.OPENAI_MODELS,
        ["gpt-4o-mini"]
      )
    };
  }

  // xAI / Grok
  if (process.env.XAI_API_KEY) {
    initial.providers.xai = {
      enabled: true,
      baseUrl: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY,
      models: splitModels(
        process.env.XAI_MODELS,
        ["grok-3-mini"]
      )
    };
  }

  // Default model
  initial.defaultModel =
    process.env.DEFAULT_MODEL ||
    initial.defaultModel ||
    initial.providers.gemini?.models?.[0] ||
    "demo";

  return initial;
}

let config = loadConfig();

const logs = [];

function addLog(message, level = "info") {
  logs.unshift({
    time: new Date().toISOString(),
    level,
    message
  });

  if (logs.length > 300) {
    logs.pop();
  }

  console.log(`[${level}] ${message}`);
}

function publicConfig() {
  const providers = {};

  for (const [name, p] of Object.entries(config.providers || {})) {
    providers[name] = {
      enabled: Boolean(p.enabled),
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
  /*
   * Don't save environment-provided secrets into config.json.
   * Only save normal configuration.
   */
  const safeConfig = structuredClone(config);

  for (const provider of Object.values(safeConfig.providers || {})) {
    if (provider.apiKey) {
      provider.apiKey = "";
    }
  }

  fs.writeFileSync(
    CONFIG_PATH,
    JSON.stringify(safeConfig, null, 2)
  );
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "AIClient2API",
    uptime: process.uptime()
  });
});

app.get("/api/config", (_req, res) => {
  res.json(publicConfig());
});

app.put("/api/config", (req, res) => {
  if (req.body.defaultModel) {
    config.defaultModel = req.body.defaultModel;
  }

  if (req.body.routes) {
    config.routes = req.body.routes;
  }

  saveConfig();

  addLog("Configuration updated", "success");

  res.json(publicConfig());
});

app.get("/api/providers", (_req, res) => {
  res.json(publicConfig().providers);
});

app.post("/api/providers", (req, res) => {
  const {
    name,
    baseUrl,
    apiKey,
    models = [],
    enabled = true
  } = req.body || {};

  if (!name) {
    return res.status(400).json({
      error: "name is required"
    });
  }

  config.providers[name] = {
    enabled,
    baseUrl: baseUrl || "",
    apiKey: apiKey || "",
    models
  };

  saveConfig();

  addLog(`Provider added: ${name}`, "success");

  res.status(201).json(
    publicConfig().providers[name]
  );
});

app.patch("/api/providers/:name", (req, res) => {
  const p = config.providers[req.params.name];

  if (!p) {
    return res.status(404).json({
      error: "provider not found"
    });
  }

  /*
   * Don't accidentally replace an environment API key
   * with an empty value from the UI.
   */
  const updates = { ...(req.body || {}) };

  if (
    updates.apiKey === "" &&
    process.env[`${req.params.name.toUpperCase()}_API_KEY`]
  ) {
    delete updates.apiKey;
  }

  Object.assign(p, updates);

  saveConfig();

  addLog(
    `Provider updated: ${req.params.name}`,
    "success"
  );

  res.json(
    publicConfig().providers[req.params.name]
  );
});

app.get("/api/logs", (_req, res) => {
  res.json(logs);
});

function pickProvider(model) {
  // Explicit model -> route
  const routedProviderName =
    config.routes?.[model];

  if (routedProviderName) {
    const routed =
      config.providers?.[routedProviderName];

    if (routed?.enabled) {
      return {
        name: routedProviderName,
        provider: routed
      };
    }
  }

  // Search provider that owns requested model
  for (const [name, provider] of Object.entries(
    config.providers || {}
  )) {
    if (!provider.enabled) continue;

    if (
      Array.isArray(provider.models) &&
      provider.models.includes(model)
    ) {
      return {
        name,
        provider
      };
    }
  }

  // If requested model doesn't match,
  // use default model's provider.
  const defaultModel = config.defaultModel;

  for (const [name, provider] of Object.entries(
    config.providers || {}
  )) {
    if (!provider.enabled) continue;

    if (
      provider.models?.includes(defaultModel)
    ) {
      return {
        name,
        provider
      };
    }
  }

  // Last fallback: any enabled provider
  const fallback = Object.entries(
    config.providers || {}
  ).find(([, p]) => p.enabled);

  return fallback
    ? {
        name: fallback[0],
        provider: fallback[1]
      }
    : null;
}

function getUpstreamUrl(provider) {
  const base =
    (provider.baseUrl || "").replace(/\/+$/, "");

  if (!base) return null;

  if (
    base.endsWith("/v1") ||
    base.endsWith("/openai")
  ) {
    return `${base}/chat/completions`;
  }

  return `${base}/v1/chat/completions`;
}

async function proxyOpenAI(req, res) {
  const body = req.body || {};

  const requestedModel =
    body.model ||
    config.defaultModel;

  const selected =
    pickProvider(requestedModel);

  if (!selected) {
    return res.status(503).json({
      error: {
        message:
          "No enabled AI provider is configured.",
        type:
          "gateway_configuration_error"
      }
    });
  }

  const {
    name,
    provider
  } = selected;

  /*
   * DEMO MODE
   */
  if (
    name === "demo" ||
    !provider.baseUrl
  ) {
    const text =
      body.messages
        ?.map(m => m.content)
        .filter(Boolean)
        .slice(-1)[0] ||
      "Hello";

    addLog(
      `DEMO request model=${requestedModel}`,
      "success"
    );

    return res.json({
      id:
        "chatcmpl_demo_" +
        Date.now(),

      object: "chat.completion",

      created:
        Math.floor(Date.now() / 1000),

      model: requestedModel,

      choices: [
        {
          index: 0,

          message: {
            role: "assistant",

            content:
              `Demo gateway response. Your message was: ${
                typeof text === "string"
                  ? text
                  : JSON.stringify(text)
              }`
          },

          finish_reason: "stop"
        }
      ],

      usage: {
        prompt_tokens: 10,
        completion_tokens: 20,
        total_tokens: 30
      }
    });
  }

  const upstream =
    getUpstreamUrl(provider);

  if (!upstream) {
    return res.status(503).json({
      error: {
        message:
          `Provider ${name} has no baseUrl.`,
        type:
          "provider_configuration_error"
      }
    });
  }

  const headers = {
    "Content-Type":
      "application/json"
  };

  if (provider.apiKey) {
    headers.Authorization =
      `Bearer ${provider.apiKey}`;
  }

  /*
   * If the requested model belongs to
   * another provider, replace it with
   * this provider's first configured model.
   */
  let upstreamModel =
    requestedModel;

  if (
    !provider.models?.includes(
      requestedModel
    )
  ) {
    upstreamModel =
      provider.models?.[0] ||
      requestedModel;
  }

  const upstreamBody = {
    ...body,
    model: upstreamModel
  };

  addLog(
    `Proxy request -> ${name} -> ${upstreamModel}`,
    "request"
  );

  try {
    const upstreamResponse =
      await fetch(upstream, {
        method: "POST",
        headers,
        body: JSON.stringify(
          upstreamBody
        )
      });

    const text =
      await upstreamResponse.text();

    res.status(
      upstreamResponse.status
    );

    res.setHeader(
      "Content-Type",
      upstreamResponse.headers.get(
        "content-type"
      ) ||
        "application/json"
    );

    res.send(text);

    addLog(
      `Upstream ${name} returned HTTP ${upstreamResponse.status}`,
      upstreamResponse.ok
        ? "success"
        : "warn"
    );
  } catch (err) {
    addLog(
      `Upstream ${name} error: ${err.message}`,
      "error"
    );

    res.status(502).json({
      error: {
        message:
          `Upstream provider error: ${err.message}`,
        type:
          "upstream_error"
      }
    });
  }
}

app.post(
  "/v1/chat/completions",
  proxyOpenAI
);

app.get("/v1/models", (_req, res) => {
  const data = [];

  for (
    const [name, provider]
    of Object.entries(
      config.providers || {}
    )
  ) {
    if (!provider.enabled) continue;

    for (
      const model
      of provider.models || []
    ) {
      data.push({
        id: model,
        object: "model",
        owned_by: name
      });
    }
  }

  if (!data.length) {
    data.push({
      id: "demo",
      object: "model",
      owned_by: "aiclient2api"
    });
  }

  res.json({
    object: "list",
    data
  });
});

app.use((req, res) => {
  res.sendFile(
    path.join(
      __dirname,
      "public/index.html"
    )
  );
});

app.listen(PORT, () => {
  addLog(
    `AIClient2API backend listening on :${PORT}`,
    "success"
  );

  console.log(
    `AIClient2API running at http://localhost:${PORT}`
  );
});