'use strict';
(() => {
  let precision = 'bf16';
  const names = {harbour:'Harbour at dusk',poster:'Chinese exhibition poster'};
  for (const button of document.querySelectorAll('[data-precision]')) {
    button.addEventListener('click', () => {
      precision = button.dataset.precision;
      for (const tab of document.querySelectorAll('[data-precision]')) {
        const active = tab.dataset.precision === precision;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      }
      for (const sample of Object.keys(names)) {
        const im = document.getElementById('quant-' + sample);
        im.src = `assets/quant-${sample}-${precision}.webp`;
        im.alt = `${names[sample]} — XSP-H3-16B at ${precision.toUpperCase()}`;
      }
      document.getElementById('quant-model-label').textContent = 'XSP-H3-16B · ' + precision.toUpperCase();
    });
  }
  for (const button of document.querySelectorAll('[data-quant-sample]')) button.addEventListener('click', () => {
    const sample = button.dataset.quantSample;
    openAsset(`assets/quant-${sample}-${precision}.webp`, `${names[sample]} · XSP-H3-16B · ${precision.toUpperCase()}`);
  });
})();
