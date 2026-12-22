// deal.js: where the right answer goes in every quiz (2026-12-22). Loaded by all simulators and progress.html.
// const next = DEAL(); next(4) gives the slot (0 = A) for the next question that has 4 options.
// Letters come from shuffled sets of 12 (three each of A, B, C and D), so any quiz is close to even,
// the same letter never comes up more than twice in a row, and there is no pattern to guess.
window.DEAL = () => {
  let bag = [], last = [];
  const fill = () => { bag = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]; for (let i = 11; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } };
  const runOf3 = () => { const a = [...last, ...bag]; return a.some((x, i) => i > 1 && x === a[i - 1] && x === a[i - 2]); };
  return (m = 4) => {
    if (!bag.length) do fill(); while (runOf3());
    const twice = x => last.length === 2 && last[0] === x && last[1] === x;
    let s = bag.shift();
    if (s >= m || twice(s)) { const ok = [...Array(m).keys()].filter(x => !twice(x)); s = ok[Math.floor(Math.random() * ok.length)] ?? 0; }
    last = [...last, s].slice(-2);
    return s;
  };
};
