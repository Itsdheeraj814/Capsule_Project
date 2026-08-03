/* ============================================
   TRAVELEASE – Login Page JavaScript
   Handles login form validation & simulation
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const togglePassword = document.getElementById('toggle-password');
  const rememberMe = document.getElementById('remember-me');
  const loginCard = document.querySelector('.login-card');

  // ── Already Logged In Check ───────────────────
  if (TravelEase.isLoggedIn()) {
    showAlreadyLoggedIn();
    return;
  }

  // ── Pre-fill from Remember Me ─────────────────
  const remembered = localStorage.getItem('te_remember');
  if (remembered && emailInput) {
    emailInput.value = remembered;
    if (rememberMe) rememberMe.checked = true;
  }

  // ── Toggle Password Visibility ────────────────
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';

      const icon = togglePassword.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
      }
    });
  }

  // ── Login Form Submission ─────────────────────
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      TravelEase.clearAllFieldErrors(loginForm);

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      let isValid = true;

      // Validate email
      if (!email) {
        TravelEase.showFieldError(emailInput, 'Please enter your email address');
        isValid = false;
      } else if (!TravelEase.isValidEmail(email)) {
        TravelEase.showFieldError(emailInput, 'Please enter a valid email address');
        isValid = false;
      }

      // Validate password
      if (!password) {
        TravelEase.showFieldError(passwordInput, 'Please enter your password');
        isValid = false;
      } else if (password.length < 6) {
        TravelEase.showFieldError(passwordInput, 'Password must be at least 6 characters');
        isValid = false;
      }

      if (!isValid) return;

      // Simulate login
      const userData = {
        email: email,
        timestamp: new Date().toISOString()
      };

      localStorage.setItem('te_user', JSON.stringify(userData));

      // Remember me
      if (rememberMe && rememberMe.checked) {
        localStorage.setItem('te_remember', email);
      } else {
        localStorage.removeItem('te_remember');
      }

      // Show success
      TravelEase.showToast('Login successful! Redirecting...', 'success');

      // Disable form
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';
      }

      // Redirect after delay
      setTimeout(() => {
        const redirect = TravelEase.getUrlParam('redirect');
        if (redirect) {
          window.location.href = redirect;
        } else {
          window.location.href = 'index.html';
        }
      }, 1200);
    });

    // Clear errors on input
    loginForm.querySelectorAll('input').forEach(input => {
      input.addEventListener('input', () => TravelEase.clearFieldError(input));
    });
  }

  // ── Already Logged In State ───────────────────
  function showAlreadyLoggedIn() {
    if (!loginCard) return;
    const user = TravelEase.getUser();
    const email = user ? user.email : '';

    loginCard.innerHTML = `
      <div class="already-logged-in">
        <div class="logged-in-icon">
          <i class="fa-solid fa-circle-check"></i>
        </div>
        <h2>You're Already Logged In</h2>
        <p>Signed in as <strong>${email}</strong></p>
        <div class="logged-in-actions">
          <a href="index.html" class="btn btn-primary">
            <i class="fa-solid fa-house"></i> Go to Home
          </a>
          <button class="btn btn-outline-dark" id="logout-btn">
            <i class="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </div>
    `;

    document.getElementById('logout-btn').addEventListener('click', () => {
      TravelEase.logout();
      TravelEase.showToast('Logged out successfully!', 'success');
      setTimeout(() => location.reload(), 800);
    });
  }
});
