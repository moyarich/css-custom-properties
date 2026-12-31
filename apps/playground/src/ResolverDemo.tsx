import { useState } from "react";
import { resolveCustomProperties } from "@moyarich/css-custom-properties";

export function ResolverDemo() {
  const [expression, setExpression] = useState("var(--primary, blue)");
  const [values, setValues] = useState(
    JSON.stringify(
      {
        "--primary": "var(--brand)",
        "--brand": "#2563eb",
      },
      null,
      2,
    ),
  );
  const [allowFallbackForMissing, setAllowFallbackForMissing] = useState(true);
  let result: string | null = null;
  let error = "";
  try {
    const parsed: unknown = JSON.parse(values);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      Object.values(parsed).some((value) => typeof value !== "string")
    ) {
      throw new Error(
        "Enter a JSON object of custom property names and string values.",
      );
    }
    result = resolveCustomProperties(
      expression,
      parsed as Record<string, string>,
      {
        allowFallbackForMissing,
      },
    );
  } catch (cause) {
    error = cause instanceof Error ? cause.message : String(cause);
  }
  return (
    <section className="demo" aria-label="Custom property resolver">
      <div className="demo-inputs">
        <h2>Input</h2>
        <label>
          Expression
          <input
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
          />
        </label>
        <label>
          Custom properties
          <textarea
            rows={7}
            value={values}
            onChange={(event) => setValues(event.target.value)}
          />
        </label>
        <label className="option">
          <input
            type="checkbox"
            checked={allowFallbackForMissing}
            onChange={(event) => setAllowFallbackForMissing(event.target.checked)}
          />{" "}
          Allow missing-property fallbacks
        </label>
      </div>
      <div className="demo-result">
        <h2>Result</h2>
        <span
          className="demo-status"
          data-state={error ? "error" : result === null ? "unresolved" : "resolved"}
        >
          {error ? "Invalid input" : result === null ? "Unresolved" : "Resolved"}
        </span>
        <output aria-live="polite">
          {error || (result === null ? "Unresolved" : result)}
        </output>
        <p>Results update automatically as you edit the inputs.</p>
      </div>
    </section>
  );
}
