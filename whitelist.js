(function () {
  const { CFG, $, api, escapeHtml, normalizeUsername, validWallet, validUsername, taskLink } = window.Ink;
  const tasks = CFG.tasks || [];
  const STORE_KEY = "inkpenguins:tasks:v1";
  const DELAY = Math.max(1, Number(CFG.taskDelaySeconds) || 5);

  const taskList = $("#taskList");
  const form = $("#whitelistForm");
  const walletInput = $("#wallet");
  const usernameInput = $("#username");
  const walletWrap = $("#walletWrap");
  const usernameWrap = $("#usernameWrap");
  const formMsg = $("#formMsg");
  const submitBtn = $("#submitBtn");
  const progressFill = $("#progressFill");
  const progressBar = $("#progressBar");
  const progressLabel = $("#progressLabel");
  const progressPct = $("#progressPct");
  const questPill = $("#questPill");

  let done = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(saved)) done = new Set(saved.filter((id) => tasks.some((t) => t.id === id)));
  } catch (_) { /* ignore corrupted storage */ }

  const timers = new Map();

  function saveDone() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...done])); } catch (_) {}
  }

  function setMessage(text, ok) {
    formMsg.textContent = text || "";
    formMsg.classList.toggle("ok", !!ok);
  }

  function renderTasks() {
    taskList.innerHTML = tasks.map((task, index) => {
      const isDone = done.has(task.id);
      return `
        <li class="task${isDone ? " done" : ""}" data-id="${escapeHtml(task.id)}">
          <span class="task-check" aria-hidden="true">${isDone ? "✓" : index + 1}</span>
          <div class="task-copy">
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(task.description || "")}</p>
          </div>
          <a class="task-btn${isDone ? " done" : ""}" href="${escapeHtml(taskLink(task))}" target="_blank" rel="noopener" data-task="${escapeHtml(task.id)}">${isDone ? "Done ✓" : escapeHtml(task.action || "Open")}</a>
        </li>`;
    }).join("");

    taskList.querySelectorAll(".task-btn").forEach((btn) => {
      btn.addEventListener("click", () => startQuest(btn.dataset.task, btn));
    });
  }

  function startQuest(id, btn) {
    if (done.has(id) || timers.has(id)) return;
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const end = Date.now() + DELAY * 1000;
    btn.classList.add("counting");
    const tick = () => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      if (remaining > 0) {
        btn.textContent = remaining + "s";
        return;
      }
      clearInterval(timers.get(id));
      timers.delete(id);
      done.add(id);
      saveDone();
      renderTasks();
      paintProgress();
      setMessage("");
      const fresh = taskList.querySelector(`[data-task="${CSS.escape(id)}"]`);
      if (fresh) {
        fresh.classList.remove("counting");
        fresh.classList.add("done");
        fresh.textContent = "Done ✓";
        fresh.closest(".task").classList.add("done");
        fresh.closest(".task").querySelector(".task-check").textContent = "✓";
      }
    };
    timers.set(id, setInterval(tick, 250));
    tick();
  }

  function paintProgress() {
    const doneCount = tasks.filter((t) => done.has(t.id)).length;
    const walletOk = validWallet(walletInput.value);
    const totalSteps = tasks.length + 1;
    const stepsDone = doneCount + (walletOk ? 1 : 0);
    const pct = Math.round((stepsDone / totalSteps) * 100);

    progressFill.style.width = pct + "%";
    progressBar.setAttribute("aria-valuenow", String(pct));
    progressPct.textContent = pct + "%";
    questPill.textContent = `${doneCount} / ${tasks.length} done`;
    questPill.classList.toggle("orange", doneCount === tasks.length);

    if (doneCount < tasks.length) {
      progressLabel.textContent = `${doneCount} of ${tasks.length} quests done`;
    } else if (!walletOk) {
      progressLabel.textContent = "Quests done. Add your wallet.";
    } else {
      progressLabel.textContent = "Ready to submit.";
    }
    submitBtn.disabled = false;
  }

  function clearErrors() {
    walletWrap.classList.remove("bad");
    usernameWrap.classList.remove("bad");
    setMessage("");
  }

  walletInput.addEventListener("input", () => {
    walletWrap.classList.remove("bad");
    setMessage("");
    paintProgress();
  });
  usernameInput.addEventListener("input", () => {
    usernameWrap.classList.remove("bad");
    setMessage("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    const wallet = walletInput.value.trim();
    const username = normalizeUsername(usernameInput.value);
    const missing = tasks.find((t) => !done.has(t.id));

    if (timers.size) {
      setMessage("Almost there — wait for the countdown to finish.");
      return;
    }
    if (missing) {
      setMessage(`You still need to: ${missing.title}.`);
      return;
    }
    if (!validWallet(wallet)) {
      walletWrap.classList.add("bad");
      setMessage("Enter a valid EVM wallet address starting with 0x (42 characters).");
      walletInput.focus();
      return;
    }
    if (!validUsername(username)) {
      usernameWrap.classList.add("bad");
      setMessage("Enter a valid X username (letters, numbers and underscores, up to 15 characters).");
      usernameInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch(api("/api/whitelist"), {
        method: "POST",
        headers: { "content-type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ wallet, username, tasks: tasks.filter((t) => done.has(t.id)).map((t) => t.id) })
      });
      let data = {};
      try { data = await res.json(); } catch (_) {}
      if (!res.ok || data.error) {
        if (data.field === "wallet") walletWrap.classList.add("bad");
        if (data.field === "username") usernameWrap.classList.add("bad");
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }
      const params = new URLSearchParams({
        wallet,
        username: data.username || username,
        id: data.id || ""
      });
      window.location.href = "/thankyou?" + params.toString();
    } catch (err) {
      console.error(err);
      setMessage("Could not reach the whitelist server. Check your connection and try again.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit entry →";
    }
  });

  renderTasks();
  paintProgress();
})();
