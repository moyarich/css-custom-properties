import { defineConfig, searchForWorkspaceRoot, type Plugin } from "vite";
import { build } from "esbuild";
import { monacoReactTypesPlugin } from "@moyarich/moyaforge-monaco/vite/monacoReactTypesPlugin";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import {
  createContentDiscovery,
  createMdxOptions,
} from "@moyarich/moyaforge-mdx";
import { mdxRegistryPlugin } from "@moyarich/moyaforge-mdx/vite";
import registry from "./registry.config.js";

const root = import.meta.dirname;
const discovery = createContentDiscovery(registry, root);
const compileMdx = mdx(
  createMdxOptions({
    componentMappings: {
      "preview-code-editor": {
        component: "PreviewCodeEditor",
        titleProp: "title",
        editableCode: true,
      },
    },
  }),
);

function exampleModule(): Plugin {
  const id = "virtual:css-custom-properties-example-module";
  return {
    name: "css-custom-properties-example-module",
    resolveId(source) {
      if (source === id) return "\0" + id;
    },
    async load(source) {
      if (source !== "\0" + id) return;
      const result = await build({
        absWorkingDir: root,
        entryPoints: [
          resolve(root, "../../packages/css-custom-properties/src/index.ts"),
        ],
        bundle: true,
        platform: "browser",
        format: "esm",
        target: "es2022",
        write: false,
        metafile: true,
      });
      for (const input of Object.keys(result.metafile.inputs)) {
        // esbuild's browser mappings include synthetic inputs such as
        // "(disabled):.../postcss/lib/terminal-highlight". Only watch real files.
        const file = resolve(root, input);
        if (existsSync(file)) this.addWatchFile(file);
      }
      return `export default ${JSON.stringify(result.outputFiles[0].text)};`;
    },
  };
}

export default defineConfig(({ command }) => ({
  root,
  base:
    process.env.VITE_BASE_PATH ||
    (command === "build" ? "/css-custom-properties/" : "/"),
  server: { fs: { allow: [searchForWorkspaceRoot(root)] } },
  // Keep the editor and worker setup on the same Monaco loader instance.
  optimizeDeps: { include: ["@monaco-editor/react"] },
  resolve: { dedupe: ["react", "react-dom", "@mdx-js/react"] },
  plugins: [
    exampleModule(),
    monacoReactTypesPlugin(root),
    mdxRegistryPlugin({ discovery, registry, root }),
    {
      ...compileMdx,
      enforce: "pre",
      async transform(code, id) {
        if (id.split("?")[1]?.split("&").includes("raw")) return;
        const result = await compileMdx.transform.call(this, code, id);
        if (!result) return;
        const map = result.map;
        if (map && typeof map === "object" && "sections" in map)
          throw new Error(`Unexpected indexed MDX source map: ${id}`);
        return { code: result.code, map };
      },
    },
    react({ include: /\.(?:js|jsx|md|mdx|ts|tsx)$/ }),
  ],
}));
