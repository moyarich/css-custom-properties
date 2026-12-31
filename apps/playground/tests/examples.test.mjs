import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createServer } from "vite";

test("every registered documentation page has a runnable example with expected output", async () => {
  const server = await createServer({
    server: { middlewareMode: true, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    // SSR alone does not exercise Vite's client import analysis of watched inputs.
    const clientModule = await server.transformRequest(
      "virtual:css-custom-properties-example-module",
    );
    assert.ok(clientModule?.code);
    const { routes } = await server.ssrLoadModule(
      "virtual:moyaforge-mdx/metadata",
    );
    const { exampleRuntime } = await server.ssrLoadModule(
      "/src/exampleRuntime.ts",
    );
    const results = {};
    for (const page of routes) {
      const markdown = await readFile(
        new URL(`../../../docs/${page.file}`, import.meta.url),
        "utf8",
      );
      const examples = [
        ...markdown.matchAll(
          /:::preview-code-editor\[[^\]]+\]\{([^}]+)\}\s*```ts filename="([^"]+)"\n([\s\S]+?)\n```\s*:::/g,
        ),
      ];
      assert.equal(examples.length, 1, page.file);
      for (const [, attributes, name, value] of examples) {
        if (value.includes("console.log")) {
          assert.match(attributes, /\bshowOutput=true\b/, page.file);
        }
        const output = [];
        await exampleRuntime.run({
          file: { name, value, language: "typescript" },
          signal: new AbortController().signal,
          emit: (event) => output.push(event.data),
        });
        results[name] = output;
      }
    }
    assert.deepEqual(results, {
      "getting-started.ts": [
        ["var(--primary) → #2563eb"],
        ["1px solid var(--primary) → 1px solid #2563eb"],
      ],
      "playground.ts": [
        ["Expression:", "var(--missing, blue)"],
        ["Fallback enabled:", "blue"],
        ["Fallback disabled:", "unresolved"],
      ],
      "resolve.ts": [
        ["button color: #2563eb"],
        ["button padding: 8px 16px"],
        ["button border: 1px solid #2563eb"],
        ["CSS math is preserved:", "calc(16px * 2)"],
        ["Unknown variable:", "unresolved"],
      ],
      "fallbacks.ts": [
        ["Nested fallback: royalblue"],
        ["Conservative fallback: unresolved"],
        ["Circular references: unresolved"],
        ["Cycle with fallback: orange"],
        ["CSS-wide keyword: green"],
        ["Depth limit: unresolved"],
      ],
      "detect.ts": [
        ["Custom property --brand: royalblue"],
        ["Resolve color: var(--brand)"],
        ["Resolve border: 1px solid var(--brand)"],
      ],
      "collect.ts": [
        ["Collected design tokens:"],
        ["  --brand: #2563eb"],
        ["  --gap: 12px"],
      ],
      "merge.ts": [
        ["Merged theme tokens:"],
        ["  --brand: skyblue"],
        ["  --gap: 12px"],
        ["Component padding:", "12px"],
        ["Component border:", "1px solid skyblue"],
      ],
      "extract.ts": [
        [":root → --brand: blue"],
        [".card → --gap: 16px"],
        ["  Inside: @media (min-width: 600px)"],
      ],
      "index.ts": [
        ["Unambiguous values:"],
        ["  --gap: 8px"],
        ["Conflicting names:", "--brand"],
      ],
      "workflow.ts": [
        ["Ambiguous declarations:", "--brand"],
        ["var(--gap) → 8px"],
        ["1px solid var(--brand) → 1px solid royalblue"],
        ["var(--missing, red) → var(--missing, red) (kept unchanged)"],
      ],
    });
  } finally {
    await server.close();
  }
});
