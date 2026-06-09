/* TokenScope app logic — vanilla JS, no dependencies. */
(function () {
  "use strict";

  // ---- Token estimation heuristic ----
  // ~4 chars/token for English, with adjustment for whitespace & punctuation density.
  function estimateTokens(text) {
    if (!text) return 0;
    const chars = text.length;
    const words = (text.trim().match(/\S+/g) || []).length;
    // Blend char-based (chars/4) and word-based (words*1.33) estimates.
    const charEst = chars / 4;
    const wordEst = words * 1.33;
    return Math.max(0, Math.round((charEst + wordEst) / 2));
  }

  function countWords(text) {
    return (text.trim().match(/\S+/g) || []).length;
  }

  function fmtUSD(n, digits) {
    return "$" + n.toFixed(digits == null ? 6 : digits);
  }

  // ---- DOM refs ----
  const $ = (id) => document.getElementById(id);
  const inputText = $("inputText");
  const charCount = $("charCount");
  const wordCount = $("wordCount");
  const tokenCount = $("tokenCount");
  const modelSelect = $("modelSelect");
  const outputTokens = $("outputTokens");
  const inputCost = $("inputCost");
  const outputCost = $("outputCost");
  const totalCost = $("totalCost");
  const bulkCost = $("bulkCost");
  const modelHint = $("modelHint");

  // ---- Populate model dropdown (grouped by provider) ----
  function populateModels() {
    const groups = {};
    MODELS.forEach((m) => {
      (groups[m.provider] = groups[m.provider] || []).push(m);
    });
    Object.keys(groups).forEach((provider) => {
      const og = document.createElement("optgroup");
      og.label = provider;
      groups[provider].forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.label;
        og.appendChild(opt);
      });
      modelSelect.appendChild(og);
    });
  }

  function currentModel() {
    return MODELS.find((m) => m.id === modelSelect.value) || MODELS[0];
  }

  // ---- Recalculate everything ----
  function recalc() {
    const text = inputText.value;
    const inTokens = estimateTokens(text);
    charCount.textContent = text.length.toLocaleString();
    wordCount.textContent = countWords(text).toLocaleString();
    tokenCount.textContent = inTokens.toLocaleString();

    const model = currentModel();
    const outTokens = parseInt(outputTokens.value, 10) || 0;
    const inC = (inTokens / 1e6) * model.inputPer1M;
    const outC = (outTokens / 1e6) * model.outputPer1M;
    const total = inC + outC;

    inputCost.textContent = fmtUSD(inC);
    outputCost.textContent = fmtUSD(outC);
    totalCost.textContent = fmtUSD(total);
    bulkCost.textContent = fmtUSD(total * 1000, 2);

    modelHint.textContent =
      "Context " + model.ctx + " · $" + model.inputPer1M + "/1M in · $" +
      model.outputPer1M + "/1M out" + (model.note ? " · " + model.note : "");
  }

  // ---- Templates (localStorage) ----
  const TPL_KEY = "tokenscope.templates";
  function loadTpls() {
    try { return JSON.parse(localStorage.getItem(TPL_KEY)) || []; }
    catch { return []; }
  }
  function saveTpls(tpls) {
    localStorage.setItem(TPL_KEY, JSON.stringify(tpls));
  }
  function renderTpls() {
    const list = $("tplList");
    const tpls = loadTpls();
    list.innerHTML = "";
    if (!tpls.length) {
      list.innerHTML = '<p class="empty">No templates yet. Create one to get started.</p>';
      return;
    }
    tpls.forEach((t, i) => {
      const el = document.createElement("div");
      el.className = "tpl-item";
      el.innerHTML =
        '<input class="tpl-title" value="' + escapeAttr(t.title) + '" data-i="' + i + '" />' +
        '<textarea class="tpl-body" rows="4" data-i="' + i + '">' + escapeHtml(t.body) + "</textarea>" +
        '<div class="tpl-actions">' +
        '<button class="ghost-btn use-tpl" data-i="' + i + '">Use in estimator</button>' +
        '<button class="ghost-btn copy-tpl" data-i="' + i + '">Copy</button>' +
        '<button class="danger-btn del-tpl" data-i="' + i + '">Delete</button>' +
        "</div>";
      list.appendChild(el);
    });
  }
  function escapeHtml(s) { return (s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
  function escapeAttr(s) { return (s || "").replace(/"/g, "&quot;"); }

  // ---- Theme ----
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    $("themeToggle").textContent = t === "dark" ? "☀️" : "🌙";
    localStorage.setItem("tokenscope.theme", t);
  }

  // ---- Event wiring ----
  function init() {
    populateModels();
    recalc();
    renderTpls();
    applyTheme(localStorage.getItem("tokenscope.theme") || "light");

    inputText.addEventListener("input", recalc);
    modelSelect.addEventListener("change", recalc);
    outputTokens.addEventListener("input", recalc);

    $("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    // Tabs
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        $(tab.dataset.tab).classList.add("active");
      });
    });

    // New template
    $("newTpl").addEventListener("click", () => {
      const tpls = loadTpls();
      tpls.unshift({ title: "Untitled template", body: "" });
      saveTpls(tpls);
      renderTpls();
    });

    // Delegated template actions
    $("tplList").addEventListener("click", (e) => {
      const i = e.target.dataset.i;
      if (i == null) return;
      const tpls = loadTpls();
      if (e.target.classList.contains("del-tpl")) {
        tpls.splice(i, 1); saveTpls(tpls); renderTpls();
      } else if (e.target.classList.contains("use-tpl")) {
        inputText.value = tpls[i].body;
        document.querySelector('.tab[data-tab="estimator"]').click();
        recalc();
      } else if (e.target.classList.contains("copy-tpl")) {
        navigator.clipboard.writeText(tpls[i].body);
        e.target.textContent = "Copied!";
        setTimeout(() => (e.target.textContent = "Copy"), 1200);
      }
    });
    $("tplList").addEventListener("input", (e) => {
      const i = e.target.dataset.i;
      if (i == null) return;
      const tpls = loadTpls();
      if (e.target.classList.contains("tpl-title")) tpls[i].title = e.target.value;
      if (e.target.classList.contains("tpl-body")) tpls[i].body = e.target.value;
      saveTpls(tpls);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
