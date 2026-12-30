/* Shared helpers for the Ink Penguins static site. */
(function () {
  const CFG = window.INK_CONFIG || {};
  const API_BASE = (CFG.apiBase || "").replace(/\/$/, "");
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function api(path) {
    if (!API_BASE) return path;
    // Google Apps Script Web app: one /exec URL, routed with ?action=...
    if (/\/exec(\?|$)/.test(API_BASE) || CFG.apiMode === "gas") {
      const parts = String(path).split("?");
      const route = parts[0];
      const query = parts[1] || "";
      const actionMap = {
        "/api/whitelist": "submit",
        "/api/check": "check",
        "/api/stats": "stats",
        "/api/admin/entries": "adminEntries",
        "/api/admin/status": "adminStatus"
      };
      const action = actionMap[route] || route.replace(/^\//, "");
      const sep = API_BASE.indexOf("?") === -1 ? "?" : "&";
      return API_BASE + sep + "action=" + encodeURIComponent(action) + (query ? "&" + query : "");
    }
    return API_BASE + path;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function shortWallet(address) {
    const a = String(address || "");
    if (a.length < 12) return a;
    return a.slice(0, 6) + "…" + a.slice(-4);
  }

  function normalizeUsername(raw) {
    let value = String(raw || "").trim();
    value = value.replace(/^(https?:\/\/)?(www\.)?(x|twitter)\.com\//i, "");
    value = value.replace(/^@+/, "").split(/[/?#\s]/)[0];
    return value;
  }

  function validWallet(raw) {
    return /^0x[a-fA-F0-9]{40}$/.test(String(raw || "").trim());
  }

  function validUsername(raw) {
    return /^[A-Za-z0-9_]{1,15}$/.test(normalizeUsername(raw));
  }

  function taskLink(task) {
    const handle = CFG.xHandle || "Inkpenguins";
    const pinned = CFG.pinnedPostUrl || ("https://x.com/" + handle);
    const status = (pinned.match(/status\/(\d+)/) || [])[1];
    const intent = "https://x.com/intent/";
    if (task.id === "follow") return intent + "follow?screen_name=" + encodeURIComponent(handle);
    if (task.id === "like") return status ? intent + "like?tweet_id=" + status : pinned;
    if (task.id === "repost") return status ? intent + "retweet?tweet_id=" + status : pinned;
    if (task.id === "comment") {
      if (!status) return pinned;
      const text = "Waddling in with @ and @ — @ " + handle + " 🐧";
      return intent + "tweet?in_reply_to=" + status + "&text=" + encodeURIComponent(text);
    }
    return task.link || pinned;
  }

  // mobile nav
  const toggle = $(".nav-toggle");
  const links = $(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav-links a").forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));
  }

  // live entry count
  $$("[data-count]").forEach(async (el) => {
    try {
      const res = await fetch(api("/api/stats"));
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data.total === "number") el.textContent = data.total.toLocaleString();
    } catch (_) { /* leave the static number */ }
  });

  // footer year
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  window.Ink = {
    CFG, API_BASE, $, $$, api, escapeHtml, shortWallet, normalizeUsername,
    validWallet, validUsername, taskLink
  };
})();
