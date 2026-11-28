/* ==========================================================================
   RBS TEAM — Client-Side Validation, Password Toggle & localStorage Auth
   ========================================================================== */

(function () {
  "use strict";

  // Storage keys used in browser localStorage / sessionStorage
  const USERS_KEY = "rbs_team_users";
  const SESSION_KEY = "rbs_team_active_session";
  const REMEMBER_KEY = "rbs_team_remembered_identifier";

  /* ------------------------------------------------------------------------
     1. Storage Helper Functions
     ------------------------------------------------------------------------ */

  /**
   * Read the registered users array from localStorage.
   * @returns {Array<Object>}
   */
  function getUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error("Failed to parse stored users:", error);
      return [];
    }
  }

  /**
   * Save the registered users array back into localStorage.
   * @param {Array<Object>} users
   */
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /**
   * Save the current logged-in session.
   * Uses localStorage when "Remember Me" is checked, otherwise sessionStorage.
   * @param {Object} user
   * @param {boolean} rememberMe
   */
  function setActiveSession(user, rememberMe) {
    const sessionData = {
      fullName: user.fullName,
      email: user.email,
      username: user.username,
      rememberMe: Boolean(rememberMe),
      loggedInAt: new Date().toISOString()
    };

    // Clear any prior session before setting the new one
    clearActiveSession();

    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      localStorage.setItem(REMEMBER_KEY, user.email);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      localStorage.removeItem(REMEMBER_KEY);
    }
  }

  /**
   * Retrieve the currently active user session from localStorage or sessionStorage.
   * @returns {Object|null}
   */
  function getActiveSession() {
    try {
      const persistent = localStorage.getItem(SESSION_KEY);
      if (persistent) {
        return JSON.parse(persistent);
      }
      const temporary = sessionStorage.getItem(SESSION_KEY);
      return temporary ? JSON.parse(temporary) : null;
    } catch (error) {
      console.error("Failed to read active session:", error);
      return null;
    }
  }

  /**
   * Remove active session data from both localStorage and sessionStorage.
   */
  function clearActiveSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  /* ------------------------------------------------------------------------
     2. UI & Validation Helpers
     ------------------------------------------------------------------------ */

  /**
   * Display a banner alert inside the given container element.
   * @param {HTMLElement|null} alertEl
   * @param {string} message
   * @param {"error"|"success"} type
   */
  function showAlert(alertEl, message, type) {
    if (!alertEl) return;
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
  }

  /**
   * Hide the banner alert element.
   * @param {HTMLElement|null} alertEl
   */
  function hideAlert(alertEl) {
    if (!alertEl) return;
    alertEl.textContent = "";
    alertEl.className = "alert hidden";
  }

  /**
   * Show an inline validation error message under a specific input.
   * @param {HTMLInputElement} inputEl
   * @param {HTMLElement|null} errorEl
   * @param {string} message
   */
  function setFieldError(inputEl, errorEl, message) {
    const wrapper = inputEl.closest(".input-wrapper");
    if (wrapper) {
      wrapper.classList.add("has-error");
      wrapper.classList.remove("has-success");
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("visible");
    }
  }

  /**
   * Mark a field as valid and clear its error message.
   * @param {HTMLInputElement} inputEl
   * @param {HTMLElement|null} errorEl
   * @param {boolean} showSuccessBorder
   */
  function clearFieldError(inputEl, errorEl, showSuccessBorder = false) {
    const wrapper = inputEl.closest(".input-wrapper");
    if (wrapper) {
      wrapper.classList.remove("has-error");
      if (showSuccessBorder && inputEl.value.trim() !== "") {
        wrapper.classList.add("has-success");
      } else {
        wrapper.classList.remove("has-success");
      }
    }
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("visible");
    }
  }

  /**
   * Validate an email address format.
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailPattern.test(email);
  }

  /**
   * Enable Show/Hide Password toggle buttons across any page.
   */
  function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll(".toggle-password");

    toggleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const targetId = button.getAttribute("data-target");
        const input = document.getElementById(targetId);
        if (!input) return;

        const isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";

        // Swap eye / eye-off icons
        const eyeIcon = button.querySelector(".icon-eye");
        const eyeOffIcon = button.querySelector(".icon-eye-off");
        if (eyeIcon && eyeOffIcon) {
          eyeIcon.classList.toggle("hidden", isHidden);
          eyeOffIcon.classList.toggle("hidden", !isHidden);
        }

        // Update accessibility attributes
        button.setAttribute("aria-pressed", String(isHidden));
        button.setAttribute(
          "aria-label",
          isHidden ? "Hide password" : "Show password"
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Page-Specific Initializers
     ------------------------------------------------------------------------ */

  /**
   * Landing Page (index.html):
   * Show a shortcut button to the Dashboard if the user is already signed in.
   */
  function initIndexPage() {
    const continueBtn = document.getElementById("continueDashboardBtn");
    const activeSession = getActiveSession();

    if (continueBtn && activeSession) {
      continueBtn.classList.remove("hidden");
    }
  }

  /**
   * Sign Up Page (signup.html):
   * Validate all registration fields and store the new user in localStorage.
   */
  function initSignupPage() {
    const form = document.getElementById("signupForm");
    if (!form) return;

    const formAlert = document.getElementById("formAlert");

    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const fullNameError = document.getElementById("fullNameError");
    const emailError = document.getElementById("emailError");
    const usernameError = document.getElementById("usernameError");
    const passwordError = document.getElementById("passwordError");
    const confirmPasswordError = document.getElementById("confirmPasswordError");

    // Clear inline errors as the user types
    const fieldPairs = [
      [fullNameInput, fullNameError],
      [emailInput, emailError],
      [usernameInput, usernameError],
      [passwordInput, passwordError],
      [confirmPasswordInput, confirmPasswordError]
    ];

    fieldPairs.forEach(([inputEl, errorEl]) => {
      inputEl.addEventListener("input", () => {
        clearFieldError(inputEl, errorEl);
        hideAlert(formAlert);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hideAlert(formAlert);

      const fullName = fullNameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      const confirmPassword = confirmPasswordInput.value;

      let isValid = true;

      // 1. Validate Full Name
      if (fullName === "") {
        setFieldError(fullNameInput, fullNameError, "Full name is required.");
        isValid = false;
      } else if (fullName.length < 2) {
        setFieldError(
          fullNameInput,
          fullNameError,
          "Full name must be at least 2 characters."
        );
        isValid = false;
      } else {
        clearFieldError(fullNameInput, fullNameError, true);
      }

      // 2. Validate Email Address
      if (email === "") {
        setFieldError(emailInput, emailError, "Email address is required.");
        isValid = false;
      } else if (!isValidEmail(email)) {
        setFieldError(
          emailInput,
          emailError,
          "Please enter a valid email address (e.g., name@example.com)."
        );
        isValid = false;
      } else {
        clearFieldError(emailInput, emailError, true);
      }

      // 3. Validate Username
      const usernamePattern = /^[a-zA-Z0-9._-]{3,20}$/;
      if (username === "") {
        setFieldError(usernameInput, usernameError, "Username is required.");
        isValid = false;
      } else if (!usernamePattern.test(username)) {
        setFieldError(
          usernameInput,
          usernameError,
          "Username must be 3–20 characters (letters, numbers, ., _, or -)."
        );
        isValid = false;
      } else {
        clearFieldError(usernameInput, usernameError, true);
      }

      // 4. Validate Password (minimum 8 characters)
      if (password === "") {
        setFieldError(passwordInput, passwordError, "Password is required.");
        isValid = false;
      } else if (password.length < 8) {
        setFieldError(
          passwordInput,
          passwordError,
          "Password must contain at least 8 characters."
        );
        isValid = false;
      } else {
        clearFieldError(passwordInput, passwordError, true);
      }

      // 5. Validate Confirm Password
      if (confirmPassword === "") {
        setFieldError(
          confirmPasswordInput,
          confirmPasswordError,
          "Please confirm your password."
        );
        isValid = false;
      } else if (confirmPassword !== password) {
        setFieldError(
          confirmPasswordInput,
          confirmPasswordError,
          "Passwords do not match."
        );
        isValid = false;
      } else {
        clearFieldError(confirmPasswordInput, confirmPasswordError, true);
      }

      if (!isValid) {
        showAlert(
          formAlert,
          "Please fix the highlighted errors before submitting.",
          "error"
        );
        return;
      }

      // 6. Check for existing email or username in localStorage
      const users = getUsers();
      const emailExists = users.some((u) => u.email.toLowerCase() === email);
      const usernameExists = users.some(
        (u) => u.username.toLowerCase() === username.toLowerCase()
      );

      if (emailExists) {
        setFieldError(
          emailInput,
          emailError,
          "An account with this email already exists."
        );
        showAlert(
          formAlert,
          "This email is already registered. Try logging in instead.",
          "error"
        );
        return;
      }

      if (usernameExists) {
        setFieldError(
          usernameInput,
          usernameError,
          "This username is already taken."
        );
        showAlert(
          formAlert,
          "That username is unavailable. Please choose another.",
          "error"
        );
        return;
      }

      // 7. Save the new user in localStorage (demo storage)
      const newUser = {
        fullName,
        email,
        username,
        password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);

      // 8. Show success message and redirect to Login page
      showAlert(
        formAlert,
        "Account created successfully! Redirecting you to the login page...",
        "success"
      );
      form.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);
    });
  }

  /**
   * Login Page (login.html):
   * Authenticate user credentials against localStorage and handle Remember Me
   * plus the interactive Forgot Password demo modal.
   */
  function initLoginPage() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    const formAlert = document.getElementById("formAlert");
    const identifierInput = document.getElementById("loginIdentifier");
    const passwordInput = document.getElementById("loginPassword");
    const rememberCheckbox = document.getElementById("rememberMe");

    const identifierError = document.getElementById("loginIdentifierError");
    const passwordError = document.getElementById("loginPasswordError");

    // Pre-fill remembered email/username if "Remember Me" was previously used
    const rememberedIdentifier = localStorage.getItem(REMEMBER_KEY);
    if (rememberedIdentifier) {
      identifierInput.value = rememberedIdentifier;
      rememberCheckbox.checked = true;
    }

    // Clear inline errors on input
    identifierInput.addEventListener("input", () => {
      clearFieldError(identifierInput, identifierError);
      hideAlert(formAlert);
    });

    passwordInput.addEventListener("input", () => {
      clearFieldError(passwordInput, passwordError);
      hideAlert(formAlert);
    });

    // Handle Login Form Submission
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hideAlert(formAlert);

      const identifier = identifierInput.value.trim();
      const password = passwordInput.value;
      const rememberMe = rememberCheckbox.checked;

      let isValid = true;

      if (identifier === "") {
        setFieldError(
          identifierInput,
          identifierError,
          "Please enter your email address or username."
        );
        isValid = false;
      } else {
        clearFieldError(identifierInput, identifierError);
      }

      if (password === "") {
        setFieldError(passwordInput, passwordError, "Please enter your password.");
        isValid = false;
      } else {
        clearFieldError(passwordInput, passwordError);
      }

      if (!isValid) {
        showAlert(formAlert, "Please fill in all required fields.", "error");
        return;
      }

      // Match user by email or username (case-insensitive) and password
      const users = getUsers();
      const normalizedIdentifier = identifier.toLowerCase();

      const matchedUser = users.find(
        (u) =>
          (u.email.toLowerCase() === normalizedIdentifier ||
            u.username.toLowerCase() === normalizedIdentifier) &&
          u.password === password
      );

      if (!matchedUser) {
        showAlert(
          formAlert,
          "Invalid email/username or password. Please try again.",
          "error"
        );
        setFieldError(identifierInput, identifierError, "");
        setFieldError(passwordInput, passwordError, "");
        return;
      }

      // Store active session & redirect to Dashboard
      setActiveSession(matchedUser, rememberMe);
      showAlert(
        formAlert,
        `Welcome back, ${matchedUser.fullName}! Redirecting to your dashboard...`,
        "success"
      );

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    });

    // Interactive Forgot Password Modal Logic
    initForgotPasswordModal();
  }

  /**
   * Handle opening, closing, and resetting passwords in the Forgot Password modal.
   */
  function initForgotPasswordModal() {
    const forgotLink = document.getElementById("forgotPasswordLink");
    const modal = document.getElementById("forgotModal");
    const closeModalBtn = document.getElementById("closeForgotModal");
    const resetForm = document.getElementById("resetPasswordForm");
    const resetAlert = document.getElementById("resetAlert");
    const resetIdentifier = document.getElementById("resetIdentifier");
    const resetNewPassword = document.getElementById("resetNewPassword");

    if (!forgotLink || !modal || !resetForm) return;

    function openModal() {
      hideAlert(resetAlert);
      resetForm.reset();
      modal.classList.remove("hidden");
      resetIdentifier.focus();
    }

    function closeModal() {
      modal.classList.add("hidden");
    }

    forgotLink.addEventListener("click", (event) => {
      event.preventDefault();
      openModal();
    });

    if (closeModalBtn) {
      closeModalBtn.addEventListener("click", closeModal);
    }

    // Close modal when clicking outside the modal card
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    // Close modal with Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });

    // Update user password in localStorage if account exists
    resetForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hideAlert(resetAlert);

      const identifier = resetIdentifier.value.trim().toLowerCase();
      const newPassword = resetNewPassword.value;

      if (!identifier) {
        showAlert(resetAlert, "Please enter your email or username.", "error");
        return;
      }

      if (newPassword.length < 8) {
        showAlert(
          resetAlert,
          "New password must contain at least 8 characters.",
          "error"
        );
        return;
      }

      const users = getUsers();
      const userIndex = users.findIndex(
        (u) =>
          u.email.toLowerCase() === identifier ||
          u.username.toLowerCase() === identifier
      );

      if (userIndex === -1) {
        showAlert(
          resetAlert,
          "No account found with that email or username.",
          "error"
        );
        return;
      }

      users[userIndex].password = newPassword;
      saveUsers(users);

      showAlert(
        resetAlert,
        "Password updated! You can now log in with your new password.",
        "success"
      );

      setTimeout(() => {
        closeModal();
      }, 1400);
    });
  }

  /**
   * Dashboard Page (dashboard.html):
   * Protect route, display user details, and handle Logout.
   */
  function initDashboardPage() {
    const activeSession = getActiveSession();

    // Redirect unauthenticated visitors back to Login
    if (!activeSession) {
      window.location.href = "login.html";
      return;
    }

    const avatarEl = document.getElementById("userAvatar");
    const dashFullNameEl = document.getElementById("dashFullName");
    const profileFullNameEl = document.getElementById("profileFullName");
    const profileUsernameEl = document.getElementById("profileUsername");
    const profileEmailEl = document.getElementById("profileEmail");
    const profileSessionModeEl = document.getElementById("profileSessionMode");
    const logoutBtn = document.getElementById("logoutBtn");

    // Generate initials for avatar badge
    const initials = activeSession.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

    if (avatarEl) avatarEl.textContent = initials || "U";
    if (dashFullNameEl) dashFullNameEl.textContent = activeSession.fullName;
    if (profileFullNameEl) profileFullNameEl.textContent = activeSession.fullName;
    if (profileUsernameEl) profileUsernameEl.textContent = `@${activeSession.username}`;
    if (profileEmailEl) profileEmailEl.textContent = activeSession.email;
    if (profileSessionModeEl) {
      profileSessionModeEl.textContent = activeSession.rememberMe
        ? "Remembered (Persistent)"
        : "Standard Tab Session";
    }

    // Handle Logout button click
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        clearActiveSession();
        window.location.href = "login.html";
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Application Entry Point
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initPasswordToggles();

    const currentPage = document.body.getAttribute("data-page");
    switch (currentPage) {
      case "index":
        initIndexPage();
        break;
      case "signup":
        initSignupPage();
        break;
      case "login":
        initLoginPage();
        break;
      case "dashboard":
        initDashboardPage();
        break;
      default:
        break;
    }
  });
})();
