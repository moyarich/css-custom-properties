import { defineConfig, searchForWorkspaceRoot } from "vite";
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

export default defineConfig(({ command }) => ({
  root,
  base:
    process.env.VITE_BASE_PATH ||
    (command === "build" ? "/css-custom-properties/" : "/"),
  server: { fs: { allow: [searchForWorkspaceRoot(root)] } },
  resolve: { dedupe: ["react", "react-dom", "@mdx-js/react"] },
  plugins: [
    mdxRegistryPlugin({ discovery, registry, root }),
    mdx(createMdxOptions({})),
    react({ include: /\.(?:js|jsx|md|mdx|ts|tsx)$/ }),
  ],
}));
