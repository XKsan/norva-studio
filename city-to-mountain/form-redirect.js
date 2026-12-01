(() => {
  const form = document.querySelector('form[action^="https://formspree.io/"]');
  if (!form) return;
  const next = form.querySelector('input[name="_next"]');
  if (!next) return;
  const target = document.documentElement.lang === "zh-CN" ? "success.html" : "success-en.html";
  form.addEventListener("submit", () => {
    next.value = new URL(target, window.location.href).href;
  });
})();
