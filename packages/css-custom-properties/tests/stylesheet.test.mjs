import { test } from "node:test";
import assert from "node:assert/strict";
import {
  extractCustomPropertyDeclarations,
  indexCustomPropertyDeclarations,
  resolveCustomProperties,
} from "../dist/index.js";

test("discovers declarations with source context and preserves case", () => {
  const css =
    ":root { --Brand: red; color: blue; } @media (width > 500px) { .card { --Brand: green !important; --brand: blue; } }";
  const declarations = extractCustomPropertyDeclarations(css);
  assert.deepEqual(
    declarations.map(({ name, value, important, selector, atRules }) => ({
      name,
      value,
      important,
      selector,
      atRules,
    })),
    [
      {
        name: "--Brand",
        value: "red",
        important: false,
        selector: ":root",
        atRules: [],
      },
      {
        name: "--Brand",
        value: "green",
        important: true,
        selector: ".card",
        atRules: ["@media (width > 500px)"],
      },
      {
        name: "--brand",
        value: "blue",
        important: false,
        selector: ".card",
        atRules: ["@media (width > 500px)"],
      },
    ],
  );
  for (const declaration of declarations) {
    assert.equal(
      css.slice(
        declaration.offset,
        declaration.offset + declaration.name.length,
      ),
      declaration.name,
    );
  }
});

test("ignores comments, strings, registration descriptors and keyframes", () => {
  const css =
    '/* --fake: red; */ :root { content: "--fake: red"; --actual: rgb(1, 2, 3); } @property --registered { syntax: "<color>"; initial-value: red; inherits: true; } @keyframes fade { to { --animated: blue; } }';
  assert.deepEqual(
    extractCustomPropertyDeclarations(css).map(({ name }) => name),
    ["--actual"],
  );
});

test("indexes agreeing values but does not guess conflicting scopes", () => {
  const declarations = extractCustomPropertyDeclarations(
    ":root { --base: red; --accent: var(--base); --theme: blue; } .card { --theme: green; --base: red; } .other { --theme: blue; }",
  );
  const index = indexCustomPropertyDeclarations(declarations);
  assert.deepEqual(index, {
    values: { "--base": "red", "--accent": "var(--base)" },
    conflicts: ["--theme"],
  });
  assert.equal(resolveCustomProperties("var(--accent)", index.values), "red");
  assert.equal(resolveCustomProperties("var(--theme)", index.values), null);
});

test("reports malformed stylesheets", () => {
  assert.throws(
    () => extractCustomPropertyDeclarations(":root { --base: red"),
    /Unclosed block/,
  );
});
