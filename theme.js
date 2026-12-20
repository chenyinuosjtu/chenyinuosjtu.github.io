(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "theme";

  function applyManual(theme) {
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    else delete root.dataset.theme;
  }

  // This script runs in the head, before styles paint. Storage may be disabled.
  try { applyManual(localStorage.getItem(key)); } catch {}

  function setup() {
    const button = document.querySelector(".theme-toggle");
    if (!button) return;
    const chinese = root.lang === "zh-CN";
    const current = () => root.dataset.theme || (system.matches ? "dark" : "light");
    const refresh = () => {
      const dark = current() === "dark";
      button.textContent = chinese ? (dark ? "浅色" : "深色") : (dark ? "Light" : "Dark");
      button.setAttribute("aria-label", chinese
        ? (dark ? "切换到浅色模式" : "切换到深色模式")
        : (dark ? "Switch to light mode" : "Switch to dark mode"));
    };

    button.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      applyManual(next);
      try { localStorage.setItem(key, next); } catch {}
      refresh();
    });
    system.addEventListener("change", refresh);
    addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) {
        applyManual(event.newValue);
        refresh();
      }
    });
    refresh();
    button.hidden = false;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup, { once: true });
  else setup();
})();
