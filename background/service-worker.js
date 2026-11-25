chrome.runtime.onInstalled.addListener(async () => {
  try {
    const existing = await chrome.storage.local.get(["enabled", "filesProtected", "blocksRemoved"]);
    await chrome.storage.local.set({
      enabled: existing.enabled ?? true,
      filesProtected: existing.filesProtected ?? 0,
      blocksRemoved: existing.blocksRemoved ?? 0,
    });
    await chrome.action.setBadgeBackgroundColor({ color: "#9E33FF" });
  } catch (err) {
    console.error("[Fankare Privacy Guard] Init error:", err);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === "RECORD_PROTECTION") {
        const { filesProtected = 0, blocksRemoved = 0 } = await chrome.storage.local.get([
          "filesProtected",
          "blocksRemoved",
        ]);
        const nextFiles = filesProtected + (Number(message.filesCount) || 0);
        const nextBlocks = blocksRemoved + (Number(message.blocksCount) || 0);

        await chrome.storage.local.set({
          filesProtected: nextFiles,
          blocksRemoved: nextBlocks,
        });

        const badgeLabel = nextFiles > 99 ? "99+" : String(nextFiles);
        await chrome.action.setBadgeText({ text: badgeLabel });
        await chrome.action.setBadgeBackgroundColor({ color: "#9E33FF" });

        sendResponse({ ok: true, filesProtected: nextFiles, blocksRemoved: nextBlocks });
        return;
      }

      if (message?.type === "SET_ENABLED") {
        const enabled = Boolean(message.enabled);
        await chrome.storage.local.set({ enabled });
        if (!enabled) {
          await chrome.action.setBadgeText({ text: "OFF" });
          await chrome.action.setBadgeBackgroundColor({ color: "#555068" });
        } else {
          const { filesProtected = 0 } = await chrome.storage.local.get("filesProtected");
          await chrome.action.setBadgeText({ text: filesProtected > 0 ? String(filesProtected) : "" });
          await chrome.action.setBadgeBackgroundColor({ color: "#9E33FF" });
        }
        sendResponse({ ok: true, enabled });
        return;
      }

      sendResponse({ ok: false });
    } catch (err) {
      console.error("[Fankare Privacy Guard] Message error:", err);
      sendResponse({ ok: false });
    }
  })();
  return true;
});
