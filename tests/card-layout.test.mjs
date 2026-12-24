import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../client.js", import.meta.url), "utf8");
const hostSource = readFileSync(new URL("../index.js", import.meta.url), "utf8");

test("schema exposes cardLayout with a landscape default", async () => {
  const { Config } = await import("../index.js");
  const defaults = Config({}).get();
  assert.equal(defaults.cardLayout, "landscape");
  assert.equal(Config({ cardLayout: "portrait" }).get().cardLayout, "portrait");
  assert.match(hostSource, /cardLayout: z\.union\(\[z\.const\("landscape"\), z\.const\("portrait"\)\]\)\.default\("landscape"\)/);
});

test("prepareCover keeps the whole image instead of center-cropping", () => {
  const start = source.indexOf("async function prepareCover");
  assert.notEqual(start, -1);
  const body = source.slice(start, source.indexOf("\n    }\n", start) + 7);
  assert.doesNotMatch(body, /cropWidth|cropHeight/);
  assert.doesNotMatch(body, /(bitmap\.width - .*)\/2/);
  assert.match(body, /longEdge \/ Math\.max\(bitmap\.width, bitmap\.height\)/);
  assert.match(body, /drawImage\(bitmap, 0, 0, canvas\.width, canvas\.height\)/);
});

test("displayed covers letterbox with the paper tone instead of cropping", () => {
  assert.match(source, /\.sm-cover-image\{position:absolute;inset:0;z-index:3;width:100%;height:100%;object-fit:contain;background:var\(--sm-paper,#f7f4ed\)\}/);
});

test("gallery and editor share the frame ratio per layout", () => {
  // landscape keeps the shipped look for existing settings
  assert.match(source, /\.sm-card \.sm-cover\{aspect-ratio:1\.36;/);
  assert.match(source, /\.sm-editor-rail > \.sm-cover\{max-width:260px;border-radius:9px;aspect-ratio:1\.36\}/);
  // portrait swaps both frames to 3:4
  assert.match(source, /\.sm-library\[data-card-layout=portrait\] \.sm-card \.sm-cover,\n\.sm-library\[data-card-layout=portrait\] \.sm-editor-rail > \.sm-cover\{aspect-ratio:3\/4\}/);
  // the root node carries the setting for CSS and tests
  assert.match(source, /var cardLayout = value\.cardLayout === "portrait" \? "portrait" : "landscape";/);
  assert.match(source, /"data-card-layout": cardLayout/);
});

test("the appearance section has a layout row that saves immediately", () => {
  assert.match(source, /settingGroup\(t\("cardLayout"\), t\("cardLayoutHint"\),/);
  assert.match(source, /runWrite\(\[\{ op: "set", path: \["cardLayout"\], value: event\.target\.value \}\]\)/);
  assert.match(source, /h\("option", \{ value: "landscape" \}, t\("cardLayoutLandscape"\)\)/);
  assert.match(source, /h\("option", \{ value: "portrait" \}, t\("cardLayoutPortrait"\)\)/);
});

test("localization covers the new setting in both dictionaries", () => {
  let bundle, dictionaries;
  vm.runInNewContext(source, { window: { __ModuleLoader__: { load(value) { bundle = value; } } } });
  const locale = {
    register(_ns, value) { dictionaries = value; return () => {}; },
    bind() { return () => ""; },
  };
  bundle.factory(() => ({ createElement: () => ({}) })).apply({
    locale,
    effect: (fn, label) => label?.includes("bridge preview scanner") ? () => {} : fn(),
    configForms: { get: () => ({ getSnapshot: () => ({ status: "ready", value: {} }) }) },
    connection: {},
    slots: { inject: (_name, fn) => fn(), register: () => () => {} },
  });
  assert.deepEqual(Object.keys(dictionaries).sort(), ["en", "ru", "zh"]);
  for (const key of ["cardLayout", "cardLayoutChoice", "cardLayoutHint", "cardLayoutLandscape", "cardLayoutPortrait"]) {
    assert.equal(typeof dictionaries.zh[key], "string", key);
    assert.equal(typeof dictionaries.en[key], "string", key);
    assert.equal(typeof dictionaries.ru[key], "string", key);
    assert.ok(dictionaries.zh[key].trim(), key);
    assert.ok(dictionaries.en[key].trim(), key);
    assert.ok(dictionaries.ru[key].trim(), key);
  }
  assert.doesNotMatch(dictionaries.zh.libraryCoverUploadHint, /居中裁剪|会裁剪/);
  assert.doesNotMatch(dictionaries.en.libraryCoverUploadHint, /cropped to the center/);
  assert.doesNotMatch(dictionaries.ru.libraryCoverUploadHint, /по центру|центральн/);
});
