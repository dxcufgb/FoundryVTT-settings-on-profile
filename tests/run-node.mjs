// node tests/run-node.mjs — the sync rules, without Foundry.
import assert from "node:assert/strict";
import { decide, nextStamp, changedKeys } from "../scripts/sync.js";

const empty = { stamp: 0, values: {} };
const saved = { stamp: 100, values: { "core.a": "1", "mod.b": "\"x\"" } };

// A brand-new browser with nothing saved yet uploads; with something saved, it restores.
assert.equal(decide(empty, 0, { "core.a": "1" }), "push");
assert.equal(decide(saved, 0, {}), "pull");
// Another browser saved after this one last synced: restore.
assert.equal(decide(saved, 50, { "core.a": "2" }), "pull");
// Up to date and the same: nothing. Up to date but changed locally: upload.
assert.equal(decide(saved, 100, { "core.a": "1" }), "none");
assert.equal(decide(saved, 100, { "core.a": "2" }), "push");
assert.equal(decide(saved, 100, { "core.c": "3" }), "push");
assert.equal(decide(empty, 0, {}), "none");

// A save always goes above the saved stamp, even when this clock runs behind.
assert.equal(nextStamp(saved, 500), 500);
assert.equal(nextStamp(saved, 10), 101);

// A pull writes only the keys that differ.
assert.deepEqual(changedKeys(saved, { "core.a": "1", "mod.b": "\"y\"" }), ["mod.b"]);
assert.deepEqual(changedKeys(saved, {}), ["core.a", "mod.b"]);

console.log("sync rules: all checks passed");
