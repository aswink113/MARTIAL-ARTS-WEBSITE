const MALAYALAM_RE = /[\u0D00-\u0D7F]/;
const TEXT_TARGETS = 'p, li, h1, h2, h3, h4, h5, h6, span, label, a, button, td, th, figcaption, blockquote, small, strong, em, legend, option';

export function hasMalayalam(text = '') {
  return MALAYALAM_RE.test(text);
}

export function markMalayalamNodes(root = document) {
  if (!root?.querySelectorAll) return;

  root.querySelectorAll(TEXT_TARGETS).forEach((el) => {
    if (el.closest('[data-no-ml-scan]')) return;
    if (el.classList.contains('is-ml') && el.lang === 'ml') return;
    const directText = Array.from(el.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent || '')
      .join('');
    const sample = directText || (el.childElementCount === 0 ? el.textContent || '' : '');
    if (!hasMalayalam(sample)) return;
    el.setAttribute('lang', 'ml');
    el.classList.add('is-ml');
  });

  root.querySelectorAll('input, textarea').forEach((el) => {
    if (hasMalayalam(el.value || el.getAttribute('placeholder') || '')) {
      el.setAttribute('lang', 'ml');
      el.classList.add('is-ml');
    }
  });
}

export function observeMalayalam(root = document.body) {
  if (!root) return () => {};
  let timer = 0;
  const run = () => markMalayalamNodes(root);
  run();
  const observer = new MutationObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 120);
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
  };
}
