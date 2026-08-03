/* ============================================
   TRAVELEASE – Booking Page JavaScript
   Handles booking form, price calculation, and
   booking confirmation
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── Login Guard ───────────────────────────────
  if (!TravelEase.isLoggedIn()) {
    const currentParams = window.location.search.substring(1);
    window.location.href = `login.html?redirect=booking.html?${currentParams}`;
    return;
  }

  // ── Determine Selected Package/Destination ────
  const packageId = TravelEase.getUrlParam('package');
  const destinationId = TravelEase.getUrlParam('destination');

  let selectedItem = null;
  let itemType = '';

  if (packageId) {
    selectedItem = TravelEase.getPackageById(packageId);
    itemType = 'package';
  } else if (destinationId) {
    selectedItem = TravelEase.getDestinationById(destinationId);
    itemType = 'destination';
  }

  const summaryCard = document.getElementById('booking-summary-card');
  const bookingForm = document.getElementById('booking-form');
  const travellersInput = document.getElementById('booking-travellers');
  const basePriceEl = document.getElementById('base-price');
  const totalPriceEl = document.getElementById('total-price');
  const travellersCountEl = document.getElementById('travellers-count');
  const successOverlay = document.getElementById('booking-success');

  // ── No Selection Fallback ─────────────────────
  if (!selectedItem) {
    showNoSelection();
    return;
  }

  // ── Populate Summary ──────────────────────────
  populateSummary();

  // ── Dynamic Price Calculation ─────────────────
  let basePrice = selectedItem.priceNum;

  function updatePrice() {
    const count = parseInt(travellersInput.value) || 1;
    const total = basePrice * count;
    if (basePriceEl) basePriceEl.textContent = TravelEase.formatCurrency(basePrice);
    if (travellersCountEl) travellersCountEl.textContent = count;
    if (totalPriceEl) totalPriceEl.textContent = TravelEase.formatCurrency(total);
  }

  if (travellersInput) {
    travellersInput.addEventListener('input', updatePrice);
    updatePrice(); // initial
  }

  // ── Booking Form Submission ───────────────────
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      TravelEase.clearAllFieldErrors(bookingForm);

      const name = document.getElementById('booking-name');
      const email = document.getElementById('booking-email');
      const phone = document.getElementById('booking-phone');
      const travelDate = document.getElementById('booking-date');
      const travellers = document.getElementById('booking-travellers');
      const requests = document.getElementById('booking-requests');

      let isValid = true;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Name
      if (!name.value.trim()) {
        TravelEase.showFieldError(name, 'Please enter your full name');
        isValid = false;
      }

      // Email
      if (!email.value.trim()) {
        TravelEase.showFieldError(email, 'Please enter your email address');
        isValid = false;
      } else if (!TravelEase.isValidEmail(email.value.trim())) {
        TravelEase.showFieldError(email, 'Please enter a valid email address');
        isValid = false;
      }

      // Phone
      if (!phone.value.trim()) {
        TravelEase.showFieldError(phone, 'Please enter your phone number');
        isValid = false;
      } else if (!TravelEase.isValidPhone(phone.value.trim())) {
        TravelEase.showFieldError(phone, 'Please enter a valid 10-digit phone number');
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

      // Travellers
      if (!travellers.value || parseInt(travellers.value) < 1) {
        TravelEase.showFieldError(travellers, 'At least 1 traveller required');
        isValid = false;
      }

      if (!isValid) return;

      // Generate booking
      const bookingId = 'TE-' + Date.now();
      const numTravellers = parseInt(travellers.value) || 1;
      const totalAmount = basePrice * numTravellers;

      const booking = {
        id: bookingId,
        type: itemType,
        itemId: itemType === 'package' ? packageId : destinationId,
        itemName: selectedItem.name,
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        travelDate: travelDate.value,
        travellers: numTravellers,
        specialRequests: requests.value.trim(),
        basePrice: basePrice,
        totalAmount: totalAmount,
        bookedAt: new Date().toISOString()
      };

      // Save to localStorage
      TravelEase.saveBooking(booking);

      // Show success overlay
      showBookingSuccess(booking);
    });

    // Clear errors on input
    bookingForm.querySelectorAll('input, textarea').forEach(input => {
      input.addEventListener('input', () => TravelEase.clearFieldError(input));
    });
  }


  /* ── Helper Functions ────────────────────────── */

  function populateSummary() {
    if (!summaryCard) return;

    if (itemType === 'package') {
      const pkg = selectedItem;
      summaryCard.innerHTML = `
        <div class="summary-header">
          <i class="fa-solid fa-suitcase-rolling"></i>
          <h3>${pkg.name}</h3>
          ${pkg.badge ? `<span class="package-badge-sm">${pkg.badge}</span>` : ''}
        </div>
        <div class="summary-price">${pkg.priceLabel} <span>per person</span></div>
        <div class="summary-duration"><i class="fa-regular fa-clock"></i> ${pkg.duration}</div>
        <ul class="summary-features">
          ${pkg.features.map(f => `
            <li class="${f.included ? '' : 'disabled'}">
              <i class="fa-solid ${f.included ? 'fa-check' : 'fa-xmark'}"></i>
              ${f.text}
            </li>
          `).join('')}
        </ul>
      `;
    } else {
      const dest = selectedItem;
      const avail = TravelEase.getAvailabilityByDestination(dest.id);
      const statusClass = avail ? `badge-${avail.status.toLowerCase()}` : '';
      summaryCard.innerHTML = `
        <div class="summary-img">
          <img src="${dest.image}" alt="${dest.name}">
        </div>
        <div class="summary-header">
          <i class="fa-solid fa-location-dot"></i>
          <h3>${dest.name}</h3>
        </div>
        <p class="summary-desc">${dest.description}</p>
        <div class="summary-price">${dest.priceLabel} <span>per person</span></div>
        ${avail ? `<div class="summary-avail"><span class="badge ${statusClass}">${avail.status}</span> — ${avail.seats} seats left</div>` : ''}
      `;
    }
  }

  function showNoSelection() {
    const main = document.querySelector('.booking-page-section');
    if (!main) return;

    main.innerHTML = `
      <div class="container">
        <div class="no-selection-card">
          <div class="no-selection-icon">
            <i class="fa-solid fa-magnifying-glass"></i>
          </div>
          <h2>No Package Selected</h2>
          <p>It looks like you haven't selected a package or destination yet. Browse our amazing options and come back to book!</p>
          <div class="no-selection-actions">
            <a href="index.html#packages" class="btn btn-primary">
              <i class="fa-solid fa-box-open"></i> View Packages
            </a>
            <a href="index.html#destinations" class="btn btn-outline-dark">
              <i class="fa-solid fa-map-location-dot"></i> View Destinations
            </a>
          </div>
        </div>
      </div>
    `;
  }

  function showBookingSuccess(booking) {
    if (!successOverlay) return;

    document.getElementById('success-booking-id').textContent = booking.id;
    document.getElementById('success-item-name').textContent = booking.itemName;
    document.getElementById('success-travel-date').textContent = formatDate(booking.travelDate);
    document.getElementById('success-travellers').textContent = booking.travellers + (booking.travellers > 1 ? ' travellers' : ' traveller');
    document.getElementById('success-total').textContent = TravelEase.formatCurrency(booking.totalAmount);

    successOverlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
});
