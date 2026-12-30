(function () {
  const { CFG, $, api, escapeHtml, normalizeUsername, validWallet, validUsername } = window.Ink;
  const form = $("#checkForm");
  const input = $("#query");
  const wrap = $("#queryWrap");
  const msg = $("#checkMsg");
  const result = $("#result");
  const btn = $("#checkBtn");

  const STATUS_LABEL = {
    pending: "Under review",
    whitelisted: "Whitelisted",
    rejected: "Not selected"
  };

  function setMsg(text) { msg.textContent = text || ""; }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (_) { return ""; }
  }

  function renderFound(entry) {
    const status = entry.status || "pending";
    const label = STATUS_LABEL[status] || "Under review";
    const taskCount = Array.isArray(entry.tasks) ? entry.tasks.length : 0;
    const totalTasks = (CFG.tasks || []).length || 4;
    result.className = "result show found";
    result.innerHTML = `
      <h3>You’re on the list.</h3>
      <p>Entry <b>${escapeHtml(entry.id || "—")}</b> is saved. Keep this page bookmarked and watch @${escapeHtml(CFG.xHandle || "Inkpenguins")} for announcements.</p>
      <span class="status ${escapeHtml(status)}">${escapeHtml(label)}</span>
      <dl>
        <dt>X</dt><dd>@${escapeHtml(entry.username || "")}</dd>
        <dt>Wallet</dt><dd class="mono">${escapeHtml(entry.wallet || "")}</dd>
        <dt>Quests</dt><dd>${taskCount} / ${totalTasks} complete</dd>
        <dt>Entered</dt><dd>${escapeHtml(formatDate(entry.createdAt))}</dd>
      </dl>
      <div class="result-actions">
        <a class="btn small" href="https://x.com/${encodeURIComponent(CFG.xHandle || "Inkpenguins")}" target="_blank" rel="noopener">Follow on X ↗</a>
        <a class="btn small" href="/">Back to home</a>
      </div>`;
  }

  function renderMissing(query, kind) {
    result.className = "result show missing";
    result.innerHTML = `
      <h3>No entry found.</h3>
      <p>We couldn’t find <b>${escapeHtml(query)}</b> on the whitelist${kind === "wallet" ? " for that wallet" : " for that X username"}. If you haven’t entered yet, it only takes a minute.</p>
      <div class="result-actions">
        <a class="btn small primary" href="/whitelist">Join the whitelist →</a>
        <a class="btn small" href="/checker">Check another</a>
      </div>`;
  }

  async function runCheck(raw) {
    setMsg("");
    wrap.classList.remove("bad");
    result.className = "result";
    result.innerHTML = "";

    const value = String(raw || "").trim();
    if (!value) {
      wrap.classList.add("bad");
      setMsg("Paste a wallet address or X username first.");
      input.focus();
      return;
    }

    const looksLikeWallet = /^0x/i.test(value);
    let kind, param;
    if (looksLikeWallet) {
      if (!validWallet(value)) {
        wrap.classList.add("bad");
        setMsg("That wallet address doesn’t look right. It should start with 0x and have 42 characters.");
        input.focus();
        return;
      }
      kind = "wallet";
      param = "wallet=" + encodeURIComponent(value);
    } else {
      const username = normalizeUsername(value);
      if (!validUsername(username)) {
        wrap.classList.add("bad");
        setMsg("Enter a valid X username (letters, numbers and underscores, up to 15 characters).");
        input.focus();
        return;
      }
      kind = "username";
      param = "username=" + encodeURIComponent(username);
    }

    btn.disabled = true;
    btn.textContent = "Checking…";
    try {
      const res = await fetch(api("/api/check?" + param));
      const data = await res.json();
      if (!res.ok || data.error) {
        setMsg(data.error || "Could not check the list. Try again.");
        return;
      }
      if (data.found && data.entry) {
        renderFound(data.entry);
      } else {
        renderMissing(value, kind);
      }
    } catch (err) {
      console.error(err);
      setMsg("Could not reach the whitelist server. Check your connection and try again.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Check the list →";
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runCheck(input.value);
  });
  input.addEventListener("input", () => {
    wrap.classList.remove("bad");
    setMsg("");
  });

  const params = new URLSearchParams(window.location.search);
  const preset = params.get("wallet") || params.get("username") || params.get("q");
  if (preset) {
    input.value = params.get("username") && !params.get("wallet") && !/^0x/i.test(preset) ? "@" + normalizeUsername(preset) : preset;
    runCheck(preset);
  }
})();
