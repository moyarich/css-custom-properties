import { HashRouter, Navigate, useLocation, useNavigate } from "react-router-dom";
import { RegistryRoutes } from "@moyarich/moyaforge/registry-routes";
import { DocumentationLink } from "@moyarich/moyaforge/headless";
import { MDXProvider } from "@mdx-js/react";
import type { CSSProperties } from "react";
import { routes, headings } from "virtual:moyaforge-mdx/metadata";
import { DocOutline, DocOutlineShell } from "./components/ui/DocOutline/index.js";
import { DocumentationSite } from "./components/ui/Layout/DocumentationSite/index.js";
import { PreviewCodeEditor as CodeEditor, type PreviewCodeEditorProps } from "./components/ui/PreviewCodeEditor/index.js";
import { RuntimeProvider } from "./components/ui/RuntimeProvider/index.js";
import { exampleRuntime } from "./exampleRuntime";
import { PropertyDemo } from "./PropertyDemo";
import { ResolverDemo } from "./ResolverDemo";

function PreviewCodeEditor(props: PreviewCodeEditorProps) {
  // Fit the initial source without making every short example occupy a tall frame.
  // Very long programs remain scrollable within Monaco rather than filling the page.
  const lines = props.files.reduce(
    (max, file) => Math.max(max, file.value.split(/\\r\\n|\\r|\\n/).length),
    0,
  );
  const editorHeight = Math.min(780, Math.max(260, lines * 21 + 90));
  return (
    <div
      className="mf-docs-runnable-example"
      style={{
        "--mf-docs-example-editor-height": `${editorHeight}px`,
      } as CSSProperties}
    >
      <CodeEditor {...props} autoRun resizable={false} />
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
