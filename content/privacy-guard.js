(() => {
  const processedInputs = new WeakSet();
  let activeToast = null;

  function showProtectionToast(filesCount, blocksCount) {
    requestAnimationFrame(() => {
      if (activeToast) {
        activeToast.remove();
        activeToast = null;
      }

      const toast = document.createElement("div");
      toast.className = "fk-pg-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");

      const badge = document.createElement("span");
      badge.className = "fk-pg-badge";
      badge.textContent = "🔒 Fankare Privacy Guard";

      const detail = document.createElement("span");
      detail.className = "fk-pg-detail";
      detail.textContent =
        blocksCount > 0
          ? `Scrubbed ${blocksCount} hidden EXIF/GPS block(s) from ${filesCount} file(s)`
          : `Verified ${filesCount} file(s) clean (0 GPS/EXIF leaks)`;

      toast.appendChild(badge);
      toast.appendChild(detail);
      document.documentElement.appendChild(toast);
      activeToast = toast;

      setTimeout(() => {
        if (activeToast === toast) {
          toast.classList.add("fk-pg-toast-hide");
          setTimeout(() => toast.remove(), 260);
          activeToast = null;
        }
      }, 3600);
    });
  }

  document.addEventListener(
    "change",
    async (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.type !== "file") return;
      if (processedInputs.has(target)) {
        processedInputs.delete(target);
        return;
      }

      const files = target.files ? Array.from(target.files) : [];
      if (files.length === 0) return;

      try {
        const { enabled = true } = await chrome.storage.local.get("enabled");
        if (!enabled) return;

        const hasMedia = files.some((f) =>
          /\.(jpe?g|png|mov|mp4|m4v)$/i.test(f.name) ||
          /^(image\/(jpeg|png)|video\/(mp4|quicktime))$/.test(f.type),
        );
        if (!hasMedia) return;

        event.stopImmediatePropagation();

        const dt = new DataTransfer();
        let cleanedFiles = 0;
        let totalBlocks = 0;

        for (const file of files) {
          const res = await globalThis.FankareMediaSanitizer.sanitizeFileLossless(file);
          dt.items.add(res.cleanFile);
          if (res.supported) {
            cleanedFiles++;
            totalBlocks += res.blocksRemoved;
          }
        }

        processedInputs.add(target);
        target.files = dt.files;
        target.dispatchEvent(new Event("change", { bubbles: true }));

        if (cleanedFiles > 0) {
          await chrome.runtime.sendMessage({
            type: "RECORD_PROTECTION",
            filesCount: cleanedFiles,
            blocksCount: totalBlocks,
          });
          showProtectionToast(cleanedFiles, totalBlocks);
        }
      } catch (err) {
        console.error("[Fankare Privacy Guard] Upload sanitization skipped:", err);
      }
    },
    true,
  );
})();
