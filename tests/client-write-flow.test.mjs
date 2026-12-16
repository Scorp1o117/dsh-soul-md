import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../client.js", import.meta.url), "utf8");

function mountSwitcher(scope, surface = "soul-md-persona", browser = {}) {
  let bundle;
  const window = { confirm: () => true, __ModuleLoader__: { load(value) { bundle = value; } } };
  vm.runInNewContext(source, { window, ...browser });

  const state = [];
  let cursor = 0;
  const react = {
    createElement(type, props, ...children) { return { type, props: props ?? {}, children: children.flat() }; },
    useState(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = typeof initial === "function" ? initial() : initial;
      return [state[index], (value) => { state[index] = typeof value === "function" ? value(state[index]) : value; }];
    },
    useRef(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = { current: initial };
      return state[index];
    },
    useEffect() {},
  };
  const callbacks = new Map();
  const plugin = bundle.factory((name) => {
    assert.equal(name, "react");
    return react;
  });
  plugin.apply({
    locale: { bind: () => (key) => key, register: () => () => {} },
    effect: (fn) => fn(),
    configForms: { get: () => scope },
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta, fn) => callbacks.set(meta.id ?? meta.name, fn),
    },
  });
  const element = callbacks.get(surface)({ sessionId: "s1" });
  return () => {
    cursor = 0;
    return element.type(element.props);
  };
}

function find(tree, type) {
  if (tree?.type === type) return tree;
  for (const child of tree?.children ?? []) {
    const match = find(child, type);
    if (match) return match;
  }
  return null;
}

test("session switcher reports a refused write, rolls back, and blocks another choice while pending", async () => {
  const snapshot = {
    status: "ready", revision: 1,
    value: { cards: { A: "one", B: "two" }, sessions: { s1: "A" } },
  };
  let settle;
  let writes = 0;
  const scope = {
    getSnapshot: () => snapshot,
    mutate() { writes++; return new Promise((resolve) => { settle = resolve; }); },
  };
  const render = mountSwitcher(scope);
  find(render(), "select").props.onChange({ target: { value: "B" } });
  const pending = render();
  assert.equal(find(pending, "select").props.disabled, true);
  find(pending, "select").props.onChange({ target: { value: "A" } });
  assert.equal(writes, 1);

  settle();
  await new Promise((resolve) => setImmediate(resolve));
  const settled = render();
  assert.equal(find(settled, "select").props.value, "A");
  assert.equal(find(settled, "select").props.disabled, false);
  assert.match(settled.children.at(-1).children.join(" "), /notApplied/);
});

function allNodes(tree) {
  return [tree, ...(tree?.children ?? []).flatMap(allNodes)].filter((node) => node && typeof node === "object");
}

function cardRow(render, name) {
  return allNodes(render()).find((node) => node.type === "li" && node.props.key === name);
}

function editCard(render, name) {
  allNodes(cardRow(render, name)).find((node) => node.type === "button").props.onClick();
}

function cardMemoryToggle(render) {
  const field = allNodes(render()).find((node) => node.props?.className === "sm-editor-memory");
  return allNodes(field).find((node) => node.type === "input");
}

function submitCard(render) {
  find(render(), "form").props.onSubmit({ preventDefault() {} });
}

test("per-card memory toggles preserve other settings and survive remount", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: {
    cards: { A: "one", B: "two" }, memory: { disabledCards: ["B"], hiddenSetting: "preserve" },
  } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      calls++;
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
      return true;
    },
  };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  editCard(render, "B");
  assert.equal(cardMemoryToggle(render).props.checked, false);
  editCard(render, "A");
  assert.equal(cardMemoryToggle(render).props.checked, true);
  cardMemoryToggle(render).props.onChange({ target: { checked: false } });
  assert.equal(calls, 0, "memory changes are part of the edit draft");
  submitCard(render);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(Array.from(snapshot.value.memory.disabledCards), ["B", "A"]);
  assert.equal(snapshot.value.memory.hiddenSetting, "preserve");
  const remounted = mountSwitcher(scope, "plugins.bundle.config");
  editCard(remounted, "A");
  assert.equal(cardMemoryToggle(remounted).props.checked, false);
  editCard(remounted, "B");
  cardMemoryToggle(remounted).props.onChange({ target: { checked: true } });
  submitCard(remounted);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(Array.from(snapshot.value.memory.disabledCards), ["A"]);
  assert.equal(cardMemoryToggle(remounted, "B").props.checked, true);
  assert.equal(calls, 2);
});

