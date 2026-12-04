// Real clinical images from open-access articles (NLM Open-i, PubMed Central), each with its source and licence.
// IMG: by key used in cases.js and info.js. Only keys with a genuinely matching image are listed.
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
export const IMG = {};
export function imgFig(k) {
  const m = IMG[k]; if (!m) return '';
  return `<figure class="rimg"><img src="${m.src}" alt="${esc(m.cap)}" loading="lazy"><figcaption>${esc(m.cap)}<br><span class="credit">${esc(m.credit)} · <a href="${m.page}" target="_blank" rel="noopener">source</a></span></figcaption></figure>`;
}
