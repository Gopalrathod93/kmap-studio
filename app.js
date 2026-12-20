"use strict";
const form = document.querySelector("form"),
  view = document.querySelector("#view");
const warning = document.querySelector("#warning");
function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function metrics(items) {
  return (
    "<dl>" +
    items
      .map(
        ([label, value]) =>
          `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`,
      )
      .join("") +
    "</dl>"
  );
}
function table(head, rows) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    head.map((s) => "<th>" + esc(s) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" + row.map((s) => "<td>" + esc(s) + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function save(name, data) {
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let download = null;
function refresh() {
  const out = document.querySelector("#download");
  download = null;
  try {
    const inputs = {};
    for (const field of form.elements) {
      if (!field.name) continue;
      if (!field.validity.valid)
        throw Error(
          field.labels[0].firstChild.textContent.trim() +
            " — " +
            field.validationMessage,
        );
      inputs[field.name] =
        field.type === "number" ? field.valueAsNumber : field.value;
    }
    view.innerHTML = render(inputs);
    warning.textContent = "";
  } catch (error) {
    warning.textContent = error.message;
    view.replaceChildren();
  }
  out.hidden = !download;
  if (download)
    out.textContent = "Save " + download[0].split(".").pop().toUpperCase();
}
form.addEventListener("input", refresh);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  refresh();
});
form.addEventListener("reset", () => setTimeout(refresh, 0));
document.querySelector("#download").onclick = () => {
  if (download) save(...download);
};
document.querySelector("#print").onclick = () => window.print();

function render({ ones, free }) {
  const a = parseSet(ones),
    b = parseSet(free),
    groups = minimize(a, b);
  const gray = [0, 1, 3, 2],
    binary = (n) => n.toString(2).padStart(2, "0");
  let html =
    '<div class="map"><strong>AB / CD</strong>' +
    gray.map((n) => "<b>" + binary(n) + "</b>").join("");
  for (const row of gray) {
    html += "<b>" + binary(row) + "</b>";
    for (const col of gray) {
      const i = 4 * row + col,
        v = a.includes(i) ? "1" : b.includes(i) ? "X" : "0";
      html += `<button class="v${v}" data-cell="${i}" aria-label="Minterm ${i}, value ${v}"><small>${i}</small>${v}</button>`;
    }
  }
  const expr = groups.map((g) => g.term).join(" + ") || "0";
  download = [
    "expression.txt",
    "F(A,B,C,D) = " + expr + "\nOn: " + a + "\nOptional: " + b,
  ];
  return (
    metrics([["F(A,B,C,D)", expr]]) +
    html +
    "</div>" +
    table(
      ["Term", "Covered cells"],
      groups.map((g) => [
        g.term,
        Array.from({ length: 16 }, (_, i) => i)
          .filter((i) => g.cells & (1 << i))
          .join(", "),
      ]),
    )
  );
}
view.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cell]");
  if (!btn) return;
  const i = +btn.dataset.cell;
  const a = parseSet(form.elements.ones.value),
    b = parseSet(form.elements.free.value);
  if (a.includes(i)) {
    a.splice(a.indexOf(i), 1);
    b.push(i);
  } else if (b.includes(i)) b.splice(b.indexOf(i), 1);
  else a.push(i);
  for (const [name, list] of [
    ["ones", a],
    ["free", b],
  ])
    form.elements[name].value = list.sort((x, y) => x - y).join(", ") || "-";
  refresh();
  view.querySelector(`[data-cell="${i}"]`).focus();
});
refresh();