const saveState = (render) => allNodes(render()).find((node) => node.props?.className === "sm-save-state")?.props["data-state"];

test("a refused card save keeps the draft and reports failure until the draft is reverted", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: { A: "one" }, memory: {} } };
  const scope = { getSnapshot: () => snapshot, async mutate() { return true; } };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  editCard(render, "A");
  cardMemoryToggle(render).props.onChange({ target: { checked: false } });
  submitCard(render);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(cardMemoryToggle(render).props.checked, false);
  assert.equal(snapshot.value.memory.disabledCards, undefined);
  assert.ok(allNodes(render()).some((node) => node.props?.role === "alert" && node.children.join(" ").includes("notApplied")));
  assert.equal(saveState(render), "failed");
  allNodes(render()).find((node) => node.type === "button" && node.children.includes("libraryReset")).props.onClick();
  assert.equal(cardMemoryToggle(render).props.checked, true);
});

test("deleting a disabled default card clears its cover and settings in the same revision-fenced write", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: {
    cards: { A: "one", B: "two" }, cardCovers: { A: "dune", B: "tide" }, active: "B", memory: { disabledCards: ["A", "B"], inject: true },
  } };
  let recorded;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      recorded = JSON.parse(JSON.stringify(ops));
      for (const op of ops) {
        if (op.op === "unset") delete snapshot.value[op.path[0]];
        else snapshot.value[op.path[0]] = op.value;
      }
      snapshot.revision++;
      return true;
    },
  };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  editCard(render, "B");
  allNodes(render()).find((node) => node.type === "button" && node.children.includes("deleteCard")).props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(recorded, [
    { op: "set", path: ["cards"], value: { A: "one" } },
    { op: "unset", path: ["active"] },
    { op: "set", path: ["cardCovers"], value: { A: "dune" } },
    { op: "set", path: ["memory"], value: { disabledCards: ["A"], inject: true } },
  ]);
  assert.equal(cardRow(render, "B"), undefined);
});

test("the card editor merges independent changes and rejects an overwritten draft field", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: { A: "original", B: "other" } } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      calls++;
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
    },
  };
  const render = mountSwitcher(scope, "main");
  editCard(render, "A");
  const editText = (value) => find(render(), "textarea").props.onChange({ target: { value } });
  const swatch = (name) => allNodes(render()).find((node) => node.props?.["aria-label"] === name);
  editText("draft");
  snapshot.value.cards.A = "changed by soul_update";
  submitCard(render);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 0);
  assert.equal(find(render(), "textarea").props.value, "draft");
  assert.ok(allNodes(render()).some((node) => node.props?.role === "alert" && node.children.join(" ").includes("libraryCardChanged")));
  assert.equal(saveState(render), "conflict");

  allNodes(render()).find((node) => node.type === "button" && node.children.includes("libraryReset")).props.onClick();
  swatch("coverOrbit").props.onClick();
  snapshot.value.cards.A = "another model update";
  snapshot.value.cardCovers = { B: "grove" };
  submitCard(render);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(snapshot.value.cards.A, "another model update");
  assert.deepEqual(JSON.parse(JSON.stringify(snapshot.value.cardCovers)), { A: "orbit", B: "grove" });
  assert.equal(swatch("coverOrbit").props["aria-pressed"], true);
  assert.equal(saveState(render), "saved");
});

