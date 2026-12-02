import { test } from "node:test";
import assert from "node:assert/strict";
import {
  resolveCustomProperties,
  hasCustomPropertyReference,
  collectCustomProperties,
  mergeCustomProperties,
} from "../dist/index.js";

test("resolves nested references without altering case", () => {
  assert.equal(
    resolveCustomProperties("var(--Brand)", {
      "--Brand": "var(--base)",
      "--base": "red",
      "--brand": "blue",
    }),
    "red",
  );
});

test("supports missing fallbacks and conservative mode", () => {
  assert.equal(resolveCustomProperties("var(--missing, blue)", {}), "blue");
  assert.equal(
    resolveCustomProperties(
      "var(--missing, blue)",
      {},
      {
        allowFallbackForMissing: false,
      },
    ),
    null,
  );
});

test("rejects cycles without a fallback", () => {
  assert.equal(
    resolveCustomProperties("var(--a)", {
      "--a": "var(--b)",
      "--b": "var(--a)",
    }),
    null,
  );
});

test("ignores quoted and commented references", () => {
  assert.equal(hasCustomPropertyReference('"var(--a)" /* var(--b) */'), false);
});

test("collects and merges known properties", () => {
  assert.deepEqual(
    mergeCustomProperties(
      collectCustomProperties({ "--A": " red ", color: "blue" }),
      { "--A": "green", "--a": "blue" },
    ),
    { "--A": "green", "--a": "blue" },
  );
});
