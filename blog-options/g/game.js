// Tic-tac-toe that never loses: the minimax search from “Building Classic Games in Vanilla JS”.
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const line = b => LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]);
const over = b => { const l = line(b); return l ? b[l[0]] : b.every(Boolean) ? 'tie' : ''; };
function minimax(b, depth, mine) {
    const w = over(b); if (w) return w === 'O' ? 10 - depth : w === 'X' ? depth - 10 : 0;
    let best = mine ? -99 : 99;
    b.forEach((v, i) => { if (v) return; b[i] = mine ? 'O' : 'X'; const s = minimax(b, depth + 1, !mine); b[i] = ''; best = mine ? Math.max(best, s) : Math.min(best, s); });
    return best;
}
export function bestMove(b) { const s = b.map((v, i) => v ? -999 : (b[i] = 'O', v = minimax(b, 0, false), b[i] = '', v)); return s.indexOf(Math.max(...s)); }
const X = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M18 20l24 24M42 20L18 44" stroke="#a80f33" stroke-width="13" stroke-linecap="round"/><path d="M18 17l24 24M42 17L18 41" stroke="#ff2f55" stroke-width="13" stroke-linecap="round"/><path d="M16.500 15.500l9 9M40.500 15.500l-5 5" stroke="#ffa3b5" stroke-width="3" stroke-linecap="round"/></svg>';
const O = '<svg viewBox="0 0 60 60" fill="none" aria-hidden="true"><circle cx="30" cy="32" r="13.500" stroke="#0b86ab" stroke-width="11"/><circle cx="30" cy="29" r="13.500" stroke="#2fd0f7" stroke-width="11"/><path d="M19 23a13.500 13.500 0 0 1 9-7" stroke="#c8f4ff" stroke-width="3" stroke-linecap="round"/></svg>';
export function game(box) {
    let b, busy;
    box.innerHTML = `<div class="ttt" role="group" aria-label="Tic-tac-toe board">${'<button type="button"></button>'.repeat(9)}</div><div class="tell"><span role="status"></span><button type="button" class="pill">New game</button></div>`;
    const cells = [...box.querySelectorAll('.ttt button')], say = box.querySelector('[role=status]'), again = box.querySelector('.tell button');
    const draw = msg => {
        const end = over(b), l = line(b) || [];
        cells.forEach((c, i) => { if (c.dataset.v !== b[i]) { c.dataset.v = b[i]; c.innerHTML = b[i] === 'X' ? X : b[i] === 'O' ? O : ''; } c.disabled = Boolean(b[i] || end); c.classList.toggle('win', l.includes(i)); c.setAttribute('aria-label', `Row ${(i / 3 | 0) + 1}, column ${i % 3 + 1}: ${b[i] || 'empty'}`); });
        say.textContent = msg || (end === 'O' ? 'Got you. Again?' : end === 'tie' ? 'A tie. Nobody beats it.' : 'You’re X. Your turn.'); again.hidden = !b.includes('X');
    };
    const start = () => { b = Array(9).fill(''); b[[0, 2, 4, 6, 8][Math.random() * 5 | 0]] = 'O'; busy = false; draw(); };
    cells.forEach((c, i) => c.addEventListener('click', () => {
        if (busy || b[i] || over(b)) return;
        b[i] = 'X'; busy = true; draw('Thinking…');
        setTimeout(() => { if (!busy) return; if (!over(b)) b[bestMove(b)] = 'O'; busy = false; draw(over(b) ? '' : 'Your turn.'); }, 320);
    }));
    again.addEventListener('click', () => { start(); cells.find(c => !c.disabled).focus(); }); start();
}
