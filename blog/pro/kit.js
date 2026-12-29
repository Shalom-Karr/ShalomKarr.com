// Pieces the Professional look repeats on every page.
import { $, $$, theme, onKeys, track } from '../shared/core.js';
export { track };
export const start = keys => { theme(); onKeys(keys || {}); $$('[data-mobile-theme]').forEach(b => b.addEventListener('click', () => $('[data-theme-button]').click())); };
// A copy of a <template>: slots are elements marked data-s="name", filled with text, or removed when the value is null.
export function fill(id, values) {
    const el = document.getElementById(id).content.cloneNode(true).firstElementChild;
    for (const [k, v] of Object.entries(values)) $$(`[data-s="${k}"]`, el).forEach(s => { if (v == null) s.remove(); else if (v instanceof Node || Array.isArray(v)) s.replaceChildren(...[v].flat()); else s.textContent = v; });
    return el;
}
export const swap = (el, on) => { const a = el.dataset.on.split(' '), b = el.dataset.off.split(' '); el.classList.remove(...(on ? b : a)); el.classList.add(...(on ? a : b)); };
