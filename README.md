# @moyarich/css-custom-properties

Resolve and analyze CSS custom properties in JavaScript and TypeScript without a DOM or editor dependency. Useful for theme tooling, design tokens, and static CSS transforms.

[Documentation and runnable examples](https://moyarich.github.io/css-custom-properties/#/docs)

## Installation

Install from your configured package registry:

```sh
npm install @moyarich/css-custom-properties
```

For GitHub Packages, configure the scope and authentication as described in the [GitHub Packages documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry).

## Quick start

```ts
import { resolveCustomProperties } from "@moyarich/css-custom-properties";

const theme = {
  "--brand": "#2563eb",
  "--primary": "var(--brand)",
};

resolveCustomProperties("1px solid var(--primary)", theme);
// "1px solid #2563eb"
```

## API

| Function                            | Purpose                                                    |
| ----------------------------------- | ---------------------------------------------------------- |
| `resolveCustomProperties`           | Substitute CSS variable references using a supplied map    |
| `isCustomProperty`                  | Recognize names starting with `--`                         |
| `hasCustomPropertyReference`        | Detect variable references outside strings and comments    |
| `collectCustomProperties`           | Filter a declaration object to custom properties           |
| `mergeCustomProperties`             | Combine maps, with later maps taking precedence            |
| `extractCustomPropertyDeclarations` | Discover stylesheet declarations with their source context |
| `indexCustomPropertyDeclarations`   | Index agreeing values and report conflicts                 |

Resolution returns a string or `null` if a reference cannot be resolved. The library does not compute the CSS cascade, selector specificity, inheritance, media conditions, or CSS math.

See the documentation for examples of fallback resolution, cycles, theme overrides, stylesheet extraction, and conservative substitution.
