document.addEventListener("DOMContentLoaded", async () => {
  const toggleEl = document.getElementById("toggle-enabled");
  const statusPill = document.getElementById("status-pill");
  const statFilesEl = document.getElementById("stat-files");
  const statBlocksEl = document.getElementById("stat-blocks");
  const manualInput = document.getElementById("manual-file-input");
  const manualResult = document.getElementById("manual-result");
  const resetBtn = document.getElementById("reset-stats-btn");

  function renderPill(isEnabled) {
    statusPill.textContent = isEnabled ? "ACTIVE" : "PAUSED";
    statusPill.style.color = isEnabled ? "#00f5d4" : "#8e86a4";
    statusPill.style.background = isEnabled ? "rgba(0, 245, 212, 0.15)" : "rgba(255, 255, 255, 0.08)";
  }

  try {
    const { enabled = true, filesProtected = 0, blocksRemoved = 0 } = await chrome.storage.local.get([
      "enabled",
      "filesProtected",
      "blocksRemoved",
    ]);
    toggleEl.checked = enabled;
    renderPill(enabled);
    statFilesEl.textContent = String(filesProtected);
    statBlocksEl.textContent = String(blocksRemoved);
  } catch (err) {
    console.error("Failed to load storage:", err);
  }

  toggleEl.addEventListener("change", async () => {
    const enabled = toggleEl.checked;
    renderPill(enabled);
    await chrome.runtime.sendMessage({ type: "SET_ENABLED", enabled });
  });

  manualInput.addEventListener("change", async () => {
    const file = manualInput.files?.[0];
    if (!file) return;
    try {
      const res = await globalThis.FankareMediaSanitizer.sanitizeFileLossless(file);
      const url = URL.createObjectURL(res.cleanFile);
      const a = document.createElement("a");
      const dotIdx = file.name.lastIndexOf(".");
      const outName =
        dotIdx > 0 ? `${file.name.slice(0, dotIdx)}-clean${file.name.slice(dotIdx)}` : `${file.name}-clean`;
      a.href = url;
      a.download = outName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      const response = await chrome.runtime.sendMessage({
        type: "RECORD_PROTECTION",
        filesCount: 1,
        blocksCount: res.blocksRemoved,
      });
      if (response?.ok) {
        statFilesEl.textContent = String(response.filesProtected);
        statBlocksEl.textContent = String(response.blocksRemoved);
      }
      manualResult.textContent = `✓ Downloaded ${outName} (${res.blocksRemoved} metadata block(s) stripped)`;
    } catch {
      manualResult.textContent = "Could not process file.";
    }
  });

  resetBtn.addEventListener("click", async () => {
    await chrome.storage.local.set({ filesProtected: 0, blocksRemoved: 0 });
    await chrome.action.setBadgeText({ text: "" });
    statFilesEl.textContent = "0";
    statBlocksEl.textContent = "0";
  });
});
