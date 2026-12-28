const accessibilityStorageKey = "isla-paluto-accessibility";
const defaultAccessibilitySettings = {
  textSize: "normal",
  highContrast: false,
  reduceMotion: false,
};

function readAccessibilitySettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(accessibilityStorageKey) || "{}");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      throw new Error("Accessibility settings are not an object.");
    }
    return {
      textSize: ["normal", "large"].includes(stored.textSize) ? stored.textSize : "normal",
      highContrast: stored.highContrast === true,
      reduceMotion: stored.reduceMotion === true,
    };
  } catch (error) {
    console.error("Could not read saved accessibility preferences.", error);
    return { ...defaultAccessibilitySettings };
  }
}

function applyAccessibilitySettings(settings) {
  document.documentElement.dataset.accessibilityText = settings.textSize;
  document.documentElement.classList.toggle("accessibility-high-contrast", settings.highContrast);
  document.documentElement.classList.toggle("accessibility-reduce-motion", settings.reduceMotion);
}

function updateAccessibilityControls(settings) {
  document.querySelectorAll("[data-accessibility-settings]").forEach((container) => {
    container.querySelector('[name="textSize"]').value = settings.textSize;
    container.querySelector('[name="highContrast"]').checked = settings.highContrast;
    container.querySelector('[name="reduceMotion"]').checked = settings.reduceMotion;
  });
}

let accessibilitySettings = readAccessibilitySettings();
applyAccessibilitySettings(accessibilitySettings);
updateAccessibilityControls(accessibilitySettings);

document.querySelectorAll("[data-accessibility-settings]").forEach((container) => {
  container.addEventListener("change", () => {
    const nextSettings = {
      textSize: container.querySelector('[name="textSize"]').value === "large" ? "large" : "normal",
      highContrast: container.querySelector('[name="highContrast"]').checked,
      reduceMotion: container.querySelector('[name="reduceMotion"]').checked,
    };
    try {
      localStorage.setItem(accessibilityStorageKey, JSON.stringify(nextSettings));
      accessibilitySettings = nextSettings;
      applyAccessibilitySettings(accessibilitySettings);
      updateAccessibilityControls(accessibilitySettings);
      container.dataset.saveStatus = "saved";
      container.querySelector("[data-accessibility-feedback]").textContent = "Accessibility preferences saved for this browser.";
    } catch (error) {
      console.error("Could not save accessibility preferences.", error);
      container.dataset.saveStatus = "error";
      container.querySelector("[data-accessibility-feedback]").textContent = "Preferences could not be saved. Check browser storage and try again.";
    }
  });
});

window.addEventListener("storage", (event) => {
  if (event.key !== accessibilityStorageKey) return;
  accessibilitySettings = readAccessibilitySettings();
  applyAccessibilitySettings(accessibilitySettings);
  updateAccessibilityControls(accessibilitySettings);
});
