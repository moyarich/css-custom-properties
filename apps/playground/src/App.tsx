import { HashRouter, Navigate, useLocation, useNavigate } from "react-router-dom";
import { RegistryRoutes } from "@moyarich/moyaforge/registry-routes";
import { DocumentationLink } from "@moyarich/moyaforge/headless";
import { MDXProvider } from "@mdx-js/react";
import { useCallback, useState, type CSSProperties } from "react";
import { routes, headings } from "virtual:moyaforge-mdx/metadata";
import { DocOutline, DocOutlineShell } from "./components/ui/DocOutline/index.js";
import { DocumentationSite } from "./components/ui/Layout/DocumentationSite/index.js";
import {
  PreviewCodeEditor as CodeEditor,
  type PreviewCodeEditorProps,
  type PreviewExecutionOutputProps,
} from "./components/ui/PreviewCodeEditor/index.js";
import { RuntimeProvider } from "./components/ui/RuntimeProvider/index.js";
import { exampleRuntime } from "./exampleRuntime";
import { PropertyDemo } from "./PropertyDemo";
import { ResolverDemo } from "./ResolverDemo";

function formatExampleValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined) return "undefined";
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

function ExampleResults({ state }: PreviewExecutionOutputProps<string[]>) {
  return (
    <div className="mf-docs-example-results" aria-live="polite">
      {state.status === "running" ? (
        <p>Running the example…</p>
      ) : state.status === "error" ? (
        <p role="alert">Example failed: {String(state.error)}</p>
      ) : state.status === "success" ? (
        state.output.length ? (
          <div className="mf-docs-example-result-lines">
            {state.output.map((line, index) => (
              <code key={index}>{line}</code>
            ))}
          </div>
        ) : (
          <p>The example completed without output.</p>
        )
      ) : (
        <p>Results will appear here when the example runs.</p>
      )}
    </div>
  );
}

function measureExampleEditor(files: PreviewCodeEditorProps["files"]) {
  const lines = files.reduce(
    (max, file) => Math.max(max, file.value.split(/\r\n|\r|\n/).length),
    0,
  );
  // Match Monaco's default line height with space for the file tabs.
  // Keep large files scrollable rather than rendering an unbounded editor.
  return Math.min(780, Math.max(260, lines * 21 + 90));
}

function PreviewCodeEditor(props: PreviewCodeEditorProps) {
  const [editorHeight, setEditorHeight] = useState(() =>
    measureExampleEditor(props.files),
  );
  const onFilesChange = useCallback((files: PreviewCodeEditorProps["files"]) => {
    setEditorHeight(measureExampleEditor(files));
  }, []);

  return (
    <div
      className="mf-docs-runnable-example"
      style={{
        "--mf-docs-example-editor-height": editorHeight + "px",
      } as CSSProperties}
    >
      <CodeEditor
        title={props.title}
        files={props.files}
        usageSource={props.usageSource}
        usageFileName={props.usageFileName}
        direction="vertical"
        showOutput
        outputLabel="Results"
        autoRun
        resizable={false}
        onFilesChange={onFilesChange}
        runSource={async (files, signal) => {
          const file = files.find((item) => !item.readOnly);
          if (!file) throw new Error("No editable example file.");
          const output: string[] = [];
          await exampleRuntime.run({
            file,
            signal,
            emit: (event) => {
              output.push(event.data.map(formatExampleValue).join(" "));
            },
          });
          return output;
        }}
        renderOutput={(state) => <ExampleResults {...state} />}
      />
    </div>
  );
}

async function searchPages(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return routes
    .filter((page) => {
      const text = [page.title, page.path, JSON.stringify(headings[`${page.source}/${page.file}`] ?? [])].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .map((page) => ({ path: page.path, label: page.title }));
}

function Pages() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const page = routes.find((route) => route.path === pathname);
  const pageHeadings = page ? headings[`${page.source}/${page.file}`] ?? [] : [];
  if (pathname === "/") return <Navigate to="/docs" replace />;
  return (
    <DocumentationSite
      title="CSS Custom Properties"
      repository="https://github.com/moyarich/css-custom-properties"
      pages={routes.map((page) => ({
        ...page,
        sourcePath: `docs/${page.file}`,
      }))}
      currentPath={pathname}
      onNavigate={navigate}
      onSearch={searchPages}
      outline={
        pageHeadings.length ? (
          <DocOutlineShell>
            <DocOutline
              key={pathname}
              headings={pageHeadings}
              renderLink={(item, active) => (
                <a
                  href={`#${pathname}#${encodeURIComponent(item.id)}`}
                  aria-current={active ? "location" : undefined}
                >
                  {item.label}
                </a>
              )}
            />
          </DocOutlineShell>
        ) : null
      }
    >
      <RegistryRoutes
        fallback={<p>Loading documentation…</p>}
        notFound={<h1>Page not found</h1>}
      />
    </DocumentationSite>
  );
}

export function App() {
  return (
    <RuntimeProvider runtimes={[exampleRuntime]}>
      <MDXProvider
        components={{
          a: DocumentationLink,
          ResolverDemo,
          PropertyDemo,
          PreviewCodeEditor,
        }}
      >
        <HashRouter>
          <Pages />
        </HashRouter>
      </MDXProvider>
    </RuntimeProvider>
  );
}
