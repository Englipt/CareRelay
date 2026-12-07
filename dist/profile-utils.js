(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CareRelayProfile = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CURRENT_VERSION = "0.2";
  const profileFields = {
    person: { preferredName: 120, about: 1000, languages: 240 },
    communication: { methods: 1200, yesSignal: 500, noSignal: 500, painSignals: 1200, processing: 1200 },
    support: { routine: 2000, mobility: 1200, food: 1200, calming: 1200, avoid: 1200 },
    safety: { allergies: 1200, medicationNote: 2000, emergencyPlan: 2400, equipment: 1200, primaryContact: 500, secondaryContact: 500 },
    sharing: { owner: 240, reviewDate: 10, lastReviewedAt: 10, consentNote: 1000 }
  };

  const SHARE_PRESETS = Object.freeze({
    everyday: Object.freeze({
      label: "Everyday support",
      fileLabel: "everyday-support",
      description: "How I communicate, what my signals mean, and what helps.",
      sections: Object.freeze(["about", "communication", "signals", "support"])
    }),
    safety: Object.freeze({
      label: "Safety handover",
      fileLabel: "safety-handover",
      description: "Communication, safety details, and the primary contact.",
      sections: Object.freeze(["communication", "signals", "safety", "contact"])
    }),
    full: Object.freeze({
      label: "Full support profile",
      fileLabel: "full-support-profile",
      description: "Every available section, including safety and contact details.",
      sections: Object.freeze(["about", "communication", "signals", "support", "safety", "contact"])
    })
  });

  function getSharePreset(key) {
    const preset = SHARE_PRESETS[key];
    return preset ? { ...preset, sections: [...preset.sections] } : null;
  }

  function emptyProfile(now = new Date()) {
    return {
      format: "carerelay-profile",
      version: CURRENT_VERSION,
      updatedAt: now.toISOString(),
      person: { preferredName: "", about: "", languages: "" },
      communication: { methods: "", yesSignal: "", noSignal: "", painSignals: "", processing: "" },
      support: { routine: "", mobility: "", food: "", calming: "", avoid: "" },
      safety: { allergies: "", medicationNote: "", emergencyPlan: "", equipment: "", primaryContact: "", secondaryContact: "" },
      sharing: { owner: "", reviewDate: "", lastReviewedAt: "", consentNote: "" }
    };
  }

  function migrateProfile(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return value;
    const migrated = JSON.parse(JSON.stringify(value));
    if (migrated.version === "0.1") {
      migrated.version = CURRENT_VERSION;
      migrated.sharing = migrated.sharing && typeof migrated.sharing === "object" ? migrated.sharing : {};
      migrated.sharing.lastReviewedAt = migrated.sharing.lastReviewedAt || "";
    }
    return migrated;
  }

  function mergeProfile(value, now = new Date()) {
    const migrated = migrateProfile(value);
    const base = emptyProfile(now);
    Object.keys(profileFields).forEach((group) => {
      base[group] = { ...base[group], ...(migrated && migrated[group]) };
    });
    if (migrated && migrated.updatedAt) base.updatedAt = migrated.updatedAt;
    return base;
  }

  function validateProfile(value) {
    const errors = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false, errors: ["The file must contain one JSON object."] };
    if (value.format !== "carerelay-profile") errors.push("The format must be carerelay-profile.");
    if (!["0.1", CURRENT_VERSION].includes(value.version)) errors.push(`Only CareRelay profile versions 0.1 and ${CURRENT_VERSION} are supported.`);
    if (typeof value.updatedAt !== "string" || Number.isNaN(Date.parse(value.updatedAt))) errors.push("updatedAt must be a valid date and time.");

    const allowedRoot = new Set(["format", "version", "updatedAt", ...Object.keys(profileFields)]);
    Object.keys(value).filter((key) => !allowedRoot.has(key)).forEach((key) => errors.push(`Unexpected top-level field: ${key}.`));

    Object.entries(profileFields).forEach(([group, fields]) => {
      const section = value[group];
      if (!section || typeof section !== "object" || Array.isArray(section)) {
        errors.push(`${group} must be an object.`);
        return;
      }
      Object.keys(section).filter((key) => !(key in fields)).forEach((key) => errors.push(`Unexpected field: ${group}.${key}.`));
      Object.entries(fields).forEach(([field, maxLength]) => {
        if (!(field in section)) return;
        if (typeof section[field] !== "string") errors.push(`${group}.${field} must be text.`);
        else if (section[field].length > maxLength) errors.push(`${group}.${field} is longer than ${maxLength} characters.`);
      });
    });

    ["reviewDate", "lastReviewedAt"].forEach((field) => {
      const date = value.sharing && value.sharing[field];
      if (typeof date === "string" && date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push(`sharing.${field} must use YYYY-MM-DD format.`);
    });
    return { valid: errors.length === 0, errors };
  }

  function dateOnly(date = new Date()) {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
  }

  function getReviewState(profile, today = new Date()) {
    const last = profile.sharing && profile.sharing.lastReviewedAt;
    const next = profile.sharing && profile.sharing.reviewDate;
    const todayText = dateOnly(today);
    if (!last) return { key: "missing", label: "Not reviewed", detail: "Review this profile with the person before sharing it." };
    if (next && next < todayText) return { key: "overdue", label: "Review overdue", detail: `Review was due ${formatDate(next)}.` };
    if (next) {
      const days = Math.ceil((new Date(`${next}T00:00:00`) - new Date(`${todayText}T00:00:00`)) / 86400000);
      if (days <= 14) return { key: "due", label: "Review due soon", detail: `Next review: ${formatDate(next)}.` };
      return { key: "current", label: "Review current", detail: `Next review: ${formatDate(next)}.` };
    }
    return { key: "current", label: "Reviewed", detail: `Last reviewed: ${formatDate(last)}.` };
  }

  function formatDate(value) {
    if (!value) return "Not reviewed";
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function section(title, content, alert = false) {
    if (!String(content || "").trim()) return "";
    return `<section${alert ? ' class="alert"' : ""}><h2>${escapeHtml(title)}</h2><p>${escapeHtml(content)}</p></section>`;
  }

  function buildShareDocument(profile, selection, generatedAt = new Date()) {
    const name = escapeHtml(profile.person.preferredName || "Support profile");
    const selected = (key) => selection.includes(key);
    const signals = selected("signals") && (profile.communication.yesSignal || profile.communication.noSignal)
      ? `<section><h2>Yes and no</h2><div class="signals"><div><strong>YES</strong><p>${escapeHtml(profile.communication.yesSignal || "Not recorded")}</p></div><div><strong>NO</strong><p>${escapeHtml(profile.communication.noSignal || "Not recorded")}</p></div></div></section>`
      : "";
    const body = [
      selected("about") ? section("About me", profile.person.about) : "",
      selected("communication") ? section("How I communicate", [profile.communication.methods, profile.communication.processing].filter(Boolean).join("\n\n")) : "",
      signals,
      selected("safety") ? section("Safety", [profile.safety.allergies, profile.safety.emergencyPlan].filter(Boolean).join("\n\n"), true) : "",
      selected("support") ? section("What helps", [profile.support.calming, profile.support.avoid && `Avoid: ${profile.support.avoid}`].filter(Boolean).join("\n\n")) : "",
      selected("contact") ? section("Contact", profile.safety.primaryContact) : ""
    ].join("");
    const review = profile.sharing.lastReviewedAt ? `Reviewed ${formatDate(profile.sharing.lastReviewedAt)}` : "Not yet reviewed";
    const created = generatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} — CareRelay sharing copy</title><style>:root{font:18px/1.5 Arial,sans-serif;color:#151515;background:#e8e8e2}*{box-sizing:border-box}body{margin:0;padding:24px}.card{max-width:760px;margin:auto;background:#fffef9;border:2px solid #151515}.head{padding:18px 22px;background:#2248d8;color:#fff}.head p{margin:0;text-transform:uppercase;letter-spacing:.08em;font-size:.7rem;font-weight:700}.head h1{margin:.25rem 0 0;font-size:2.2rem;line-height:1.05}.notice{padding:14px 22px;background:#eef0f7;border-bottom:1px solid #151515;font-size:.85rem}section{padding:20px 22px;border-bottom:1px solid #151515}h2{margin:0 0 8px;color:#2248d8;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em}p{margin:0;white-space:pre-line}.alert{background:#fff0e8}.alert h2{color:#a63e19}.signals{display:grid;grid-template-columns:1fr 1fr;gap:20px}.signals strong{color:#2248d8}footer{padding:16px 22px;font-size:.8rem;color:#555}@media(max-width:520px){body{padding:0}.card{border-width:0}.signals{grid-template-columns:1fr}}@media print{body{padding:0;background:#fff}.card{max-width:none}}</style></head><body><main class="card"><header class="head"><p>Selected support information</p><h1>${name}</h1></header><div class="notice">This is a user-selected sharing copy, not a medical record. Check that it is current before relying on it.</div>${body || '<section><p>No information was selected.</p></section>'}<footer>${escapeHtml(review)} · Sharing copy created ${escapeHtml(created)} · CareRelay</footer></main></body></html>`;
  }

  return { CURRENT_VERSION, profileFields, SHARE_PRESETS, getSharePreset, emptyProfile, migrateProfile, mergeProfile, validateProfile, dateOnly, getReviewState, formatDate, escapeHtml, buildShareDocument };
});

