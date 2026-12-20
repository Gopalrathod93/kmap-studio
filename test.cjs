const assert = require("node:assert/strict");
const test = require("node:test");
const { parseSet, minimize } = require("./core.js");
test("wrap, don't care and constants", () => {
  assert.equal(minimize([0, 2, 8, 10], [])[0].term, "B′D′");
  assert.equal(minimize([0, 2, 8], [10])[0].term, "B′D′");
  assert.deepEqual(minimize([], []), []);
  assert.equal(
    minimize(
      [0],
      Array.from({ length: 15 }, (_, i) => i + 1),
    )[0].term,
    "1",
  );
  assert.throws(() => minimize([2], [2]));
  assert.throws(() => parseSet("16"));
});
test("truth table consistency on 512 functions", () => {
  for (let mask = 0; mask < 65536; mask += 129) {
    const a = Array.from({ length: 16 }, (_, i) => i).filter(
      (i) => mask & (1 << i),
    );
    assert.equal(
      minimize(a, []).reduce((s, g) => s | g.cells, 0),
      mask,
    );
  }
});
