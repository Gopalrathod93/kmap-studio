# K-map Studio

Turn a four-variable Karnaugh map into a minimum sum of products. Toggle cells and inspect the groups behind the answer.

**[Download ZIP](https://github.com/Gopalrathod93/kmap-studio/archive/refs/heads/main.zip)** · Extract the folder and open **`index.html`** in a modern browser. All calculations run locally. No account, server or package install is needed.

## Try the example

Start with 0, 2, 8 and 10. All four corners wrap into a single group, B′D′. Tap a cell to cycle through 0, 1 and X.

Edit the inputs to recalculate. Use **Reset example** to restore the defaults. Save changes before closing the tab. The export button downloads the current result.

## How it works

A is the most significant bit. The solver enumerates all 81 possible four-variable cubes, rejects those containing zeroes and removes dominated groups. A memoized exact cover minimizes term count, then literal count. X cells can help a group but never need covering.

## Development

- `core.js` contains the calculation logic without browser dependencies.
- `app.js` handles input, rendering and export. The page loads both scripts directly.
- Run `node --test test.cjs` with Node.js 20 or newer to check the calculation examples and edge cases.

Built with AI assistance. [Explore the full collection](https://github.com/Gopalrathod93#projects).
