/* TokenScope pricing data — USD per 1M tokens.
 * Sources: provider public pricing pages (approximate, update as needed).
 * Structure: { id, label, provider, inputPer1M, outputPer1M, ctx, note }
 */
const MODELS = [
  // Xiaomi MiMo (OpenAI-compatible)
  { id: "mimo-v2.5-pro", label: "MiMo v2.5 Pro", provider: "Xiaomi MiMo", inputPer1M: 0.30, outputPer1M: 1.20, ctx: "1M", note: "Flagship, function-call + web search" },
  { id: "mimo-v2.5", label: "MiMo v2.5 (Omni)", provider: "Xiaomi MiMo", inputPer1M: 0.30, outputPer1M: 1.20, ctx: "1M", note: "Full-modal understanding" },
  { id: "mimo-v2-flash", label: "MiMo v2 Flash", provider: "Xiaomi MiMo", inputPer1M: 0.10, outputPer1M: 0.40, ctx: "256K", note: "Fast & cheap" },

  // OpenAI
  { id: "gpt-4o", label: "GPT-4o", provider: "OpenAI", inputPer1M: 2.50, outputPer1M: 10.00, ctx: "128K", note: "" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", provider: "OpenAI", inputPer1M: 0.15, outputPer1M: 0.60, ctx: "128K", note: "" },

  // Anthropic
  { id: "claude-sonnet", label: "Claude Sonnet", provider: "Anthropic", inputPer1M: 3.00, outputPer1M: 15.00, ctx: "200K", note: "" },
  { id: "claude-haiku", label: "Claude Haiku", provider: "Anthropic", inputPer1M: 0.80, outputPer1M: 4.00, ctx: "200K", note: "" },

  // DeepSeek
  { id: "deepseek-chat", label: "DeepSeek Chat", provider: "DeepSeek", inputPer1M: 0.27, outputPer1M: 1.10, ctx: "64K", note: "" },
];
