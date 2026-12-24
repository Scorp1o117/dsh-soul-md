import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import semver from "semver";
import { evaluatePluginCompatibility } from "@deepseek-ai/dsh-app-boot";

const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const COMPATIBLE_RANGE = ">=0.2.0-rc.2 || >=0.2.1-rc.1 || >=0.2.2-rc.1 || >=0.3.0-rc.3";
const DSH_SEAMS = [
  "@deepseek-ai/dsh-home-paths",
  "@deepseek-ai/dsh-settings",
  "@deepseek-ai/dsh-tools",
];

test("manifest records the verified latest and next hosts and keeps alpha unclaimed", () => {
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.5-rc.2"], "incompatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.5-rc.3"], "incompatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.7-rc.1"], "incompatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.7-rc.2"], "incompatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.2.0-rc.2"], "compatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.6-alpha.1"], "unknown");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.6-alpha.2"], "unknown");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.7-alpha.1"], "unknown");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.1.7-alpha.2"], "unknown");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.2.2-rc.2"], "compatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.3.0-rc.3"], "compatible");
  assert.equal(manifest.dsh.compatibility.dshReleases["0.3.0-rc.4"], "compatible");
  assert.equal(manifest.dsh.compatibility.node, manifest.engines.node);
  assert.deepEqual(manifest.dsh.compatibility.profiles, ["web", "desktop"]);
});

test("next host seams are pinned for repeatable development tests", () => {
  for (const name of DSH_SEAMS) {
    assert.equal(manifest.devDependencies[name], "0.3.0-rc.4");
    assert.equal(manifest.devDependencies["@deepseek-ai/dsh"], "0.3.0-rc.4");
    assert.equal(manifest.devDependencies["@deepseek-ai/dsh-system-prompt"], "0.3.0-rc.4");
    assert.equal(manifest.peerDependencies[name], COMPATIBLE_RANGE);
  }
});

test("0.3.0 prereleases match compatibility ranges under plain and DSH semver", () => {
  assert.equal(manifest.engines.dsh, COMPATIBLE_RANGE);
  assert.equal(manifest.dsh.compatibility.dsh, COMPATIBLE_RANGE);
  for (const version of ["0.3.0-rc.3", "0.3.0-rc.4", "0.3.0-rc.5", "0.3.0"]) {
    assert.equal(semver.satisfies(version, manifest.engines.dsh), true, "plain semver should match " + version);
    assert.equal(semver.satisfies(version, manifest.engines.dsh, { includePrerelease: true }), true,
      "DSH includePrerelease should match " + version);
    for (const name of DSH_SEAMS) {
      assert.equal(semver.satisfies(version, manifest.peerDependencies[name]), true,
        "peer range for " + name + " should match " + version);
    }
  }
  for (const version of ["0.2.0-rc.2", "0.2.1-rc.1", "0.2.2-rc.2"]) {
    assert.equal(semver.satisfies(version, manifest.engines.dsh), true, "prior host " + version + " must stay compatible");
  }
  for (const version of ["0.3.0-alpha.1", "0.3.0-rc.1", "0.3.0-rc.2"]) {
    assert.equal(semver.satisfies(version, manifest.engines.dsh), false,
      "plain semver should not claim unverified " + version);
  }
  assert.equal(semver.satisfies("18.3.1", manifest.peerDependencies.react), true);
  assert.equal(semver.satisfies("19.3.1", manifest.peerDependencies.react), true);
});

test("the installed DSH 0.3.0 compatibility gate accepts engines.dsh and DSH peers", () => {
  const peersOnly = { ...manifest, engines: { ...manifest.engines } };
  delete peersOnly.engines.dsh;
  for (const version of ["0.2.2-rc.2", "0.3.0-rc.3", "0.3.0-rc.4", "0.3.0-rc.5"]) {
    assert.equal(evaluatePluginCompatibility(manifest, {}, version), undefined,
      "engines.dsh must accept " + version);
    assert.equal(evaluatePluginCompatibility(peersOnly, {}, version), undefined,
      "DSH peer fallback must accept " + version);
  }
});
