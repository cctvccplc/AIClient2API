A self-hosted AI gateway starter with a web control panel and an OpenAI-compatible API endpoint.

Important: This repository is a generic gateway starter. It does not automatically implement private/proprietary OAuth, TLS fingerprinting, account automation, or provider-specific bypass mechanisms for Gemini, Claude, Grok, Kiro, etc. Use each provider according to its official API and Terms of Service.

Features



Responsive management dashboard

Provider pool management

Model routing UI

OpenAI-compatible POST /v1/chat/completions

OpenAI-compatible GET /v1/models

Demo provider for local testing

Generic OpenAI-compatible upstream proxy

Health endpoint

Request logs

Docker / Docker Compose

.gitignore configured to keep credentials out of Git

Runtime config.json is generated locally and is not committed

1. GitHub



Create a repository named AIClient2API, then:

git clone https://github.com/YOUR_USERNAME/AIClient2API.gitcd AIClient2API



Copy this project into the cloned repository.

Then:

git add .

git commit -m "Initial GitHub-ready AIClient2API gateway"

git branch -M main

git push -u origin main



2. Local setup



Requires Node.js 20+.

npm install

npm start



Open:

http://localhost:3000



3. Demo API test



curl http://localhost:3000/v1/models



Chat completion:

curl http://localhost:3000/v1/chat/completions \

-H "Content-Type: application/json" \

-d '{ "model": "demo", "messages": [ {"role":"user","content":"Hello from GitHub"} ] }'



4. Configure a real OpenAI-compatible provider



The first server start creates config.json from config.example.json.

Edit the local config.json:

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



Restart:

npm start



Security



Never commit real API keys.

The repository ignores:

.env

config.json

credentials/

secrets/

*.pem

*.key



For production, prefer environment variables or a proper secret manager instead of putting secrets in files.

5. Docker



docker compose up -d --build



Open:

http://localhost:3000



6. API architecture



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



License



The original AIClient2API project described by the supplied README uses GPL v3. This starter's exact licensing should be reviewed before publishing it as a derivative work; add the appropriate LICENSE file and attribution required by the source project you are using.

REDME.MD TA SUNODO KORE LIKHE DAO 

AIClient2API — GitHub Ready Full-Stack Starter
Self-hosted AI gateway starter with a web control panel and an OpenAI-compatible API endpoint.

⚠️ Important Disclaimer
This repository is a generic gateway starter. It does not automatically implement private/proprietary OAuth, TLS fingerprinting, account automation, or provider-specific bypass mechanisms for Gemini, Claude, Grok, Kiro, etc. Please use each provider strictly according to its official API documentation and Terms of Service.

✨ Features
Responsive management dashboard

Provider pool management

Model routing UI

OpenAI-compatible POST /v1/chat/completions

OpenAI-compatible GET /v1/models

Demo provider for local testing

Generic OpenAI-compatible upstream proxy

Health endpoint & request logs

Docker & Docker Compose support

Pre-configured .gitignore to keep credentials out of Git

Runtime config.json generated locally (ignored by Git)

🚀 Getting Started
1. GitHub Setup
Create a repository named AIClient2API on GitHub, then run the following commands in your terminal:

Bash
git clone https://github.com/YOUR_USERNAME/AIClient2API.git
cd AIClient2API
# Copy the project files into this cloned repository directory
git add .
git commit -m "Initial GitHub-ready AIClient2API gateway"
git branch -M main
git push -u origin main
2. Local Setup
Requires Node.js 20+

Bash
npm install
npm start
Dashboard URL: http://localhost:3000

3. Demo API Testing
Test the models endpoint:

Bash
curl http://localhost:3000/v1/models
Test chat completion with the demo model:

Bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "demo",
    "messages": [
      {"role": "user", "content": "Hello from GitHub"}
    ]
  }'
⚙️ Configuring a Real OpenAI-Compatible Provider
The first time you start the server, it automatically generates a local config.json file from config.example.json.

Edit your local config.json:

JSON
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
Restart your server:

Bash
npm start
🔒 Security Best Practices
Never commit real API keys to version control.

The repository automatically ignores:

.env

config.json

credentials/

secrets/

*.pem

*.key

For production deployments, prefer using environment variables or a secure secret manager instead of configuration files.

🐳 Docker Deployment
To run the application using Docker Compose:

Bash
docker compose up -d --build
Dashboard URL: http://localhost:3000

📐 API Architecture
Plaintext
Client / App
     │
     │  OpenAI-compatible API
     ▼
AIClient2API
     ├──► Model Router
     ├──► Provider Pool
     └──► OpenAI-compatible upstream
📝 License
The original AIClient2API project described by the supplied README uses GPL v3. Review this starter's exact licensing terms before publishing it as a derivative work. Ensure you add the appropriate LICENSE file and required attributions for the source project you are using.




Gemini is AI and can make mistakes.
