# Changelog

## 0.1.0 - 2026-12-19

Initial release.

- Resolve CSS custom property references against supplied maps, including nested references, fallbacks, cycle detection and case-sensitive property names.
- Detect custom property references while ignoring comments and quoted strings.
- Collect and merge custom property maps.
- Discover custom property declarations in stylesheets with selector, at-rule, importance and source-offset context.
- Index unambiguous values and report conflicts without evaluating the CSS cascade.
- Provide runnable TypeScript examples and an interactive resolver in the documentation playground.
- Document every public function with runnable examples, including fallback behavior, map composition, stylesheet analysis, and a complete resolution workflow.
- Link each documentation page to its own MDX source using MoyaForge's EditPageLink.
