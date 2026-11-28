# RBS TEAM — Sign Up & Login Web Application

A modern, responsive authentication portal built with **HTML5**, **CSS3**, and **vanilla JavaScript**. It demonstrates client-side form validation, password visibility toggles, session handling, and browser-based demo persistence using `localStorage` and `sessionStorage`.

## Features

- **Landing Portal (`index.html`)**
  - Clean welcome view with quick navigation to Login and Sign Up.
  - Automatically reveals a **Go to Your Dashboard** shortcut when an active user session exists.
- **Sign Up Page (`signup.html`)**
  - Fields: Full Name, Email Address, Username, Password, and Confirm Password.
  - Client-side validation:
    - Required field checks for all inputs.
    - Full Name minimum length (`2` characters).
    - Valid email format check.
    - Username format check (`3–20` characters: letters, numbers, `.`, `_`, or `-`).
    - Password minimum length (`8` characters) and matching Confirm Password verification.
    - Duplicate email and username prevention.
  - Show/hide password toggle buttons on both password fields.
  - Inline field errors, top-level alert banners, and automatic redirect to `login.html` after registration.
- **Login Page (`login.html`)**
  - Sign in using either **Email Address** or **Username** plus password.
  - Show/hide password toggle.
  - **Remember Me** checkbox:
    - Checked: keeps the session in `localStorage` and remembers your identifier for future logins.
    - Unchecked: keeps the session in `sessionStorage` for the current browser tab only.
  - Interactive **Forgot Password?** demo modal that lets a registered user reset their password in `localStorage`.
- **Protected Dashboard (`dashboard.html`)**
  - Redirects unauthenticated visitors back to `login.html`.
  - Displays user initials avatar, Full Name, Username, Email Address, and current session mode.
  - **Logout** button clears active session data and returns to `login.html`.
- **Responsive Design (`style.css`)**
  - Gradient background with decorative accent blobs, rounded inputs/buttons, smooth hover/focus transitions, inline SVG icons, and responsive layouts for mobile, tablet, and desktop screens.

## Project Structure

```text
project/
├── index.html      # Welcome & navigation landing page
├── signup.html     # User registration page
├── login.html      # User login page + Forgot Password demo modal
├── dashboard.html  # Protected user dashboard
├── style.css       # Shared responsive styles and theme tokens
├── script.js       # Form validation, UI toggles, and storage-based auth
└── README.md       # Project documentation
```

## Browser Storage Keys (Demo)

All demo data is stored locally in your browser via `script.js`:

- `rbs_team_users` (`localStorage`) — Array of registered demo user objects.
- `rbs_team_active_session` (`localStorage` or `sessionStorage`) — Currently signed-in user session.
- `rbs_team_remembered_identifier` (`localStorage`) — Saved email identifier when **Remember Me** is enabled.

> **Note:** This is a frontend-only educational/demo project. Passwords are stored in browser `localStorage` without a backend server or cryptographic hashing, so it should not be used with real sensitive credentials in production.

## How to Run Locally

### Option 1: VS Code Live Server (Recommended)
1. Open the project folder (`project`) in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if it is not already installed.
3. Open `index.html` and click **Go Live** in the bottom-right status bar (or right-click `index.html` → **Open with Live Server**).
4. The app will open in your browser (typically at `http://127.0.0.1:5500/index.html`).

### Option 2: Python HTTP Server
1. Open a terminal inside the project directory.
2. Run:
   ```bash
   py -m http.server 5500
   ```
3. Visit `http://localhost:5500/index.html` in your browser.
