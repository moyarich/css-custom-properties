import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createServer } from "vite";

test("documentation examples execute against the bundled package", async () => {
  const server = await createServer({
    server: { middlewareMode: true, watch: null },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { exampleRuntime } = await server.ssrLoadModule(
      "/src/exampleRuntime.ts",
    );
    const results = {};
    for (const path of [
      "../../../docs/page.mdx",
      "../../../docs/10-playground/page.mdx",
    ]) {
      const markdown = await readFile(new URL(path, import.meta.url), "utf8");
      for (const [, name, value] of markdown.matchAll(
        /```ts filename="([^"]+)"\n([\s\S]+?)\n```/g,
      )) {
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
      "resolve.ts": [["#2563eb"]],
      "declarations.ts": [
        ["Values:", { "--gap": "8px" }],
        ["Conflicts:", ["--brand"]],
      ],
      "fallbacks.ts": [["#2563eb"], ["blue"], [null]],
    });
  } finally {
    await server.close();
  }
});
