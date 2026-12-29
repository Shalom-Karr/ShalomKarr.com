import { $, $$, cut, GO, held, shortcuts } from './core.js';
const h1 = $('[data-cut]'); h1.setAttribute('aria-label', h1.textContent); h1.innerHTML = `<span aria-hidden="true">${cut(h1.textContent)}</span>`;
$$('[data-thing]').forEach((el, i) => { el.innerHTML = held({ slug: 'about' + i * 3, title: el.dataset.thing, tags: [] }); });
shortcuts([...GO, ['?', 'Show this list']], {});
