(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const form = document.getElementById("login-form");
  const identityInput = document.getElementById("identity");
  const passwordInput = document.getElementById("password");
  const passwordWrap = document.querySelector(".password-wrap");
  const passwordToggle = document.getElementById("password-toggle");
  const submitButton = document.getElementById("submit-button");
  const googleButton = document.getElementById("google-button");
  const toast = document.getElementById("toast");
  const strengthMeter = document.getElementById("strength-meter");
  const strengthText = document.getElementById("strength-text");
  const capsWarning = document.getElementById("caps-warning");
  const identityError = document.getElementById("identity-error");
  const passwordError = document.getElementById("password-error");
  const themeStorageKey = "aether-login-theme";

  let toastTimer;
  let processingTimer;

  // Restore a saved preference, falling back to the device setting.
  function getInitialTheme() {
    try {
      const savedTheme = localStorage.getItem(themeStorageKey);
      if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
      }
    } catch (error) {
      // Private browsing may disable storage; the system preference remains usable.
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    themeToggle.setAttribute("title", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);

    if (!persist) {
      return true;
    }

    try {
      localStorage.setItem(themeStorageKey, theme);
      return true;
    } catch (error) {
      return false;
    }
  }

  applyTheme(getInitialTheme(), false);
  requestAnimationFrame(() => root.classList.add("theme-ready"));

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    const saved = applyTheme(nextTheme, true);
    if (!saved) {
      showToast("Theme changed for this visit. Browser storage is unavailable.");
    }
  });

  function showToast(message, kind = "info") {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.dataset.kind = kind;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  function setFieldError(input, errorElement, message) {
    const hasError = Boolean(message);
    errorElement.textContent = message || "";
    errorElement.classList.toggle("is-visible", hasError);
    input.setAttribute("aria-invalid", String(hasError));
  }

  // Keep validation local; this standalone demo never sends credentials.
  function validateIdentity(value) {
    const identity = value.trim();
    if (!identity) {
      return "Enter your email or username.";
    }

    if (identity.includes("@")) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)
        ? ""
        : "Enter a valid email address.";
    }

    return /^[a-zA-Z0-9._-]{3,32}$/.test(identity)
      ? ""
      : "Use 3–32 letters, numbers, dots, underscores or hyphens.";
  }

  function validatePassword(value) {
    if (!value) {
      return "Enter your password.";
    }

    if (value.length < 8) {
      return "Use at least 8 characters.";
    }

    return "";
  }

  function updateStrength(value) {
    let score = 0;
    if (value.length >= 8) score += 1;
    if (value.length >= 12) score += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value) || /[^a-zA-Z0-9]/.test(value)) score += 1;

    const labels = ["Password strength", "Weak", "Fair", "Good", "Strong"];
    strengthMeter.dataset.score = String(score);
    strengthMeter.setAttribute("aria-valuenow", String(score));
    strengthText.textContent = value ? labels[score] : labels[0];
  }

  function updateCapsWarning(event) {
    const capsLockIsOn = event.getModifierState && event.getModifierState("CapsLock");
    capsWarning.classList.toggle("is-visible", Boolean(capsLockIsOn));
  }

  identityInput.addEventListener("input", () => {
    if (identityError.classList.contains("is-visible")) {
      setFieldError(identityInput, identityError, "");
    }
  });

  passwordInput.addEventListener("input", () => {
    updateStrength(passwordInput.value);
    if (passwordError.classList.contains("is-visible")) {
      setFieldError(passwordInput, passwordError, "");
    }
  });

  passwordInput.addEventListener("keydown", updateCapsWarning);
  passwordInput.addEventListener("keyup", updateCapsWarning);
  passwordInput.addEventListener("blur", () => capsWarning.classList.remove("is-visible"));

  passwordToggle.addEventListener("click", () => {
    const willShowPassword = passwordInput.type === "password";
    passwordInput.type = willShowPassword ? "text" : "password";
    passwordToggle.setAttribute("aria-pressed", String(willShowPassword));
    passwordToggle.setAttribute("aria-label", willShowPassword ? "Hide password" : "Show password");
    passwordWrap.classList.toggle("is-visible", willShowPassword);
    passwordInput.focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submitButton.disabled) {
      return;
    }

    const identityMessage = validateIdentity(identityInput.value);
    const passwordMessage = validatePassword(passwordInput.value);
    setFieldError(identityInput, identityError, identityMessage);
    setFieldError(passwordInput, passwordError, passwordMessage);

    if (identityMessage || passwordMessage) {
      (identityMessage ? identityInput : passwordInput).focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.setAttribute("aria-busy", "true");
    submitButton.querySelector(".button-label").textContent = "Checking details…";

    processingTimer = window.setTimeout(() => {
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.removeAttribute("aria-busy");
      submitButton.querySelector(".button-label").textContent = "Sign in to Aether";
      showToast("Demo only: no sign-in service is connected. Your details were not sent or saved.");
    }, 850);
  });

  // These controls explain that the demo actions are not connected to a service.
  googleButton.addEventListener("click", () => {
    showToast("Google sign-in is a visual demo and is not connected.");
  });

  document.getElementById("forgot-password").addEventListener("click", () => {
    showToast("Password recovery is not connected in this demo.");
  });

  document.getElementById("create-account").addEventListener("click", () => {
    showToast("Account creation is not connected in this demo.");
  });

  document.getElementById("privacy-link").addEventListener("click", (event) => {
    event.preventDefault();
    showToast("This demo does not collect or store sign-in details.");
  });

  document.getElementById("help-link").addEventListener("click", (event) => {
    event.preventDefault();
    showToast("This sign-in page is a standalone UI demo.");
  });

  window.addEventListener("pagehide", () => {
    window.clearTimeout(toastTimer);
    window.clearTimeout(processingTimer);
  });
})();
