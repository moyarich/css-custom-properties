import { HashRouter, Navigate, NavLink, useLocation } from "react-router-dom";
import { RegistryRoutes } from "@moyarich/moyaforge/registry-routes";
import { DocumentationLink } from "@moyarich/moyaforge/headless";
import { MDXProvider } from "@mdx-js/react";
import { routes } from "virtual:moyaforge-mdx/metadata";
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
            <NavLink key={page.path} to={page.path}>
              {page.title}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main>
        <RegistryRoutes
          fallback={<p>Loading documentation…</p>}
          notFound={<h1>Page not found</h1>}
          renderPage={(_page, content) => content}
        />
      </main>
    </div>
  );
}

export function App() {
  return (
    <MDXProvider components={{ a: DocumentationLink, ResolverDemo }}>
      <HashRouter>
        <Pages />
      </HashRouter>
    </MDXProvider>
  );
}
