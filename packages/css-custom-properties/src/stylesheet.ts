import postcss from "postcss";
import type { CustomPropertyMap } from "./index";

/** A declaration in source order, with its surrounding rule context. */
export interface CustomPropertyDeclaration {
  name: string;
  value: string;
  important: boolean;
  selector: string | null;
  atRules: readonly string[];
  /** Zero-based UTF-16 offset into the stylesheet. */
  offset: number;
}

/** Discover custom property declarations without evaluating selectors or conditions.
 * Invalid CSS throws a PostCSS syntax error. @property descriptors are not declarations.
 */
export function extractCustomPropertyDeclarations(
  css: string,
): CustomPropertyDeclaration[] {
  const declarations: CustomPropertyDeclaration[] = [];
  postcss.parse(css).walkDecls((decl) => {
    if (!decl.prop.startsWith("--")) return;
    const atRules: string[] = [];
    let selector: string | null = null;
    let parent = decl.parent;
    while (parent && parent.type !== "root" && parent.type !== "document") {
      if (parent.type === "atrule") {
        if (
          parent.name.toLowerCase() === "property" ||
          /(?:^|-)keyframes$/i.test(parent.name)
        )
          return;
        atRules.unshift(
          `@${parent.name}${parent.params ? " " + parent.params : ""}`,
        );
      } else if (parent.type === "rule") {
        selector =
          selector === null
            ? parent.selector
            : `${parent.selector} { ${selector} }`;
      }
      parent = parent.parent;
    }
    declarations.push({
      name: decl.prop,
      value: decl.value,
      important: decl.important ?? false,
      selector,
      atRules,
      offset: decl.source?.start?.offset ?? 0,
    });
  });
  return declarations;
}

/** Values that agree across all discovered declarations, and names whose values differ.
 * This is a document-wide index, not a computed style or cascade result.
 */
export interface CustomPropertyIndex {
  values: CustomPropertyMap;
  conflicts: readonly string[];
}

/** Index only unambiguous values. Conflicting declarations are deliberately omitted. */
export function indexCustomPropertyDeclarations(
  declarations: readonly CustomPropertyDeclaration[],
): CustomPropertyIndex {
  const values: Record<string, string> = {};
  const conflicts = new Set<string>();
  for (const { name, value } of declarations) {
    if (conflicts.has(name)) continue;
    if (Object.hasOwn(values, name) && values[name] !== value) {
      delete values[name];
      conflicts.add(name);
    } else {
      values[name] = value;
    }
  }
  return { values, conflicts: [...conflicts] };
}
