import { useState } from "react";
import {
  isCustomProperty,
  hasCustomPropertyReference,
  resolveCustomProperties,
  collectCustomProperties,
  mergeCustomProperties,
  extractCustomPropertyDeclarations,
  indexCustomPropertyDeclarations,
} from "@moyarich/css-custom-properties";

type Operation = "collect" | "merge" | "extract" | "index" | "detect" | "workflow";

function parseMap(value: unknown): Record<string, string> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.values(value).some((entry) => typeof entry !== "string")
  ) {
    throw new Error("Expected an object with string values.");
  }
  return value as Record<string, string>;
}

export function PropertyDemo({
  operation,
  initialInput,
}: {
  operation: Operation;
  initialInput: string;
}) {
  const [input, setInput] = useState(initialInput);
  const isCss = operation === "extract" || operation === "index" || operation === "workflow";
  let output = "";
  let error = false;
  try {
    let result: unknown;
    switch (operation) {
      case "detect":
        result = input.split("\n").map((value) => ({
          value,
          isCustomProperty: isCustomProperty(value),
          hasCustomPropertyReference: hasCustomPropertyReference(value),
        }));
        break;
      case "workflow": {
        const declarations = extractCustomPropertyDeclarations(input);
        const index = indexCustomPropertyDeclarations(declarations);
        const properties = mergeCustomProperties(index.values, {
          "--brand": "royalblue",
        });
        result = {
          declarations,
          index,
          properties,
          expressions: ["var(--gap)", "1px solid var(--brand)", "var(--missing, red)"].map(
            (expression) => ({
              expression,
              result: resolveCustomProperties(expression, properties, {
                allowFallbackForMissing: false,
              }) ?? expression,
            }),
          ),
        };
        break;
      }
      case "collect":
        result = collectCustomProperties(parseMap(JSON.parse(input)));
        break;
      case "merge": {
        const maps: unknown = JSON.parse(input);
        if (!Array.isArray(maps)) throw new Error("Expected an array of maps.");
        result = mergeCustomProperties(...maps.map(parseMap));
        break;
      }
      case "extract":
        result = extractCustomPropertyDeclarations(input);
        break;
      case "index":
        result = indexCustomPropertyDeclarations(
          extractCustomPropertyDeclarations(input),
        );
        break;
    }
    output = JSON.stringify(result, null, 2);
  } catch (cause) {
    error = true;
    output = cause instanceof Error ? cause.message : String(cause);
  }
  return (
    <section className="demo" aria-label={`Interactive ${operation} example`}>
      <div className="demo-inputs">
        <h2>Input</h2>
        <label>
          {isCss ? "Stylesheet" : operation === "detect" ? "Names or values (one per line)" : operation === "merge" ? "JSON maps" : "JSON declarations"}
          <textarea
            rows={9}
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
        </label>
        <button type="button" onClick={() => setInput(initialInput)}>
          Reset example
        </button>
      </div>
      <div className="demo-result">
        <h2>Result</h2>
        <span className="demo-status" data-state={error ? "error" : "resolved"}>
          {error ? "Invalid input" : "Valid input"}
        </span>
        <output aria-live="polite">{output}</output>
      </div>
    </section>
  );
}
