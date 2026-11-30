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
  assert.match(source, /body\[data-ds-dark-theme\] \.sm-library:not\(\[data-theme=light\]\)/);
  assert.match(source, /\.sm-library\[data-theme=dark\]\{--sm-paper/);
});

test("view switch moves only a selection pill", () => {
  assert.match(source, /className: "sm-library-nav-pill", "aria-hidden": true/);
  assert.match(source, /\.sm-library-nav\[data-view=settings\] \.sm-library-nav-pill\{transform:translateX\(100%\)\}/);
});

test("card hover motion is gated on hover-capable pointers and reduced motion removes movement", () => {
  assert.doesNotMatch(source, /^\.sm-card:hover/m);
  assert.match(source, /@media \(hover:hover\)\{\n  \.sm-card:hover:not\(:disabled\)\{/);
  assert.match(source, /prefers-reduced-motion:reduce\)\{\.sm-library \*\{transition:none!important;animation:none!important\}/);
});

test("save state slot covers saving, saved, failed and conflict", () => {
  for (const state of ["saving", "conflict", "failed", "saved"]) assert.match(source, new RegExp(`${state}: t\\(`));
  assert.match(source, /librarySaveConflict: "/);
});
