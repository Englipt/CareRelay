(function () {
  "use strict";

  const STORAGE_KEY = "carerelay.profile.v0.1";
  const sections = ["person", "communication", "support", "safety", "sharing"];
  const titles = {
    person: "About me",
    communication: "Communication",
    support: "Daily support",
    safety: "Safety",
    sharing: "Sharing and consent"
  };

  const emptyProfile = () => ({
    format: "carerelay-profile",
    version: "0.1",
    updatedAt: new Date().toISOString(),
    person: { preferredName: "", about: "", languages: "" },
    communication: { methods: "", yesSignal: "", noSignal: "", painSignals: "", processing: "" },
    support: { routine: "", mobility: "", food: "", calming: "", avoid: "" },
    safety: { allergies: "", medicationNote: "", emergencyPlan: "", equipment: "", primaryContact: "", secondaryContact: "" },
    sharing: { owner: "", reviewDate: "", consentNote: "" }
  });

  const form = document.getElementById("profileForm");
  const saveStatus = document.getElementById("saveStatus");
  const toast = document.getElementById("toast");
  const fileInput = document.getElementById("fileInput");
  const dialog = document.getElementById("emergencyDialog");
  const dataDialog = document.getElementById("dataDialog");
  const dataMessage = document.getElementById("dataMessage");
  const profileFields = {
    person: { preferredName: 120, about: 1000, languages: 240 },
    communication: { methods: 1200, yesSignal: 500, noSignal: 500, painSignals: 1200, processing: 1200 },
    support: { routine: 2000, mobility: 1200, food: 1200, calming: 1200, avoid: 1200 },
    safety: { allergies: 1200, medicationNote: 2000, emergencyPlan: 2400, equipment: 1200, primaryContact: 500, secondaryContact: 500 },
    sharing: { owner: 240, reviewDate: 10, consentNote: 1000 }
  };
  let currentSection = 0;
  let saveTimer;
  let profile = loadProfile();

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return validateProfile(saved).valid ? mergeProfile(saved) : emptyProfile();
    } catch (_) {
      return emptyProfile();
    }
  }

  function mergeProfile(value) {
    const base = emptyProfile();
    Object.keys(profileFields).forEach((group) => { base[group] = { ...base[group], ...value[group] }; });
    base.updatedAt = value.updatedAt;
    return base;
  }

  function validateProfile(value) {
    const errors = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false, errors: ["The file must contain one JSON object."] };
    if (value.format !== "carerelay-profile") errors.push("The format must be carerelay-profile.");
    if (value.version !== "0.1") errors.push("Only CareRelay profile version 0.1 is supported.");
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

    if (value.sharing && typeof value.sharing.reviewDate === "string" && value.sharing.reviewDate && !/^\d{4}-\d{2}-\d{2}$/.test(value.sharing.reviewDate)) {
      errors.push("sharing.reviewDate must use YYYY-MM-DD format.");
    }
    return { valid: errors.length === 0, errors };
  }

  function demoProfile() {
    return {
      format: "carerelay-profile",
      version: "0.1",
      updatedAt: new Date().toISOString(),
      person: {
        preferredName: "Maya (fictional demo)",
        about: "I enjoy train videos, quiet drawing, and knowing what will happen next. Please speak to me directly and give me time to respond.",
        languages: "English; understands familiar Makaton signs"
      },
      communication: {
        methods: "I use short spoken phrases, gestures, and a communication board. Offer the board when speech becomes difficult.",
        yesSignal: "I look up and tap YES.",
        noSignal: "I turn my head left and tap NO.",
        painSignals: "I may become very still, press my hand against the painful area, or repeat the word ‘home’.",
        processing: "Use one short sentence at a time, show choices visually, and wait at least ten seconds for a response."
      },
      support: {
        routine: "Tell me about changes before they happen. A written first/then list helps with transitions.",
        mobility: "I walk independently. Offer an arm only after asking; unexpected touch can startle me.",
        food: "Offer drinks in a clear cup. This demo does not contain clinical diet instructions.",
        calming: "Reduce speech and background noise. Offer headphones and a quiet space. Stay nearby without asking repeated questions.",
        avoid: "Do not touch me without warning, crowd the doorway, or interpret delayed speech as refusal."
      },
      safety: {
        allergies: "No allergy information is included in this fictional demo.",
        medicationNote: "See the current confirmed medication record. Never use this fictional profile for care decisions.",
        emergencyPlan: "If Maya cannot respond and there is immediate danger, follow local emergency procedures. This is demonstration text only.",
        equipment: "Communication board and headphones should stay within reach.",
        primaryContact: "Alex — sibling (fictional demo; no contact details)",
        secondaryContact: "Support coordinator (fictional demo; no contact details)"
      },
      sharing: {
        owner: "Maya and her support circle (fictional demo)",
        reviewDate: "",
        consentNote: "Share the quick card only with people providing direct support. This statement is fictional demonstration content."
      }
    };
  }

  function profileHasContent() {
    return Object.keys(profileFields).some((group) => Object.values(profile[group]).some((item) => String(item || "").trim()));
  }

  function getPath(target, path) {
    return path.split(".").reduce((value, key) => value && value[key], target);
  }

  function setPath(target, path, value) {
    const parts = path.split(".");
    const key = parts.pop();
    const parent = parts.reduce((value, part) => value[part], target);
    parent[key] = value;
  }

  function populateForm() {
    form.querySelectorAll("[name]").forEach((input) => {
      input.value = getPath(profile, input.name) || "";
    });
    render();
  }

  function handleInput(event) {
    if (!event.target.name) return;
    setPath(profile, event.target.name, event.target.value);
    profile.updatedAt = new Date().toISOString();
    saveStatus.textContent = "Saving…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveProfile, 250);
    render();
  }

  function saveProfile() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    saveStatus.textContent = "Saved on this device";
  }

  function value(path, fallback = "Not completed yet") {
    const result = String(getPath(profile, path) || "").trim();
    return result || fallback;
  }

  function render() {
    document.getElementById("previewName").textContent = value("person.preferredName", "Person's name");
    document.getElementById("previewAbout").textContent = value("person.about", "A short introduction will appear here.");
    document.getElementById("previewMethods").textContent = value("communication.methods");
    document.getElementById("previewYes").textContent = value("communication.yesSignal", "—");
    document.getElementById("previewNo").textContent = value("communication.noSignal", "—");
    const safety = [profile.safety.allergies, profile.safety.emergencyPlan].filter((item) => item && item.trim()).join("\n\n");
    document.getElementById("previewSafety").textContent = safety || "Not completed yet";
    document.getElementById("previewCalming").textContent = value("support.calming");
    document.getElementById("previewContact").textContent = value("safety.primaryContact", "No contact added");
    document.getElementById("previewUpdated").textContent = "Updated: " + new Date(profile.updatedAt).toLocaleDateString("en-GB");
    renderCompletion();
  }

  function renderCompletion() {
    const importantPaths = [
      "person.preferredName", "communication.methods", "communication.yesSignal", "communication.noSignal",
      "communication.painSignals", "support.calming", "support.avoid", "safety.allergies",
      "safety.emergencyPlan", "safety.primaryContact", "sharing.owner", "sharing.reviewDate"
    ];
    const filled = importantPaths.filter((path) => String(getPath(profile, path) || "").trim()).length;
    const percent = Math.round((filled / importantPaths.length) * 100);
    document.getElementById("completionValue").textContent = percent + "%";
    document.getElementById("completionRing").style.setProperty("--progress-percent", percent);
    document.getElementById("completionHint").textContent = percent === 100 ? "Essentials complete" : filled === 0 ? "Start with a name" : `${filled} of ${importantPaths.length} essentials`;

    sections.forEach((section) => {
      const fields = Array.from(form.querySelectorAll(`[data-panel="${section}"] [name]`));
      const done = fields.length && fields.every((input) => input.value.trim());
      document.querySelector(`[data-section="${section}"]`).classList.toggle("complete", Boolean(done));
    });
  }

  function showSection(index) {
    currentSection = Math.max(0, Math.min(sections.length - 1, index));
    const active = sections[currentSection];
    document.querySelectorAll(".form-section").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === active));
    document.querySelectorAll(".nav-item").forEach((item) => {
      const isActive = item.dataset.section === active;
      item.classList.toggle("active", isActive);
      if (isActive) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    document.getElementById("sectionTitle").textContent = titles[active];
    document.getElementById("previousButton").style.visibility = currentSection === 0 ? "hidden" : "visible";
    document.getElementById("nextButton").textContent = currentSection === sections.length - 1 ? "Open the card" : "Continue";
    document.querySelector(".editor-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function downloadProfile() {
    saveProfile();
    const safeName = (profile.person.preferredName || "profile").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `carerelay-${safeName || "profile"}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    showToast("Profile downloaded");
  }

  async function importProfile(file) {
    try {
      if (file.size > 512 * 1024) throw new Error("The selected file is larger than 512 KB.");
      const incoming = JSON.parse(await file.text());
      const validation = validateProfile(incoming);
      if (!validation.valid) throw new Error(validation.errors.slice(0, 4).join(" "));
      profile = mergeProfile(incoming);
      saveProfile();
      populateForm();
      dataMessage.hidden = true;
      dataDialog.close();
      showToast("Profile imported");
    } catch (error) {
      dataMessage.textContent = `This profile was not imported. ${error instanceof SyntaxError ? "The file is not valid JSON." : error.message}`;
      dataMessage.hidden = false;
      if (!dataDialog.open) dataDialog.showModal();
    } finally {
      fileInput.value = "";
    }
  }

  function loadDemo() {
    if (profileHasContent() && !window.confirm("Replace the current browser profile with fictional demo data? Download a backup first if needed.")) return;
    profile = demoProfile();
    saveProfile();
    populateForm();
    showSection(0);
    if (dataDialog.open) dataDialog.close();
    showToast("Fictional demo loaded");
  }

  function clearProfile() {
    if (!window.confirm("Permanently clear the current CareRelay profile from this browser? This cannot be undone.")) return;
    localStorage.removeItem(STORAGE_KEY);
    profile = emptyProfile();
    populateForm();
    showSection(0);
    dataDialog.close();
    showToast("Local profile cleared");
  }

  function openEmergency() {
    const clone = document.getElementById("passportPreview").cloneNode(true);
    clone.removeAttribute("id");
    document.getElementById("dialogContent").replaceChildren(clone);
    dialog.showModal();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");
    status.innerHTML = navigator.onLine
      ? '<span aria-hidden="true">●</span> Private on this device'
      : '<span aria-hidden="true">●</span> Offline and ready';
    status.classList.toggle("offline", !navigator.onLine);
  }

  let deferredInstallPrompt = null;
  const installButton = document.getElementById("installButton");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      showToast("Use your browser menu to install CareRelay");
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
    showToast("CareRelay installed");
  });

  window.addEventListener("online", updateConnectionStatus);
  window.addEventListener("offline", updateConnectionStatus);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      try {
        await navigator.serviceWorker.register("service-worker.js");
      } catch (_) {
        showToast("Offline setup is not available in this browser");
      }
    });
  }

  form.addEventListener("input", handleInput);
  document.getElementById("sectionNav").addEventListener("click", (event) => {
    const button = event.target.closest("[data-section]");
    if (button) showSection(sections.indexOf(button.dataset.section));
  });
  document.getElementById("previousButton").addEventListener("click", () => showSection(currentSection - 1));
  document.getElementById("nextButton").addEventListener("click", () => currentSection === sections.length - 1 ? openEmergency() : showSection(currentSection + 1));
  document.getElementById("showEmergency").addEventListener("click", openEmergency);
  document.getElementById("printButton").addEventListener("click", () => window.print());
  document.getElementById("dialogPrint").addEventListener("click", () => window.print());
  document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.getElementById("exportButton").addEventListener("click", downloadProfile);
  document.getElementById("importButton").addEventListener("click", () => fileInput.click());
  document.getElementById("demoButton").addEventListener("click", loadDemo);
  document.getElementById("loadDemoButton").addEventListener("click", loadDemo);
  document.getElementById("clearDataButton").addEventListener("click", clearProfile);
  document.getElementById("dataButton").addEventListener("click", () => { dataMessage.hidden = true; dataDialog.showModal(); });
  document.getElementById("closeDataDialog").addEventListener("click", () => dataDialog.close());
  dataDialog.addEventListener("click", (event) => { if (event.target === dataDialog) dataDialog.close(); });
  fileInput.addEventListener("change", () => fileInput.files[0] && importProfile(fileInput.files[0]));
  window.addEventListener("beforeunload", saveProfile);

  populateForm();
  showSection(0);
  updateConnectionStatus();
  if (location.hash === "#card") openEmergency();
})();
