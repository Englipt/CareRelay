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
  let currentSection = 0;
  let saveTimer;
  let profile = loadProfile();

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return isProfile(saved) ? { ...emptyProfile(), ...saved } : emptyProfile();
    } catch (_) {
      return emptyProfile();
    }
  }

  function isProfile(value) {
    return value && value.format === "carerelay-profile" && value.version === "0.1" && value.person && value.communication && value.support && value.safety && value.sharing;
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
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.section === active));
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
      const incoming = JSON.parse(await file.text());
      if (!isProfile(incoming)) throw new Error("unsupported");
      profile = { ...emptyProfile(), ...incoming };
      saveProfile();
      populateForm();
      showToast("Profile imported");
    } catch (_) {
      showToast("This profile could not be imported");
    } finally {
      fileInput.value = "";
    }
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
  fileInput.addEventListener("change", () => fileInput.files[0] && importProfile(fileInput.files[0]));
  window.addEventListener("beforeunload", saveProfile);

  populateForm();
  showSection(0);
  updateConnectionStatus();
  if (location.hash === "#card") openEmergency();
})();
