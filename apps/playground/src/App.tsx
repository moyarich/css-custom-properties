import { HashRouter, Navigate, NavLink, useLocation } from "react-router-dom";
import { RegistryRoutes } from "@moyarich/moyaforge/registry-routes";
import { DocumentationLink } from "@moyarich/moyaforge/headless";
import { MDXProvider } from "@mdx-js/react";
import { routes } from "virtual:moyaforge-mdx/metadata";
import { EditPageLink } from "@moyarich/moyaforge-ui/components/EditPageLink";
import { PreviewCodeEditor } from "@moyarich/moyaforge-ui/components/PreviewCodeEditor";
import { RuntimeProvider } from "@moyarich/moyaforge-ui/components/RuntimeProvider";
import { exampleRuntime } from "./exampleRuntime";
import { ResolverDemo } from "./ResolverDemo";

function Pages() {
  const { pathname } = useLocation();
  if (pathname === "/") return <Navigate to="/docs" replace />;
  return (
    <div className="site">
      <aside>
        <strong>CSS Custom Properties</strong>
        <nav aria-label="Documentation">
          {routes.map((page) => (
            <NavLink key={page.path} to={page.path} end>
              {page.title}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main>
        <RegistryRoutes
          fallback={<p>Loading documentation…</p>}
          notFound={<h1>Page not found</h1>}
          renderPage={(page, content) => (
            <>
              {content}
              <EditPageLink
                repository="moyarich/css-custom-properties"
                path={`docs/${page.file}`}
                label="Edit this page on GitHub"
              />
            </>
          )}
        />
      </main>
    </div>
  );
}

export function App() {
  return (
    <RuntimeProvider runtimes={[exampleRuntime]}>
      <MDXProvider
        components={{ a: DocumentationLink, ResolverDemo, PreviewCodeEditor }}
      >
        <HashRouter>
          <Pages />
        </HashRouter>
      </MDXProvider>
    </RuntimeProvider>
  );
}
