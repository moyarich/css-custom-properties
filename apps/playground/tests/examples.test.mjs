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
      "getting-started.ts": [["#2563eb"], ["1px solid #2563eb"]],
      "playground.ts": [["blue"], [null]],
      "resolve.ts": [
        ["#2563eb"],
        ["8px solid #2563eb"],
        ["calc(16px * 2)"],
        [null],
      ],
      "fallbacks.ts": [
        ["royalblue"],
        [null],
        [null],
        ["orange"],
        ["green"],
        [null],
      ],
      "detect.ts": [[true], [false], [true], [false], [false]],
      "collect.ts": [[{ "--brand": "#2563eb", "--gap": "12px" }]],
      "merge.ts": [
        [{ "--brand": "skyblue", "--gap": "12px" }],
        ["12px solid skyblue"],
      ],
      "extract.ts": [
        [
          [
            {
              name: "--brand",
              value: "blue",
              selector: ":root",
              atRules: [],
              important: false,
              offset: 9,
            },
            {
              name: "--gap",
              value: "16px",
              selector: ".card",
              atRules: ["@media (min-width: 600px)"],
              important: true,
              offset: 64,
            },
          ],
        ],
      ],
      "index.ts": [[{ "--gap": "8px" }], [["--brand"]]],
      "workflow.ts": [
        ["Conflicts:", ["--brand"]],
        ["8px"],
        ["1px solid royalblue"],
        ["var(--missing, red)"],
      ],
    });
  } finally {
    await server.close();
  }
});
