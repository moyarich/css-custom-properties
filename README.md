# @moyarich/css-custom-properties

Resolve CSS custom properties from known values in JavaScript and TypeScript, without an editor or DOM dependency.

```ts
import { resolveCustomProperties } from "@moyarich/css-custom-properties";

resolveCustomProperties("var(--primary)", {
  "--primary": "var(--blue)",
  "--blue": "#2563eb",
});
// "#2563eb"
```

The initial API supports nested references, fallback values, case-sensitive names, comment-aware reference discovery, and declaration-map collection and merging. It does not yet discover declarations from stylesheets or compute selector specificity, inheritance or the cascade. The caller supplies known values.

The package is under initial development and has not been published.

[Playground](https://moyarich.github.io/css-custom-properties/)
