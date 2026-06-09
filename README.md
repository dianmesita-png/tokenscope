# 🔭 TokenScope

Client-side LLM token & cost estimator for OpenAI / Anthropic-compatible APIs (including Xiaomi MiMo).

- **Token estimator** — paste a prompt, get an instant token-count estimate (char/word hybrid heuristic).
- **Cost calculator** — compare per-request and per-1,000-request cost across MiMo, OpenAI, Anthropic, DeepSeek.
- **Prompt templates** — save reusable prompts with `{{variables}}`, persisted in localStorage.

Zero backend. No analytics. Nothing leaves your browser.

## Run locally
```bash
python3 -m http.server 8899
# open http://localhost:8899
```

## Stack
Pure vanilla JS + CSS, no build step. Deployable to any static host (GitHub Pages, Netlify, etc.).

## License
MIT
