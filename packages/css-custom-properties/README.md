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

The initial API supports nested references, fallback values, case-sensitive names, comment-aware reference discovery, and declaration-map collection and merging. It also discovers custom property declarations in stylesheets.

## Installation

Configure the `@moyarich` scope for GitHub Packages, then install the package:

```sh
npm install @moyarich/css-custom-properties
```

See the [GitHub Packages documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry) for registry configuration and authentication.

[Documentation and runnable examples](https://moyarich.github.io/css-custom-properties/#/docs)

## Discover declarations in CSS

```ts
import {
  extractCustomPropertyDeclarations,
  indexCustomPropertyDeclarations,
} from "@moyarich/css-custom-properties";

const declarations = extractCustomPropertyDeclarations(
  ":root { --brand: red; } .card { --brand: blue; --gap: 8px; }",
);
const { values, conflicts } = indexCustomPropertyDeclarations(declarations);
// values: { "--gap": "8px" }
// conflicts: ["--brand"]
```

Each declaration includes its selector, enclosing at-rules, importance and source offset. The index omits conflicting values instead of selecting a winner. It does not evaluate selector specificity, inheritance, media conditions or cascade layers. Use a known computed property map when those distinctions matter.
