(function () {
  "use strict";

  const {
    CURRENT_VERSION, profileFields, emptyProfile, mergeProfile, validateProfile,
    SHARE_PRESETS, getSharePreset, dateOnly, getReviewState, formatDate, buildShareDocument
  } = window.CareRelayProfile;
  const STORAGE_KEY = "carerelay.profile.v0.1";
  const sections = ["person", "communication", "support", "safety", "sharing"];
  const titles = {
    person: "About me",
    communication: "Communication",
    support: "Daily support",
    safety: "Safety",
    sharing: "Sharing and consent"
  };

  const form = document.getElementById("profileForm");
  const saveStatus = document.getElementById("saveStatus");
  const toast = document.getElementById("toast");
  const fileInput = document.getElementById("fileInput");
  const dialog = document.getElementById("emergencyDialog");
  const dataDialog = document.getElementById("dataDialog");
  const shareDialog = document.getElementById("shareDialog");
  const dataMessage = document.getElementById("dataMessage");
  let activeSharePreset = "everyday";
  let currentSection = 0;
  let saveTimer;
  let offlineReady = false;
  let profile = loadProfile();

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return validateProfile(saved).valid ? mergeProfile(saved) : emptyProfile();
    } catch (_) {
      return emptyProfile();
    }
  }

  function demoProfile() {
    return {
      format: "carerelay-profile",
      version: CURRENT_VERSION,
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
        lastReviewedAt: "",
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
    const reviewState = getReviewState(profile);
    document.getElementById("previewUpdated").textContent = profile.sharing.lastReviewedAt
      ? `Reviewed: ${formatDate(profile.sharing.lastReviewedAt)}`
      : "Not yet reviewed";
    document.getElementById("reviewPanel").dataset.state = reviewState.key;
    document.getElementById("reviewLabel").textContent = reviewState.label;
    document.getElementById("reviewDetail").textContent = reviewState.detail;
    renderCompletion();
  }

  function renderCompletion() {
    const importantPaths = [
      "person.preferredName", "communication.methods", "communication.yesSignal", "communication.noSignal",
      "communication.painSignals", "support.calming", "support.avoid", "safety.allergies",
      "safety.emergencyPlan", "safety.primaryContact", "sharing.owner", "sharing.lastReviewedAt"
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

  function showSection(index, shouldScroll = true) {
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
    if (shouldScroll) document.querySelector(".editor-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function downloadProfile() {
    saveProfile();
    profile.version = CURRENT_VERSION;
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
    const dialogContent = document.getElementById("dialogContent");
    const printButton = document.getElementById("dialogPrint");
    const hasName = Boolean(profile.person.preferredName.trim());

    dialog.classList.toggle("is-empty", !hasName);
    printButton.hidden = !hasName;

    if (!hasName) {
      const emptyState = document.createElement("div");
      emptyState.className = "card-empty-state";
      emptyState.innerHTML = '<span class="card-empty-icon" aria-hidden="true">CR</span><p class="eyebrow">Not ready yet</p><h3>Add a preferred name first</h3><p>The care pass only appears when it can identify the person it supports. Add the basics, then come back for a clean, printable card.</p><button class="button primary" type="button">Add the basics</button>';
      emptyState.querySelector("button").addEventListener("click", () => {
        dialog.close();
        showSection(0);
        document.querySelector('[name="person.preferredName"]').focus();
      });
      dialogContent.replaceChildren(emptyState);
      dialog.showModal();
      return;
    }

    const clone = document.getElementById("passportPreview").cloneNode(true);
    clone.removeAttribute("id");
    dialogContent.replaceChildren(clone);
    dialog.showModal();
  }

  function markReviewed() {
    profile.sharing.lastReviewedAt = dateOnly();
    if (!profile.sharing.reviewDate) {
      const nextReview = new Date();
      nextReview.setMonth(nextReview.getMonth() + 6);
      profile.sharing.reviewDate = dateOnly(nextReview);
    }
    profile.updatedAt = new Date().toISOString();
    saveProfile();
    populateForm();
    showToast("Profile marked as reviewed today");
  }

  function openShareOptions() {
    const state = getReviewState(profile);
    if (state.key === "missing" || state.key === "overdue") showToast("Review the profile before sharing if possible");
    applySharePreset(activeSharePreset === "custom" ? "everyday" : activeSharePreset);
    shareDialog.showModal();
  }

  function applySharePreset(key) {
    const preset = getSharePreset(key);
    if (!preset) return;
    const selected = new Set(preset.sections);
    shareDialog.querySelectorAll('.share-options input[type="checkbox"]').forEach((input) => {
      input.checked = selected.has(input.value);
    });
    activeSharePreset = key;
    updateSharePresetState();
  }

  function updateSharePresetState() {
    shareDialog.querySelectorAll("[data-share-preset]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.sharePreset === activeSharePreset));
    });
    const count = shareDialog.querySelectorAll('.share-options input[type="checkbox"]:checked').length;
    const preset = SHARE_PRESETS[activeSharePreset];
    const summary = document.getElementById("sharePresetSummary");
    summary.textContent = preset
      ? `${preset.label} · ${preset.description}`
      : `Custom selection · ${count} section${count === 1 ? "" : "s"}`;
    document.getElementById("downloadShareCopy").textContent = preset
      ? `Download ${preset.label.toLowerCase()} copy`
      : "Download custom copy";
  }

  function downloadShareCopy() {
    const selection = Array.from(shareDialog.querySelectorAll('input[type="checkbox"]:checked')).map((input) => input.value);
    if (!selection.length) {
      showToast("Choose at least one section");
      return;
    }
    const html = buildShareDocument(profile, selection);
    const safeName = (profile.person.preferredName || "profile").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const presetLabel = SHARE_PRESETS[activeSharePreset]?.fileLabel || "custom";
    link.download = `carerelay-${presetLabel}-${safeName || "profile"}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
    shareDialog.close();
    showToast("Selected sharing copy downloaded");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");
    const label = !navigator.onLine
      ? (offlineReady ? "Offline and ready" : "Offline")
      : (offlineReady ? "Private · offline ready" : "Private on this device");
    status.innerHTML = `<span aria-hidden="true">●</span> ${label}`;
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
        await navigator.serviceWorker.ready;
        offlineReady = true;
        updateConnectionStatus();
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
  document.getElementById("viewCardButton").addEventListener("click", openEmergency);
  document.getElementById("markReviewedButton").addEventListener("click", markReviewed);
  document.getElementById("createShareCopy").addEventListener("click", openShareOptions);
  shareDialog.querySelector(".share-presets").addEventListener("click", (event) => {
    const button = event.target.closest("[data-share-preset]");
    if (button) applySharePreset(button.dataset.sharePreset);
  });
  shareDialog.querySelector(".share-options").addEventListener("change", () => {
    activeSharePreset = "custom";
    updateSharePresetState();
  });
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
  document.getElementById("closeShareDialog").addEventListener("click", () => shareDialog.close());
  document.getElementById("cancelShareCopy").addEventListener("click", () => shareDialog.close());
  document.getElementById("downloadShareCopy").addEventListener("click", downloadShareCopy);
  shareDialog.addEventListener("click", (event) => { if (event.target === shareDialog) shareDialog.close(); });
  fileInput.addEventListener("change", () => fileInput.files[0] && importProfile(fileInput.files[0]));
  window.addEventListener("beforeunload", saveProfile);

  populateForm();
  showSection(0, false);
  updateConnectionStatus();
  if (location.hash === "#card") openEmergency();
})();

