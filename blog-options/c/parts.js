import { esc, plural } from '../a/core.js';

const run = blocks => blocks.map(b => `<i class="k-${b.kind}" style="flex:${b.size} 0 0"></i>`).join('');
export const xray = (secs, width) => `<span class="xray" aria-hidden="true"${width ? ` style="width:${width}%"` : ''}>${secs.map(s => `<span style="flex:${s.size} 0 0">${run(s.blocks)}</span>`).join('')}</span>`;
export const xrayLinks = secs => secs.map(s => `<a href="#${s.id || 'opening'}" tabindex="-1" title="${esc(s.name)}" style="flex:${s.size} 0 0">${run(s.blocks)}</a>`).join('');
export { run };
export function tally(secs) {
    const n = { code: 0, pic: 0, list: 0 }; secs.forEach(s => s.blocks.forEach(b => { if (b.kind in n) n[b.kind] += 1; }));
    return n;
}
export const say = (secs, joined = secs.length) => {
    const n = tally(secs);
    return [plural(joined, 'section'), n.code && plural(n.code, 'code block'), n.pic && plural(n.pic, 'picture'), n.list && plural(n.list, 'list or table', 'lists and tables')].filter(Boolean);
};
