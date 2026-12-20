"use strict";
function parseSet(text) {
  if (text.trim() === "-") return [];
  const tokens = text.trim().split(/[,\s]+/);
  if (tokens.some((t) => !/^(?:[0-9]|1[0-5])$/.test(t)))
    throw Error("Use numbers 0–15 or a dash for an empty list.");
  return [...new Set(tokens.map(Number))];
}
function minimize(ones, free) {
  const mask = (items) => items.reduce((n, i) => n | (1 << i), 0);
  const required = mask(ones),
    optional = mask(free);
  if (required & optional) throw Error("A cell cannot be both 1 and X.");
  const cubes = [];
  for (let fixed = 0; fixed < 16; fixed++)
    for (let bits = 0; bits < 16; bits++) {
      if (bits & ~fixed) continue;
      let cells = 0,
        term = "",
        literals = 0;
      for (let i = 0; i < 16; i++) if ((i & fixed) === bits) cells |= 1 << i;
      if (!(cells & required) || cells & ~(required | optional)) continue;
      for (let i = 3; i >= 0; i--)
        if (fixed & (1 << i)) {
          literals++;
          term += "ABCD"[3 - i] + (bits & (1 << i) ? "" : "′");
        }
      cubes.push({ cells, term: term || "1", literals });
    }
  const primes = cubes.filter(
    (c) => !cubes.some((p) => p !== c && (p.cells & c.cells) === c.cells),
  );
  const memo = new Map([[0, { groups: [], cost: 0 }]]);
  function cover(todo) {
    if (memo.has(todo)) return memo.get(todo);
    let best = { cost: Infinity };
    for (const p of primes)
      if (p.cells & (todo & -todo)) {
        const rest = cover(todo & ~p.cells);
        // A cover never needs more than 16 terms, each with at most 4 literals.
        const cost = 100 + p.literals + rest.cost;
        if (cost < best.cost) best = { cost, groups: [p, ...rest.groups] };
      }
    memo.set(todo, best);
    return best;
  }
  return cover(required).groups;
}
if (typeof module !== "undefined") module.exports = { parseSet, minimize };
