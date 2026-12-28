export function localizePage() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const message = browser.i18n.getMessage(element.dataset.i18n);
    if (message) element.textContent = message;
  });
}

export function message(key, substitutions) {
  return browser.i18n.getMessage(key, substitutions) || key;
}