test("a processed custom cover is saved separately and can be reverted to automatic", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: { A: "original" } } };
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops) {
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
    },
  };
  const cover = "data:image/webp;base64,UklGRg==";
  let closed = false;
  const browser = {
    document: {
      querySelector: () => ({}),
      createElement: () => ({
        getContext: () => ({ fillRect() {}, drawImage() {} }),
        toDataURL: () => cover,
      }),
    },
    createImageBitmap: async () => ({ width: 800, height: 600, close() { closed = true; } }),
  };
  const render = mountSwitcher(scope, "main", browser);
  editCard(render, "A");
  const file = allNodes(render()).find((node) => node.type === "input" && node.props.type === "file");
  file.props.onChange({ currentTarget: { files: [{ type: "image/svg+xml", size: 100 }] } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(allNodes(render()).some((node) => node.props?.role === "alert" && node.children.join(" ").includes("libraryCoverInvalid")));
  file.props.onChange({ currentTarget: { files: [{ type: "image/png", size: 100 }] } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(closed, true);
  assert.equal(find(render(), "img").props.src, cover);
  assert.equal(snapshot.value.cardCovers, undefined);

  submitCard(render);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(snapshot.value.cardCovers.A, cover);
  assert.equal(snapshot.value.cards.A, "original");
  const remounted = mountSwitcher(scope, "main", browser);
  assert.equal(find(remounted(), "img").props.src, cover);
  editCard(remounted, "A");
  allNodes(remounted()).find((node) => node.props?.["aria-label"] === "libraryCoverAuto").props.onClick();
  submitCard(remounted);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(Object.hasOwn(snapshot.value.cardCovers, "A"), false);
  assert.equal(find(remounted(), "img"), null);
});

test("settings show the new defaults without rewriting an untouched configuration", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: {}, memory: {} } };
  let calls = 0;
  const scope = { getSnapshot: () => snapshot, async mutate() { calls++; return true; } };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  const field = (key) => allNodes(render()).find((node) => node.type === "label" && node.props.key === key);
  const control = (key) => allNodes(field(key)).find((node) => node.type === "select" || node.type === "input");
  assert.equal(control("layered").props.checked, true);
  assert.equal(control("scope").props.value, "persona");
  assert.equal(control("coreSeparate").props.checked, false);
  assert.equal(control("coreInjectMaxChars").props.value, "8000");
  assert.equal(control("recall").props.value, "keyword");
  assert.equal(control("recallPlacement").props.value, "context");
  assert.equal(control("indexMode").props.value, "all");
  assert.equal(control("compactionRecall").props.checked, true);
  const skipLabel = allNodes(render()).find((node) => node.type === "label"
    && allNodes(node).some((child) => child.children?.includes("fieldSkipSubagents")));
  assert.equal(allNodes(skipLabel).find((node) => node.type === "input").props.checked, true);
  allNodes(render()).find((node) => node.props?.className === "sm-category"
    && allNodes(node).some((child) => child.children?.includes("librarySettingsMemory"))).props.onClick();
  allNodes(render()).filter((node) => node.type === "button" && node.children.includes("save")).at(-1).props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 0);
});

test("memory scope, core budget and recall settings save through one revision fence and survive remount", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: {
    cards: {}, memory: { inject: true, layered: true, recall: "off", indexMode: "all", compactionRecall: false, hiddenSetting: "preserve" },
  } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      calls++;
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
      return true;
    },
  };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  const field = (key) => allNodes(render()).find((node) => node.type === "label" && node.props.key === key);
  const control = (key) => allNodes(field(key)).find((node) => node.type === "select" || node.type === "input");
  control("scope").props.onChange({ target: { value: "global" } });
  control("coreSeparate").props.onChange({ target: { checked: true } });
  control("coreInjectMaxChars").props.onChange({ target: { value: "1200" } });
  control("recall").props.onChange({ target: { value: "keyword" } });
  control("recallPlacement").props.onChange({ target: { value: "system" } });
  control("indexMode").props.onChange({ target: { value: "recall" } });
  control("compactionRecall").props.onChange({ target: { checked: true } });
  control("recallMaxTopics").props.onChange({ target: { value: "3" } });
  const save = () => allNodes(render()).filter((node) => node.type === "button" && node.children.includes("save")).at(-1);
  save().props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(snapshot.value.memory.scope, "global");
  assert.equal(snapshot.value.memory.coreSeparate, true);
  assert.equal(snapshot.value.memory.coreInjectMaxChars, 1200);
  assert.equal(snapshot.value.memory.recall, "keyword");
  assert.equal(snapshot.value.memory.recallPlacement, "system");
  assert.equal(snapshot.value.memory.indexMode, "recall");
  assert.equal(snapshot.value.memory.compactionRecall, true);
  assert.equal(snapshot.value.memory.recallMaxTopics, 3);
  assert.equal(snapshot.value.memory.hiddenSetting, "preserve");
  const remounted = mountSwitcher(scope, "plugins.bundle.config");
  const nodes = allNodes(remounted());
  assert.ok(nodes.some((node) => node.type === "select" && node.props.value === "global"));
  assert.ok(nodes.some((node) => node.type === "input" && node.props.value === "1200"));
  assert.ok(nodes.some((node) => node.type === "select" && node.props.value === "keyword"));
  assert.ok(nodes.some((node) => node.type === "select" && node.props.value === "recall"));
  control("compactionRecall").props.onChange({ target: { checked: false } });
  save().props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(snapshot.value.memory.compactionRecall, false);
  control("recallMaxTopics").props.onChange({ target: { value: "21" } });
  save().props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 2, "invalid result limit must not be sent to the host");
});

