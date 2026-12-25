import assert from "node:assert/strict";
import { daysUntil, documentGap, expiryLevel } from "../lib/alerts.ts";

assert.equal(expiryLevel(null, "2026-12-25"), null);
assert.equal(expiryLevel("2026-12-24", "2026-12-25"), "doldu");
assert.equal(expiryLevel("2026-12-25", "2026-12-25"), "yaklasiyor");
assert.equal(expiryLevel("2027-02-23", "2026-12-25"), "yaklasiyor");
assert.equal(expiryLevel("2027-02-24", "2026-12-25"), null);
assert.equal(daysUntil("2026-12-25", "2026-12-25"), 0);
assert.equal(documentGap(["tamam", "eksik", "bekleniyor"]), 2);
console.log("check-alerts: ok");
