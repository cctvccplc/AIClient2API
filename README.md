











╭━━━╮          ╭━━━╮          ╭━━━╮
       ┃ 🚀 ┃          ┃ ✨ ┃          ┃ 💫 ┃
       ╰━━━╯          ╰━━━╯          ╰━━━╯
          \             │             /
           \            │            /
            ▼           ▼           ▼
        ⚡ [ AIClient2API Gateway Running ] ⚡
         -----------------------------------
         🌐 Live URL: aiclient2api-to7s.onrender.com
         🚀 Status: Online & Ready!









# AIClient2API — GitHub Ready Full-Stack Starter

A self-hosted AI gateway starter with a web control panel and an OpenAI-compatible API endpoint.

> **Important:** This repository is a generic gateway starter. It does not automatically implement private/proprietary OAuth, TLS fingerprinting, account automation, or provider-specific bypass mechanisms for Gemini, Claude, Grok, Kiro, etc. Use each provider according to its official API and Terms of Service.

## Features

- Responsive management dashboard
- Provider pool management
- Model routing UI
- OpenAI-compatible `POST /v1/chat/completions`
- OpenAI-compatible `GET /v1/models`
- Demo provider for local testing
- Generic OpenAI-compatible upstream proxy
- Health endpoint
- Request logs
- Docker / Docker Compose
- `.gitignore` configured to keep credentials out of Git
- Runtime `config.json` is generated locally and is **not committed**

## 1. GitHub

Create a repository named `AIClient2API`, then:

```bash
git clone https://github.com/YOUR_USERNAME/AIClient2API.git
cd AIClient2API
```

Copy this project into the cloned repository.

Then:

```bash
git add .
git commit -m "Initial GitHub-ready AIClient2API gateway"
git branch -M main
git push -u origin main
```

## 2. Local setup

Requires Node.js 20+.

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## 3. Demo API test

```bash
curl http://localhost:3000/v1/models
```

Chat completion:

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "demo",
    "messages": [
      {"role":"user","content":"Hello from GitHub"}
    ]
  }'
```

## 4. Configure a real OpenAI-compatible provider

The first server start creates `config.json` from `config.example.json`.

Edit the local `config.json`:

```json
{
  "defaultModel": "my-model",
  "providers": {
    "my-provider": {
      "enabled": true,
      "baseUrl": "https://your-provider.example",
      "apiKey": "YOUR_API_KEY",
      "models": ["my-model"]
    }
  },
  "routes": {
    "my-model": "my-provider"
  }
}
```

Restart:

```bash
npm start
```

### Security

Never commit real API keys.

The repository ignores:

```text
.env
config.json
credentials/
secrets/
*.pem
*.key
```

For production, prefer environment variables or a proper secret manager instead of putting secrets in files.

## 5. Docker

```bash
docker compose up -d --build
```

Open:

```text
http://localhost:3000
```

## 6. API architecture

```text
Client / App
     |
     | OpenAI-compatible API
     v
AIClient2API
     |
     +--> Model Router
     |
     +--> Provider Pool
     |
     +--> OpenAI-compatible upstream
```

## License

The original AIClient2API project described by the supplied README uses GPL v3. This starter's exact licensing should be reviewed before publishing it as a derivative work; add the appropriate LICENSE file and attribution required by the source project you are using.
