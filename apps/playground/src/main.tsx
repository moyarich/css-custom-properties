import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { configureReactWorkers } from "@moyarich/moyaforge-monaco/workers/configureReactWorkers";
import libraryTypes from "../../../packages/css-custom-properties/dist/index.d.ts?raw";
import "@moyarich/moyaforge-ui/components/PreviewCodeEditor/styles.css";
import "@moyarich/moyaforge-ui/components/Layout/DocumentationSite/styles.css";
import "@moyarich/moyaforge-ui/components/DocOutline/styles.css";
import "@moyarich/moyaforge-monaco/styles.css";
import "./styles.css";

configureReactWorkers({
  typescript: {
    compilerOptions: {
      paths: {
        "@moyarich/css-custom-properties": [
          "file:///node_modules/@moyarich/css-custom-properties/index.d.ts",
        ],
      },
    },
    declarationLibraries: {
      "file:///node_modules/@moyarich/css-custom-properties/index.d.ts":
        libraryTypes,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
