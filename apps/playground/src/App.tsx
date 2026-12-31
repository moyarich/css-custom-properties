import { HashRouter, Navigate, useLocation, useNavigate } from "react-router-dom";
import { RegistryRoutes } from "@moyarich/moyaforge/registry-routes";
import { DocumentationLink } from "@moyarich/moyaforge/headless";
import { MDXProvider } from "@mdx-js/react";
import { routes } from "virtual:moyaforge-mdx/metadata";
import { DocumentationSite } from "@moyarich/moyaforge-ui/components/Layout/DocumentationSite";
import { PreviewCodeEditor } from "@moyarich/moyaforge-ui/components/PreviewCodeEditor";
import { RuntimeProvider } from "@moyarich/moyaforge-ui/components/RuntimeProvider";
import { exampleRuntime } from "./exampleRuntime";
import { ResolverDemo } from "./ResolverDemo";

function Pages() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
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
      outline={null}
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
        components={{ a: DocumentationLink, ResolverDemo, PreviewCodeEditor }}
      >
        <HashRouter>
          <Pages />
        </HashRouter>
      </MDXProvider>
    </RuntimeProvider>
  );
}
