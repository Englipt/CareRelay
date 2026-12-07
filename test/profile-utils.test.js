"use strict";

const assert = require("node:assert/strict");
const {
  CURRENT_VERSION, SHARE_PRESETS, getSharePreset, emptyProfile, migrateProfile, validateProfile,
  getReviewState, buildShareDocument
} = require("../dist/profile-utils.js");

function test(name, action) {
  try {
    action();
    process.stdout.write(`✓ ${name}\n`);
  } catch (error) {
    process.stderr.write(`✗ ${name}\n`);
    throw error;
  }
}

test("migrates a v0.1 profile without losing existing content", () => {
  const legacy = emptyProfile(new Date("2026-01-01T00:00:00Z"));
  legacy.version = "0.1";
  delete legacy.sharing.lastReviewedAt;
  legacy.person.preferredName = "Maya";
  const migrated = migrateProfile(legacy);
  assert.equal(migrated.version, CURRENT_VERSION);
  assert.equal(migrated.person.preferredName, "Maya");
  assert.equal(migrated.sharing.lastReviewedAt, "");
});

test("validates both supported import versions", () => {
  const current = emptyProfile(new Date("2026-01-01T00:00:00Z"));
  const legacy = JSON.parse(JSON.stringify(current));
  legacy.version = "0.1";
  delete legacy.sharing.lastReviewedAt;
  assert.equal(validateProfile(current).valid, true);
  assert.equal(validateProfile(legacy).valid, true);
});

test("rejects unexpected fields and malformed review dates", () => {
  const profile = emptyProfile(new Date("2026-01-01T00:00:00Z"));
  profile.secret = "unexpected";
  profile.sharing.lastReviewedAt = "01/02/2026";
  const result = validateProfile(profile);
  assert.equal(result.valid, false);
  assert(result.errors.some((error) => error.includes("Unexpected top-level field")));
  assert(result.errors.some((error) => error.includes("lastReviewedAt")));
});

test("reports missing, overdue, due-soon, and current review states", () => {
  const profile = emptyProfile(new Date("2026-01-01T00:00:00Z"));
  const today = new Date("2026-06-15T12:00:00Z");
  assert.equal(getReviewState(profile, today).key, "missing");
  profile.sharing.lastReviewedAt = "2026-01-01";
  profile.sharing.reviewDate = "2026-06-01";
  assert.equal(getReviewState(profile, today).key, "overdue");
  profile.sharing.reviewDate = "2026-06-20";
  assert.equal(getReviewState(profile, today).key, "due");
  profile.sharing.reviewDate = "2026-12-20";
  assert.equal(getReviewState(profile, today).key, "current");
});

test("creates a redacted sharing copy containing only selected sections", () => {
  const profile = emptyProfile(new Date("2026-01-01T00:00:00Z"));
  profile.person.preferredName = "Maya <demo>";
  profile.person.about = "Enjoys drawing";
  profile.safety.allergies = "Sensitive detail";
  profile.safety.primaryContact = "Private contact";
  const html = buildShareDocument(profile, ["about"], new Date("2026-01-02T00:00:00Z"));
  assert(html.includes("Enjoys drawing"));
  assert(html.includes("Maya &lt;demo&gt;"));
  assert.equal(html.includes("Sensitive detail"), false);
  assert.equal(html.includes("Private contact"), false);
});

test("provides bounded sharing presets without mutating their definitions", () => {
  const safety = getSharePreset("safety");
  assert.deepEqual(safety.sections, ["communication", "signals", "safety", "contact"]);
  safety.sections.push("about");
  assert.deepEqual(SHARE_PRESETS.safety.sections, ["communication", "signals", "safety", "contact"]);
  assert.equal(getSharePreset("unknown"), null);
});

process.stdout.write("All CareRelay profile tests passed.\n");

