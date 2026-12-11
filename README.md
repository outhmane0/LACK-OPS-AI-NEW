# BLACK SECURITY AI 2.0

Responsive iPhone-first React/Vite web app with an Express API and the NOT NORMAL assistant interface.

## Run locally

```bash
npm install
npm run build
npm start
```

## Render deployment

- Runtime: Node
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Optional environment variables:
  - `OPENAI_API_KEY` — required to activate real AI chat; keep it private in Render Environment, never in frontend code.
  - `OPENAI_MODEL` — optional, defaults to `gpt-4.1-mini`.
  - `NASA_FIRMS_MAP_KEY` — optional, enables the NASA FIRMS feed.

The AI chat sends user prompts and recent chat history to the configured AI provider. Do not enter sensitive personal information. API usage may be billed separately by the provider.

## Included public data feeds

- USGS earthquake feed
- GDACS disaster RSS
- Open-Meteo weather endpoint
- CelesTrak public station orbital elements
- GDELT public news feed
- NASA FIRMS endpoint (requires key)

OSINT opens a public web search. Cyber Security is defensive guidance, not an active scanner. The map graphic is a visual overview, not a live geospatial map. No private cameras, private accounts, or restricted systems are accessed.

## iPhone installation

Deploy the app to an HTTPS host, open its URL in Safari, tap Share → Add to Home Screen, enable Open as Web App if offered, then tap Add.
