import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../client.js", import.meta.url), "utf8");

test("library editor closes on Escape and keeps actions reachable", () => {
  assert.match(source, /event\.key === "Escape"[\s\S]{0,120}closeEditor\(\)/);
  assert.match(source, /\.sm-editor-actions\{position:sticky;bottom:0/);
});

test("library cards are native buttons with a visible focus ring and aria label", () => {
  assert.match(source, /type: "button", className: "sm-card"[\s\S]{0,200}"aria-label"/);
  assert.match(source, /\.sm-card:focus-visible\{outline:3px solid var\(--sm-focus\)/);
});

test("library theme tokens cover light and host dark theme", () => {
  assert.match(source, /body\[data-ds-dark-theme\] \.sm-library\{--sm-paper/);
});
