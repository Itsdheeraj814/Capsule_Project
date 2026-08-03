/* ============================================
   TRAVELEASE – Main Homepage JavaScript
   Handles all interactivity on index.html
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── 1. Navigation Setup ───────────────────────
  initNavigation();

  // ── 2. Search Form Validation ─────────────────
  initSearchForm();

  // ── 3. View Details Modals ────────────────────
  initDestinationModals();

  // ── 4. Book Package Buttons ───────────────────
  initPackageButtons();

  // ── 5. Dynamic Availability Table ─────────────
  initAvailabilityTable();

  // ── 6. Newsletter Form ────────────────────────
  initNewsletter();

  // ── 7. Scroll Effects ─────────────────────────
  initScrollEffects();


  /* ============================================
     1. NAVIGATION
     ============================================ */
  function initNavigation() {
    const navList = document.querySelector('.nav-list');
    const navToggle = document.getElementById('nav-toggle');

    // Add Login/Logout link to nav
    if (navList) {
      const loginLi = document.createElement('li');
      updateAuthLink(loginLi);
      navList.appendChild(loginLi);
    }

    // Close mobile nav on link click
    if (navList && navToggle) {
      navList.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
          navToggle.checked = false;
        }
      });
    }

    // Fix logo links to go to index.html
    document.querySelectorAll('.logo').forEach(logo => {
      logo.setAttribute('href', 'index.html');
    });
  }

  function updateAuthLink(li) {
    if (TravelEase.isLoggedIn()) {
      const user = TravelEase.getUser();
      li.innerHTML = `<a href="#" class="nav-auth-link" id="nav-logout">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </a>`;
      li.querySelector('#nav-logout').addEventListener('click', (e) => {
        e.preventDefault();
        TravelEase.logout();
        TravelEase.showToast('Logged out successfully!', 'success');
        setTimeout(() => location.reload(), 800);
      });
    } else {
      li.innerHTML = `<a href="login.html" class="nav-auth-link">
        <i class="fa-solid fa-user"></i> Login
      </a>`;
    }
  }


  /* ============================================
     2. SEARCH FORM VALIDATION
     ============================================ */
  function initSearchForm() {
    const form = document.querySelector('.booking-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      TravelEase.clearAllFieldErrors(form);

      const destination = document.getElementById('destination');
      const travelDate = document.getElementById('travel-date');
      const returnDate = document.getElementById('return-date');
      const guests = document.getElementById('guests');
      const travelType = document.getElementById('travel-type');

      let isValid = true;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Destination
      if (!destination.value.trim()) {
        TravelEase.showFieldError(destination, 'Please enter a destination');
        isValid = false;
      }

      // Travel date
      if (!travelDate.value) {
        TravelEase.showFieldError(travelDate, 'Please select a travel date');
        isValid = false;
      } else if (new Date(travelDate.value) < today) {
        TravelEase.showFieldError(travelDate, 'Travel date cannot be in the past');
        isValid = false;
      }

      // Return date
      if (!returnDate.value) {
        TravelEase.showFieldError(returnDate, 'Please select a return date');
        isValid = false;
      } else if (travelDate.value && new Date(returnDate.value) <= new Date(travelDate.value)) {
        TravelEase.showFieldError(returnDate, 'Return date must be after travel date');
        isValid = false;
      }

      // Guests
      if (!guests.value || parseInt(guests.value) < 1) {
        TravelEase.showFieldError(guests, 'Please enter at least 1 guest');
        isValid = false;
      }

      // Travel type
      if (!travelType.value) {
        TravelEase.showFieldError(travelType, 'Please select a travel type');
        isValid = false;
      }

      if (isValid) {
        TravelEase.showToast('Searching for available trips...', 'info');
        // Scroll to availability section
        const availSection = document.getElementById('availability');
        if (availSection) {
          setTimeout(() => {
            availSection.scrollIntoView({ behavior: 'smooth' });
            // Highlight matching row
            highlightAvailabilityRow(destination.value.trim());
          }, 500);
        }
      }
    });

    // Clear errors on input
    form.querySelectorAll('input, select').forEach(input => {
      input.addEventListener('input', () => TravelEase.clearFieldError(input));
      input.addEventListener('change', () => TravelEase.clearFieldError(input));
    });
  }

  function highlightAvailabilityRow(searchTerm) {
    const rows = document.querySelectorAll('.availability-table tbody tr');
    rows.forEach(row => {
      row.classList.remove('row-highlight');
      const destCell = row.querySelector('td:first-child');
      if (destCell && destCell.textContent.toLowerCase().includes(searchTerm.toLowerCase())) {
        row.classList.add('row-highlight');
        setTimeout(() => row.classList.remove('row-highlight'), 3000);
      }
    });
  }


  /* ============================================
     3. VIEW DETAILS MODALS
     ============================================ */
  function initDestinationModals() {
    const cards = document.querySelectorAll('.destination-card');

    cards.forEach((card, index) => {
      const viewBtn = card.querySelector('.btn');
      if (!viewBtn) return;

      const dest = TravelEase.DESTINATIONS[index];
      if (!dest) return;

      // Add data attribute
      card.setAttribute('data-destination', dest.id);

      viewBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openDestinationModal(dest);
      });
    });
  }

  function openDestinationModal(dest) {
    const availability = TravelEase.getAvailabilityByDestination(dest.id);
    const statusClass = availability
      ? `badge-${availability.status.toLowerCase()}`
      : 'badge-available';
    const statusText = availability ? availability.status : 'Unknown';
    const seats = availability ? availability.seats : '—';
    const isFull = availability && availability.status === 'Full';

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-content">
        <button class="modal-close" aria-label="Close modal">&times;</button>
        <div class="modal-img">
          <img src="${dest.image}" alt="${dest.name}">
        </div>
        <div class="modal-body">
          <h2>${dest.name}</h2>
          <p class="modal-description">${dest.description}</p>
          <div class="modal-meta">
            <div class="modal-meta-item">
              <i class="fa-solid fa-tag"></i>
              <span>Starting from <strong>${dest.priceLabel}</strong></span>
            </div>
            <div class="modal-meta-item">
              <i class="fa-solid fa-chair"></i>
              <span>${seats} seats available</span>
            </div>
            <div class="modal-meta-item">
              <span class="badge ${statusClass}">${statusText}</span>
            </div>
          </div>
          ${isFull
            ? '<p class="modal-full-msg"><i class="fa-solid fa-circle-exclamation"></i> This destination is fully booked. Please check back later.</p>'
            : `<a href="booking.html?destination=${dest.id}" class="btn btn-primary btn-block modal-book-btn" id="modal-book-${dest.id}">
                <i class="fa-solid fa-calendar-check"></i> Book Now
              </a>`
          }
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Animate in
    requestAnimationFrame(() => overlay.classList.add('modal-visible'));

    // Close handlers
    const closeModal = () => {
      overlay.classList.remove('modal-visible');
      document.body.style.overflow = '';
      setTimeout(() => overlay.remove(), 300);
    };

    overlay.querySelector('.modal-close').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Book Now button login check
    const bookBtn = overlay.querySelector('.modal-book-btn');
    if (bookBtn && !isFull) {
      bookBtn.addEventListener('click', (e) => {
        if (!TravelEase.isLoggedIn()) {
          e.preventDefault();
          closeModal();
          window.location.href = `login.html?redirect=booking.html?destination=${dest.id}`;
        }
      });
    }

    // Close on Escape
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }


  /* ============================================
     4. BOOK PACKAGE BUTTONS
     ============================================ */
  function initPackageButtons() {
    const packageIds = ['basic', 'premium', 'family'];

    packageIds.forEach(id => {
      const btn = document.getElementById(`book-${id}`);
      if (!btn) return;

      btn.setAttribute('data-package', id);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (TravelEase.isLoggedIn()) {
          window.location.href = `booking.html?package=${id}`;
        } else {
          window.location.href = `login.html?redirect=booking.html?package=${id}`;
        }
      });
    });
  }


  /* ============================================
     5. DYNAMIC AVAILABILITY TABLE
     ============================================ */
  function initAvailabilityTable() {
    const tbody = document.getElementById('availability-tbody');
    if (!tbody) return;

    // Clear existing static rows
    tbody.innerHTML = '';

    // Build rows from data
    TravelEase.AVAILABILITY.forEach(item => {
      const tr = document.createElement('tr');
      const isFull = item.status === 'Full';
      const badgeClass = item.status === 'Available'
        ? 'badge-available'
        : item.status === 'Limited'
          ? 'badge-limited'
          : 'badge-full';

      tr.innerHTML = `
        <td>${item.destination}</td>
        <td>${item.seats}</td>
        <td><span class="badge ${badgeClass}">${item.status}</span></td>
        <td>
          <button class="btn btn-sm btn-primary avail-book-btn"
                  data-dest="${item.destinationId}"
                  ${isFull ? 'disabled' : ''}>
            ${isFull ? 'Sold Out' : 'Book'}
          </button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    // Add Action column header
    const thead = document.querySelector('.availability-table thead tr');
    if (thead && !thead.querySelector('.avail-action-th')) {
      const th = document.createElement('th');
      th.className = 'avail-action-th';
      th.textContent = 'Action';
      thead.appendChild(th);
    }

    // Book button clicks
    tbody.querySelectorAll('.avail-book-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const destId = btn.getAttribute('data-dest');
        if (TravelEase.isLoggedIn()) {
          window.location.href = `booking.html?destination=${destId}`;
        } else {
          window.location.href = `login.html?redirect=booking.html?destination=${destId}`;
        }
      });
    });
  }


  /* ============================================
     6. NEWSLETTER FORM
     ============================================ */
  function initNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletter-email');
      const email = emailInput.value.trim();

      if (!email) {
        TravelEase.showToast('Please enter your email address.', 'error');
        return;
      }

      if (!TravelEase.isValidEmail(email)) {
        TravelEase.showToast('Please enter a valid email address.', 'error');
        return;
      }

      // Check if already subscribed
      const existing = localStorage.getItem('te_newsletter');
      if (existing === email) {
        TravelEase.showToast('You are already subscribed with this email!', 'info');
        return;
      }

      // Save subscription
      localStorage.setItem('te_newsletter', email);
      TravelEase.showToast('Successfully subscribed! 🎉', 'success');
      emailInput.value = '';
    });
  }


  /* ============================================
     7. SCROLL EFFECTS
     ============================================ */
  function initScrollEffects() {
    const header = document.getElementById('header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('header-scrolled');
      } else {
        header.classList.remove('header-scrolled');
      }
    });
  }
});
