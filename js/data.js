/* ============================================
   TRAVELEASE – Shared Data Module
   Central data store used by all pages
   ============================================ */

const TravelEase = (() => {
  'use strict';

  // ── Destinations ──────────────────────────────
  const DESTINATIONS = [
    {
      id: 'goa',
      name: 'Goa',
      description: 'Sun-kissed beaches, vibrant nightlife, and Portuguese-era heritage make Goa India\'s favourite coastal getaway.',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&h=400&fit=crop',
      priceLabel: '₹7,999',
      priceNum: 7999
    },
    {
      id: 'manali',
      name: 'Manali',
      description: 'Nestled in the Himalayas, Manali offers snow-capped peaks, adventure sports, and serene river valleys.',
      image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&h=400&fit=crop',
      priceLabel: '₹8,499',
      priceNum: 8499
    },
    {
      id: 'kerala',
      name: 'Kerala',
      description: 'God\'s Own Country enchants with tranquil backwaters, lush tea gardens, and Ayurvedic wellness retreats.',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&h=400&fit=crop',
      priceLabel: '₹9,499',
      priceNum: 9499
    }
  ];

  // ── Packages ──────────────────────────────────
  const PACKAGES = [
    {
      id: 'basic',
      name: 'Basic Package',
      priceLabel: '₹9,999',
      priceNum: 9999,
      duration: '3 Days / 2 Nights',
      features: [
        { text: 'Hotel Accommodation', included: true },
        { text: 'Breakfast Included', included: true },
        { text: '3 Days / 2 Nights', included: true },
        { text: 'City Tour', included: true },
        { text: 'Flight Not Included', included: false },
        { text: 'Dinner Not Included', included: false }
      ]
    },
    {
      id: 'premium',
      name: 'Premium Package',
      priceLabel: '₹19,999',
      priceNum: 19999,
      duration: '5 Days / 4 Nights',
      badge: 'Most Popular',
      features: [
        { text: 'Flight Included', included: true },
        { text: 'Luxury Hotel', included: true },
        { text: 'Breakfast & Dinner', included: true },
        { text: '5 Days / 4 Nights', included: true },
        { text: 'City & Heritage Tour', included: true },
        { text: 'Local Guide Not Included', included: false }
      ]
    },
    {
      id: 'family',
      name: 'Family Package',
      priceLabel: '₹29,999',
      priceNum: 29999,
      duration: '7 Days / 6 Nights',
      features: [
        { text: 'Family Suite', included: true },
        { text: 'Flight Included', included: true },
        { text: 'All Meals Covered', included: true },
        { text: '7 Days / 6 Nights', included: true },
        { text: 'Local Guide', included: true },
        { text: 'Adventure Activities', included: true }
      ]
    }
  ];

  // ── Availability ──────────────────────────────
  const AVAILABILITY = [
    { destination: 'Goa', destinationId: 'goa', seats: 20, status: 'Available' },
    { destination: 'Manali', destinationId: 'manali', seats: 0, status: 'Full' },
    { destination: 'Kerala', destinationId: 'kerala', seats: 8, status: 'Limited' }
  ];

  // ── Helper Functions ──────────────────────────

  function getPackageById(id) {
    return PACKAGES.find(p => p.id === id) || null;
  }

  function getDestinationById(id) {
    return DESTINATIONS.find(d => d.id === id) || null;
  }

  function getAvailabilityByDestination(destId) {
    return AVAILABILITY.find(a => a.destinationId === destId) || null;
  }

  function formatCurrency(num) {
    return '₹' + num.toLocaleString('en-IN');
  }

  // ── LocalStorage Helpers ──────────────────────

  function isLoggedIn() {
    return localStorage.getItem('te_user') !== null;
  }

  function getUser() {
    const data = localStorage.getItem('te_user');
    return data ? JSON.parse(data) : null;
  }

  function logout() {
    localStorage.removeItem('te_user');
  }

  function getBookings() {
    const data = localStorage.getItem('te_bookings');
    return data ? JSON.parse(data) : [];
  }

  function saveBooking(booking) {
    const bookings = getBookings();
    bookings.push(booking);
    localStorage.setItem('te_bookings', JSON.stringify(bookings));
  }

  // ── Toast Notification ────────────────────────

  function showToast(message, type = 'success') {
    // Remove existing toast if any
    const existing = document.querySelector('.te-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `te-toast te-toast-${type}`;

    const icons = {
      success: 'fa-circle-check',
      error: 'fa-circle-exclamation',
      info: 'fa-circle-info'
    };

    toast.innerHTML = `
      <i class="fa-solid ${icons[type] || icons.info}"></i>
      <span>${message}</span>
      <button class="te-toast-close" aria-label="Close">&times;</button>
    `;

    document.body.appendChild(toast);

    // Trigger entrance animation
    requestAnimationFrame(() => {
      toast.classList.add('te-toast-visible');
    });

    // Close button
    toast.querySelector('.te-toast-close').addEventListener('click', () => {
      toast.classList.remove('te-toast-visible');
      setTimeout(() => toast.remove(), 300);
    });

    // Auto remove after 4s
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.remove('te-toast-visible');
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }

  // ── Validation Helpers ────────────────────────

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^\d{10}$/.test(phone.replace(/[\s\-]/g, ''));
  }

  function showFieldError(input, message) {
    clearFieldError(input);
    input.classList.add('input-error');
    const errorSpan = document.createElement('span');
    errorSpan.className = 'field-error';
    errorSpan.textContent = message;
    input.parentNode.appendChild(errorSpan);
  }

  function clearFieldError(input) {
    input.classList.remove('input-error');
    const existing = input.parentNode.querySelector('.field-error');
    if (existing) existing.remove();
  }

  function clearAllFieldErrors(form) {
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  }

  // ── URL Parameter Helpers ─────────────────────

  function getUrlParam(key) {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
  }

  // ── Public API ────────────────────────────────

  return {
    DESTINATIONS,
    PACKAGES,
    AVAILABILITY,
    getPackageById,
    getDestinationById,
    getAvailabilityByDestination,
    formatCurrency,
    isLoggedIn,
    getUser,
    logout,
    getBookings,
    saveBooking,
    showToast,
    isValidEmail,
    isValidPhone,
    showFieldError,
    clearFieldError,
    clearAllFieldErrors,
    getUrlParam
  };
})();