test("the memory directory field saves text and can reset to the default", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: {
    cards: {}, memory: { dir: "D:\\memory" },
  } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      calls++;
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
      return true;
    },
  };
  const render = mountSwitcher(scope, "plugins.bundle.config");
  const control = () => allNodes(render()).find((node) => node.type === "label" && node.props.key === "dir")
    && allNodes(allNodes(render()).find((node) => node.type === "label" && node.props.key === "dir"))
      .find((node) => node.type === "input");
  assert.equal(control().props.type, "text");
  assert.equal(control().props.value, "D:\\memory");
  control().props.onChange({ target: { value: "relative/memory" } });
  const save = () => allNodes(render()).filter((node) => node.type === "button" && node.children.includes("save")).at(-1);
  save().props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(snapshot.value.memory.dir, "relative/memory");

  const remounted = mountSwitcher(scope, "plugins.bundle.config");
  assert.ok(allNodes(remounted()).some((node) => node.type === "input" && node.props.value === "relative/memory"));
  const remountControl = allNodes(allNodes(remounted()).find((node) => node.type === "label" && node.props.key === "dir"))
    .find((node) => node.type === "input");
  remountControl.props.onChange({ target: { value: "" } });
  allNodes(remounted()).filter((node) => node.type === "button" && node.children.includes("save")).at(-1).props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 2);
  assert.equal(snapshot.value.memory.dir, "");
});

test("appearance imports only safe palettes and follows the host for an unavailable saved theme", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: { A: "original" } } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate(ops, revision) {
      assert.equal(revision, snapshot.revision);
      calls++;
      for (const op of ops) snapshot.value[op.path[0]] = op.value;
      snapshot.revision++;
    },
  };
  const render = mountSwitcher(scope, "main");
  const button = (key) => allNodes(render()).find((node) => node.type === "button" && node.children.includes(key));
  allNodes(render()).find((node) => node.props?.className === "sm-category"
    && allNodes(node).some((child) => child.children?.includes("librarySettingsAppearance"))).props.onClick();
  const enterJson = (value) => find(render(), "textarea").props.onChange({ target: { value: JSON.stringify(value) } });
  const theme = { version: 1, name: "Paper", base: "light", colors: { background: "#fafafa" } };
  enterJson({ ...theme, colors: { surface: "url(https://example.invalid)" } });
  button("themeImport").props.onClick();
  assert.equal(calls, 0);
  assert.ok(allNodes(render()).some((node) => node.props?.role === "alert" && node.children.includes("themeInvalid")));

  enterJson(theme);
  button("themeImport").props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(snapshot.value.appearance.selection, "custom:Paper");
  assert.deepEqual(JSON.parse(JSON.stringify(snapshot.value.appearance.themes)), [theme]);
  const remounted = mountSwitcher(scope, "plugins.bundle.config");
  assert.equal(remounted().props.style["--sm-paper"], "#fafafa");
  assert.equal(snapshot.value.cards.A, "original");
  snapshot.value.appearance.selection = "custom:Missing";
  assert.equal(remounted().props["data-theme"], "host");
});

test("creating reserved global card names is refused", async () => {
  const snapshot = { status: "ready", writable: true, revision: 1, value: { cards: {}, memory: {} } };
  let calls = 0;
  const scope = {
    getSnapshot: () => snapshot,
    async mutate() { calls++; return true; },
  };
  const render = mountSwitcher(scope, "main");
  const byClass = (name) => allNodes(render()).find((node) => node.type === "button" && String(node.props?.className || "").split(" ").includes(name));
  const openNew = () => {
    const close = byClass("sm-editor-close");
    if (close) close.props.onClick();
    byClass("is-primary").props.onClick({ currentTarget: null });
  };
  const nameInput = () => allNodes(render()).find((node) => node.type === "input" && node.props.type === "text");
  const contentInput = () => find(render(), "textarea");
  for (const name of ["global", "Global", "global."]) {
    openNew();
    nameInput().props.onChange({ target: { value: name } });
    contentInput().props.onChange({ target: { value: "persona body" } });
    submitCard(render);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(calls, 0);
    assert.deepEqual(Object.keys(snapshot.value.cards), []);
    assert.ok(allNodes(render()).some((node) => node.props?.role === "alert" && node.children.join(" ").includes("libraryCardExists")));
  }
});
