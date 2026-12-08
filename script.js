// ============================================================
// PureSmile — Interactions (premium edition)
// Static copy: annotated in index.html (data-i18n). Dynamic copy:
// the data objects below store i18n keys, resolved with t() when rendered.
// Dictionaries live in i18n/languages/*.json
// ============================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Preloader ---------- */
(function hidePreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;
  let hidden = false;
  function hide() {
    if (hidden) return;
    hidden = true;
    preloader.classList.add('done');
    setTimeout(() => preloader.remove(), 1000);
  }
  window.addEventListener('load', () => setTimeout(hide, 500));
  setTimeout(hide, 2400); // fallback: never trap the visitor
})();

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');

function setMobileMenuOpen(isOpen) {
  mobileMenu.classList.toggle('hidden', !isOpen);
  mobileMenu.classList.toggle('flex', isOpen);
  menuIcon.classList.toggle('fa-bars', !isOpen);
  menuIcon.classList.toggle('fa-xmark', isOpen);
  menuBtn.setAttribute('aria-expanded', String(isOpen));
  menuBtn.setAttribute('aria-label', isOpen ? t('js.menu.close') : t('aria-label-menu-principal'));
}

menuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setMobileMenuOpen(mobileMenu.classList.contains('hidden'));
});

// the language switcher lives inside the mobile menu: close it after a switch
mobileMenu.addEventListener('i18n:close-menu', () => setMobileMenuOpen(false));

document.addEventListener('click', (e) => {
  if (!mobileMenu.classList.contains('hidden') && !menuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
    setMobileMenuOpen(false);
  }
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMobileMenuOpen(false));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
    setMobileMenuOpen(false);
    menuBtn.focus();
  }
});

/* ---------- Header state, scroll progress & parallax ---------- */
const navContainer = document.getElementById('navbar-container');
const nav = document.getElementById('navbar');
const topbar = document.getElementById('topbar');
const scrollProgress = document.getElementById('scroll-progress');
const parallaxEls = document.querySelectorAll('[data-parallax]');
let navScrolled = false;
let scrollTicking = false;

function handleScroll() {
  const y = window.scrollY;

  // Navbar shrink + topbar collapse
  if (y > 80 !== navScrolled) {
    navScrolled = y > 80;
    navContainer.classList.toggle('bg-navy-dark/85', navScrolled);
    navContainer.classList.toggle('backdrop-blur-xl', navScrolled);
    navContainer.classList.toggle('shadow-2xl', navScrolled);
    navContainer.classList.toggle('border-b', navScrolled);
    navContainer.classList.toggle('border-gold/10', navScrolled);
    nav.classList.toggle('py-5', !navScrolled);
    nav.classList.toggle('py-4', navScrolled);
    if (topbar) topbar.classList.toggle('is-hidden', navScrolled);
  }

  // Reading progress bar
  if (scrollProgress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(y / max, 1) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
  }

  // Gentle hero parallax
  if (!prefersReducedMotion && y < window.innerHeight) {
    parallaxEls.forEach(el => {
      el.style.transform = `translateY(${y * 0.06}px)`;
    });
  }
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(() => {
      handleScroll();
      scrollTicking = false;
    });
  }
}, { passive: true });
handleScroll();

/* ---------- Hero particles (champagne dust) ---------- */
const canvas = document.getElementById('hero-particles');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  let particlesVisible = true;
  const GOLD = '200, 164, 93';

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = canvas.parentElement.clientHeight || window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(anywhere = false) {
      this.x = Math.random() * canvas.width;
      this.y = anywhere ? Math.random() * canvas.height : canvas.height + 10;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.35 + 0.08); // drift upward like golden dust
      this.radius = Math.random() * 1.4 + 0.5;
      this.alpha = Math.random() * 0.45 + 0.12;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset();
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${GOLD}, ${this.alpha})`;
      ctx.fill();
    }
  }

  function initParticles() {
    resizeCanvas();
    const count = window.innerWidth < 768 ? 26 : 48;
    particles = Array.from({ length: count }, () => new Particle());
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => p.draw());
    }
  }

  function animateParticles() {
    if (particlesVisible && !prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });

      // Fine golden constellation lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${GOLD}, ${0.07 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }
    requestAnimationFrame(animateParticles);
  }

  // Pause rendering when the hero leaves the viewport
  new IntersectionObserver((entries) => {
    particlesVisible = entries[0].isIntersecting;
  }, { threshold: 0 }).observe(canvas);

  window.addEventListener('resize', initParticles);
  initParticles();
  animateParticles();
}

/* ---------- Animated counters ---------- */
const statsObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.counter-val').forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      const suffix = counter.getAttribute('data-suffix') || '';
      const format = (val) => (val >= 1000
        ? val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + suffix
        : val + suffix);

      if (prefersReducedMotion) {
        counter.innerText = format(target);
        return;
      }
      const duration = 2000;
      const startTime = performance.now();
      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        counter.innerText = format(Math.floor(easeProgress * target));
        if (progress < 1) requestAnimationFrame(updateCounter);
        else counter.innerText = format(target);
      }
      requestAnimationFrame(updateCounter);
    });
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });

const statsSection = document.getElementById('stats-section');
if (statsSection) statsObserver.observe(statsSection);

/* ---------- Before / After sliders (pointer + keyboard) ---------- */
function initBeforeAfterSliders() {
  document.querySelectorAll('.before-after-container').forEach(container => {
    const handle = container.querySelector('.drag-handle');
    const afterImage = container.querySelector('.after-image');
    let isDragging = false;

    function setPosition(position) {
      const clamped = Math.max(0, Math.min(100, position));
      handle.style.left = `${clamped}%`;
      afterImage.style.clipPath = `polygon(${clamped}% 0%, 100% 0%, 100% 100%, ${clamped}% 100%)`;
      handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    }

    function moveFromClientX(clientX) {
      const rect = container.getBoundingClientRect();
      setPosition(((clientX - rect.left) / rect.width) * 100);
    }

    container.addEventListener('pointerdown', (e) => {
      isDragging = true;
      try { container.setPointerCapture(e.pointerId); } catch (_) {}
      moveFromClientX(e.clientX);
      e.preventDefault();
    });
    container.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      moveFromClientX(e.clientX);
    });
    ['pointerup', 'pointercancel'].forEach(evt =>
      container.addEventListener(evt, () => { isDragging = false; }));

    handle.addEventListener('keydown', (e) => {
      const current = parseFloat(handle.style.left) || 50;
      if (e.key === 'ArrowLeft') { setPosition(current - 4); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { setPosition(current + 4); e.preventDefault(); }
      else if (e.key === 'Home') { setPosition(0); e.preventDefault(); }
      else if (e.key === 'End') { setPosition(100); e.preventDefault(); }
    });
  });
}
initBeforeAfterSliders();

/* ---------- Scroll reveal (with sibling stagger) ---------- */
document.querySelectorAll('.reveal').forEach(el => {
  if (el.style.getPropertyValue('--d')) return;
  const siblings = el.parentElement
    ? Array.from(el.parentElement.querySelectorAll(':scope > .reveal'))
    : [];
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.setProperty('--d', `${(idx % 3) * 0.12}s`);
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal:not(.active)').forEach(el => revealObserver.observe(el));

/* ---------- Spotlight hover on cards ---------- */
if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* ---------- Testimonials carousel ---------- */
const track = document.querySelector('.testimonial-track');
const dots = document.querySelectorAll('.testimonial-dot');
const totalTestimonials = dots.length;
const carouselContainer = document.querySelector('.testimonial-carousel-container');
let currentTestimonial = 0;
let testimonialInterval = null;

function showTestimonial(index) {
  currentTestimonial = (index + totalTestimonials) % totalTestimonials;
  track.style.transform = `translateX(-${currentTestimonial * 100}%)`;
  dots.forEach((dot, i) => {
    const isActive = i === currentTestimonial;
    dot.classList.toggle('bg-gold', isActive);
    dot.classList.toggle('w-8', isActive);
    dot.classList.toggle('bg-pearl/25', !isActive);
    dot.classList.toggle('w-2.5', !isActive);
    if (isActive) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function startCarousel() {
  if (prefersReducedMotion) return;
  stopCarousel();
  testimonialInterval = setInterval(() => showTestimonial(currentTestimonial + 1), 4500);
}
function stopCarousel() {
  if (testimonialInterval) clearInterval(testimonialInterval);
  testimonialInterval = null;
}

if (track && totalTestimonials) {
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    showTestimonial(i);
    startCarousel();
  }));

  const prevBtn = document.getElementById('testi-prev');
  const nextBtn = document.getElementById('testi-next');
  if (prevBtn) prevBtn.addEventListener('click', () => { showTestimonial(currentTestimonial - 1); startCarousel(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { showTestimonial(currentTestimonial + 1); startCarousel(); });

  if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', stopCarousel);
    carouselContainer.addEventListener('mouseleave', startCarousel);
    carouselContainer.addEventListener('focusin', stopCarousel);
    carouselContainer.addEventListener('focusout', startCarousel);

    // Swipe support
    let touchStartX = null;
    carouselContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      stopCarousel();
    }, { passive: true });
    carouselContainer.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) showTestimonial(currentTestimonial + (delta < 0 ? 1 : -1));
      touchStartX = null;
      startCarousel();
    }, { passive: true });
  }
  startCarousel();
}

/* ---------- Scroll-to-top ---------- */
const scrollTopBtn = document.getElementById('scroll-top-btn');
if (scrollTopBtn) {
  scrollTopBtn.classList.add('hidden');
  let topVisible = false;

  window.addEventListener('scroll', () => {
    const shouldShow = window.scrollY > 600;
    if (shouldShow === topVisible) return;
    topVisible = shouldShow;
    if (shouldShow) {
      scrollTopBtn.classList.remove('hidden');
      requestAnimationFrame(() => {
        scrollTopBtn.classList.remove('opacity-0', 'scale-90', 'translate-y-4');
        scrollTopBtn.classList.add('opacity-100', 'scale-100', 'translate-y-0');
      });
    } else {
      scrollTopBtn.classList.add('opacity-0', 'scale-90', 'translate-y-4');
      scrollTopBtn.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
      setTimeout(() => {
        if (window.scrollY <= 600) scrollTopBtn.classList.add('hidden');
      }, 300);
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* ---------- Services data & modal ---------- */
const servicesData = {
  blanchiment: {
    title: "svc.blanchiment.title",
    subtitle: "svc.blanchiment.subtitle",
    price: "svc.blanchiment.price",
    duration: "svc.blanchiment.duration",
    description: "svc.blanchiment.description",
    features: [
      "svc.blanchiment.feature.1",
      "svc.blanchiment.feature.2",
      "svc.blanchiment.feature.3",
      "svc.blanchiment.feature.4",
      "svc.blanchiment.feature.5"
    ]
  },
  orthodontie: {
    title: "svc.orthodontie.title",
    subtitle: "svc.orthodontie.subtitle",
    price: "svc.orthodontie.price",
    duration: "svc.orthodontie.duration",
    description: "svc.orthodontie.description",
    features: [
      "svc.orthodontie.feature.1",
      "svc.orthodontie.feature.2",
      "svc.orthodontie.feature.3",
      "svc.orthodontie.feature.4",
      "svc.orthodontie.feature.5"
    ]
  },
  implants: {
    title: "svc.implants.title",
    subtitle: "svc.implants.subtitle",
    price: "svc.implants.price",
    duration: "svc.implants.duration",
    description: "svc.implants.description",
    features: [
      "svc.implants.feature.1",
      "svc.implants.feature.2",
      "svc.implants.feature.3",
      "svc.implants.feature.4",
      "svc.implants.feature.5"
    ]
  },
  facettes: {
    title: "svc.facettes.title",
    subtitle: "svc.facettes.subtitle",
    price: "svc.facettes.price",
    duration: "svc.facettes.duration",
    description: "svc.facettes.description",
    features: [
      "svc.facettes.feature.1",
      "svc.facettes.feature.2",
      "svc.facettes.feature.3",
      "svc.facettes.feature.4",
      "svc.facettes.feature.5"
    ]
  },
  gencives: {
    title: "svc.gencives.title",
    subtitle: "svc.gencives.subtitle",
    price: "svc.gencives.price",
    duration: "svc.gencives.duration",
    description: "svc.gencives.description",
    features: [
      "svc.gencives.feature.1",
      "svc.gencives.feature.2",
      "svc.gencives.feature.3",
      "svc.gencives.feature.4",
      "svc.gencives.feature.5"
    ]
  },
  pediatrique: {
    title: "svc.pediatrique.title",
    subtitle: "svc.pediatrique.subtitle",
    price: "svc.pediatrique.price",
    duration: "svc.pediatrique.duration",
    description: "svc.pediatrique.description",
    features: [
      "svc.pediatrique.feature.1",
      "svc.pediatrique.feature.2",
      "svc.pediatrique.feature.3",
      "svc.pediatrique.feature.4",
      "svc.pediatrique.feature.5"
    ]
  }
};

const modal = document.getElementById('service-modal');
const modalContent = document.getElementById('modal-content');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalFeatures = document.getElementById('modal-features');
const modalPrice = document.getElementById('modal-price');
const modalDuration = document.getElementById('modal-duration');
const closeModalBtn = document.getElementById('close-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalBookBtn = document.getElementById('modal-book-btn');
let selectedServiceKey = '';
let lastFocusedElement = null;

function openServiceModal(key) {
  const data = servicesData[key];
  if (!data || !modal) return;
  selectedServiceKey = key;
  lastFocusedElement = document.activeElement;

  modalSubtitle.textContent = t(data.subtitle);
  modalTitle.textContent = t(data.title);
  modalDescription.textContent = t(data.description);
  if (modalPrice) modalPrice.textContent = t(data.price);
  if (modalDuration) modalDuration.textContent = t(data.duration);

  modalFeatures.innerHTML = '';
  data.features.forEach(feat => {
    const li = document.createElement('li');
    li.className = 'flex items-start gap-3';
    li.innerHTML = `<span class="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-gold/12 border border-gold/35 flex items-center justify-center"><i class="fa-solid fa-check text-gold text-[10px]" aria-hidden="true"></i></span><span>${t(feat)}</span>`;
    modalFeatures.appendChild(li);
  });

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    modalContent.classList.remove('scale-95');
    modalContent.classList.add('scale-100');
  });
  if (closeModalBtn) closeModalBtn.focus({ preventScroll: true });
}

function closeModal() {
  if (!modal || modal.classList.contains('hidden')) return;
  modalContent.classList.remove('scale-100');
  modalContent.classList.add('scale-95');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }, 200);
}

if (modal) {
  closeModalBtn.addEventListener('click', closeModal);
  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  modalBookBtn.addEventListener('click', () => {
    closeModal();
    const selectService = document.getElementById('select-service');
    if (selectService) {
      selectService.value = selectedServiceKey;
      selectService.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (typeof window.goToFormStep === 'function') window.goToFormStep(2);
    const formSection = document.getElementById('reservation');
    if (formSection) {
      setTimeout(() => formSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }), 120);
    }
  });
}

/* ---------- Multi-step booking form with real time slots ---------- */
const form = document.getElementById('booking-form');
const bookingCard = document.getElementById('booking-card');
const bookingSuccess = document.getElementById('booking-success');
const resetBookingBtn = document.getElementById('reset-booking');
const dateInput = document.getElementById('date-rdv');
const serviceSelect = document.getElementById('select-service');
const slotGrid = document.getElementById('slot-grid');
const slotHint = document.getElementById('slot-hint');
const slotError = document.getElementById('slot-error');
const recapEl = document.getElementById('booking-recap');
let lastBookingFirstName = '';
let lastBookingRef = '';
const selectElements = document.querySelectorAll('.floating-select');

const SLOT_HINT_DEFAULT = () => t('js.slot.hintDefault');
let currentFormStep = 1;
let chosenSlot = null; // { dateStr, time }

function goToFormStep(n) {
  currentFormStep = n;
  document.querySelectorAll('.form-step').forEach(stepEl => {
    stepEl.classList.toggle('hidden', parseInt(stepEl.dataset.step, 10) !== n);
  });
  document.querySelectorAll('.form-step-dot').forEach(dot => {
    const num = parseInt(dot.dataset.dot, 10);
    dot.classList.toggle('active', num === n);
    dot.classList.toggle('done', num < n);
    const numEl = dot.querySelector('.dot-num');
    if (numEl) {
      numEl.innerHTML = num < n ? '<i class="fa-solid fa-check text-[11px]" aria-hidden="true"></i>' : String(num);
    }
  });
  document.querySelectorAll('.form-step-line').forEach(line => {
    line.classList.toggle('active', parseInt(line.dataset.line, 10) < n);
  });
  if (n === 3) buildRecap();
}
window.goToFormStep = goToFormStep;

function firstInvalidField(fields) {
  for (const f of fields) {
    if (f && !f.checkValidity()) return f;
  }
  return null;
}

function validateStep1(showErrors = true) {
  const fields = [
    document.getElementById('nom-complet'),
    document.getElementById('tel-phone'),
    document.getElementById('email-address')
  ];
  const invalid = firstInvalidField(fields);
  if (invalid) {
    if (showErrors) { invalid.reportValidity(); invalid.focus(); }
    return false;
  }
  return true;
}

function validateStep2(showErrors = true) {
  if (!serviceSelect || !serviceSelect.value) {
    if (showErrors && serviceSelect) { serviceSelect.reportValidity(); serviceSelect.focus(); }
    return false;
  }
  if (!dateInput || !dateInput.value) {
    if (showErrors && dateInput) { dateInput.reportValidity(); dateInput.focus(); }
    return false;
  }
  if (!chosenSlot) {
    if (slotError) {
      slotError.classList.remove('hidden');
      slotError.classList.add('flex');
    }
    return false;
  }
  return true;
}

/* ----- Slot generation (deterministic per date) ----- */
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function generateSlots(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  const day = date.getDay(); // 0 = Sunday
  if (day === 0) return { closed: true, slots: [] };

  const startHour = day === 6 ? 9 : 8;
  const endHour = day === 6 ? 16 : 19;
  let seed = hashString(dateStr) || 1;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const slots = [];

  for (let mins = startHour * 60; mins < endHour * 60; mins += 45) {
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    const time = `${hh}:${mm}`;
    let taken = rand() < 0.32;
    if (dateStr === todayStr) {
      const slotDate = new Date(`${dateStr}T${time}:00`);
      if (slotDate.getTime() < now.getTime() + 30 * 60 * 1000) taken = true;
    }
    slots.push({ time, taken });
  }
  return { closed: false, startHour, endHour, slots };
}

function formatDateFr(dateStr) {
  // locale-aware (fr-FR / en-GB / ar-DZ) — see i18n/i18n.js
  return I18n.date(dateStr, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function renderSlots() {
  if (!slotGrid) return;
  chosenSlot = null;
  slotGrid.innerHTML = '';
  if (slotError) { slotError.classList.add('hidden'); slotError.classList.remove('flex'); }

  const dateStr = dateInput ? dateInput.value : '';
  if (!dateStr) {
    if (slotHint) { slotHint.textContent = SLOT_HINT_DEFAULT(); slotHint.className = 'text-xs text-mist mb-3'; }
    return;
  }

  const result = generateSlots(dateStr);
  if (result.closed) {
    if (slotHint) {
      slotHint.textContent = t('js.slot.closedSunday');
      slotHint.className = 'text-xs text-red-300 mb-3';
    }
    return;
  }

  if (slotHint) {
    slotHint.textContent = t('js.slot.range', {
      date: formatDateFr(dateStr), start: result.startHour, end: result.endHour
    });
    slotHint.className = 'text-xs text-mist mb-3';
  }

  result.slots.forEach(slot => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.textContent = slot.time;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('aria-label', slot.taken
      ? t('js.slot.unavailable', { time: slot.time })
      : t('js.slot.choose', { time: slot.time }));
    if (slot.taken) {
      btn.disabled = true;
    } else {
      btn.addEventListener('click', () => {
        slotGrid.querySelectorAll('.slot-btn.selected').forEach(b => {
          b.classList.remove('selected');
          b.setAttribute('aria-checked', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-checked', 'true');
        chosenSlot = { dateStr, time: slot.time };
        if (slotError) { slotError.classList.add('hidden'); slotError.classList.remove('flex'); }
      });
    }
    slotGrid.appendChild(btn);
  });
}

if (dateInput) {
  dateInput.min = new Date().toISOString().split('T')[0];
  dateInput.addEventListener('change', () => {
    dateInput.classList.toggle('has-value', dateInput.value !== '');
    renderSlots();
  });
}

selectElements.forEach(select => {
  select.addEventListener('change', () => {
    select.classList.toggle('has-value', select.value !== '');
  });
});

/* ----- Recap ----- */
function buildRecap() {
  if (!recapEl) return;
  recapEl.innerHTML = '';

  const name = document.getElementById('nom-complet');
  const phone = document.getElementById('tel-phone');
  const email = document.getElementById('email-address');
  const message = document.getElementById('message-rdv');
  const serviceLabel = serviceSelect && serviceSelect.selectedIndex >= 0
    ? serviceSelect.options[serviceSelect.selectedIndex].text
    : '—';

  const rows = [
    { label: t('js.recap.name'), value: name ? name.value.trim() : '' },
    { label: t('js.recap.phone'), value: phone ? phone.value.trim() : '' },
    { label: t('js.recap.email'), value: email ? email.value.trim() : '' },
    { label: t('js.recap.service'), value: serviceLabel },
    { label: t('js.recap.date'), value: dateInput && dateInput.value ? formatDateFr(dateInput.value) : '—' },
    { label: t('js.recap.time'), value: chosenSlot ? chosenSlot.time : '—' },
    { label: t('js.recap.message'), value: message ? message.value.trim() : '', wide: true }
  ];

  rows.forEach(row => {
    const wrapper = document.createElement('div');
    if (row.wide) wrapper.className = 'sm:col-span-2';
    const dt = document.createElement('dt');
    dt.className = 'text-[10px] tracking-[0.22em] uppercase text-mist mb-1';
    dt.textContent = row.label;
    const dd = document.createElement('dd');
    dd.className = 'text-pearl font-medium leading-relaxed';
    dd.textContent = row.value || '—';
    wrapper.appendChild(dt);
    wrapper.appendChild(dd);
    recapEl.appendChild(wrapper);
  });
}

/* ----- Step navigation ----- */
const toStep2Btn = document.getElementById('to-step-2');
const toStep3Btn = document.getElementById('to-step-3');
if (toStep2Btn) toStep2Btn.addEventListener('click', () => {
  if (validateStep1(true)) goToFormStep(2);
});
if (toStep3Btn) toStep3Btn.addEventListener('click', () => {
  if (!validateStep1(false)) { goToFormStep(1); validateStep1(true); return; }
  if (validateStep2(true)) goToFormStep(3);
});
['back-step-1', 'back-step-2'].forEach((id, i) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => goToFormStep(i + 1));
});

// Enter key advances instead of submitting prematurely
if (form) {
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (currentFormStep === 1 && validateStep1(true)) goToFormStep(2);
      else if (currentFormStep === 2 && validateStep2(true)) goToFormStep(3);
    }
  });
}

/* ----- Pre-fill booking from quiz / doctors / modal ----- */
function bookService(key) {
  if (serviceSelect) {
    serviceSelect.value = key;
    serviceSelect.classList.toggle('has-value', !!key);
    serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }
  goToFormStep(2);
  const section = document.getElementById('reservation');
  if (section) {
    setTimeout(() => section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }), 60);
  }
}
window.bookService = bookService;

/* ----- Submit & success ----- */
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (currentFormStep < 3) return;
    if (!validateStep1(false)) { goToFormStep(1); validateStep1(true); return; }
    if (!validateStep2(false)) { goToFormStep(2); validateStep2(true); return; }

    const nameInput = document.getElementById('nom-complet');
    const firstName = nameInput && nameInput.value.trim()
      ? nameInput.value.trim().split(/\s+/)[0]
      : '';
    const successTitle = document.getElementById('booking-success-title');
    lastBookingFirstName = firstName;
    renderSuccessTitle();

    lastBookingRef = `PS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    renderBookingRef();

    bookingCard.style.opacity = '0';
    bookingCard.style.transform = 'translateY(15px)';

    setTimeout(() => {
      form.classList.add('hidden');
      bookingSuccess.classList.remove('hidden');
      bookingSuccess.classList.add('flex');
      bookingCard.style.opacity = '1';
      bookingCard.style.transform = 'translateY(0)';
      bookingCard.scrollIntoView({ block: 'center', behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }, 400);
  });
}

if (resetBookingBtn) {
  resetBookingBtn.addEventListener('click', () => {
    bookingCard.style.opacity = '0';
    bookingCard.style.transform = 'translateY(15px)';
    setTimeout(() => {
      form.reset();
      selectElements.forEach(select => select.classList.remove('has-value'));
      if (dateInput) dateInput.classList.remove('has-value');
      chosenSlot = null;
      lastBookingFirstName = '';
      lastBookingRef = '';
      if (slotGrid) slotGrid.innerHTML = '';
      if (slotHint) { slotHint.textContent = SLOT_HINT_DEFAULT(); slotHint.className = 'text-xs text-mist mb-3'; }
      bookingSuccess.classList.add('hidden');
      bookingSuccess.classList.remove('flex');
      form.classList.remove('hidden');
      goToFormStep(1);
      bookingCard.style.opacity = '1';
      bookingCard.style.transform = 'translateY(0)';
    }, 400);
  });
}

/* ---------- Quiz : trouver mon traitement ---------- */
const quizSteps = [
  {
    key: 'goal',
    question: "quiz.goal.question",
    options: [
      { icon: 'fa-solid fa-sparkles', label: "quiz.goal.opt1.label", sub: "quiz.goal.opt1.sub", service: 'blanchiment' },
      { icon: 'fa-solid fa-teeth', label: "quiz.goal.opt2.label", sub: "quiz.goal.opt2.sub", service: 'orthodontie' },
      { icon: 'fa-solid fa-tooth', label: "quiz.goal.opt3.label", sub: "quiz.goal.opt3.sub", service: 'implants' },
      { icon: 'fa-solid fa-face-smile', label: "quiz.goal.opt4.label", sub: "quiz.goal.opt4.sub", service: 'facettes' },
      { icon: 'fa-solid fa-hand-holding-medical', label: "quiz.goal.opt5.label", sub: "quiz.goal.opt5.sub", service: 'gencives' },
      { icon: 'fa-solid fa-child', label: "quiz.goal.opt6.label", sub: "quiz.goal.opt6.sub", service: 'pediatrique' }
    ]
  },
  {
    key: 'priority',
    question: "quiz.priority.question",
    options: [
      { icon: 'fa-solid fa-bolt', label: "quiz.priority.opt1.label", sub: "quiz.priority.opt1.sub", note: "quiz.priority.opt1.note" },
      { icon: 'fa-solid fa-eye-slash', label: "quiz.priority.opt2.label", sub: "quiz.priority.opt2.sub", note: "quiz.priority.opt2.note" },
      { icon: 'fa-solid fa-shield-heart', label: "quiz.priority.opt3.label", sub: "quiz.priority.opt3.sub", note: "quiz.priority.opt3.note" },
      { icon: 'fa-solid fa-wallet', label: "quiz.priority.opt4.label", sub: "quiz.priority.opt4.sub", note: "quiz.priority.opt4.note" }
    ]
  },
  {
    key: 'when',
    question: "quiz.when.question",
    options: [
      { icon: 'fa-solid fa-calendar-check', label: "quiz.when.opt1.label", sub: "quiz.when.opt1.sub", note: "quiz.when.opt1.note" },
      { icon: 'fa-regular fa-calendar', label: "quiz.when.opt2.label", sub: "quiz.when.opt2.sub", note: "quiz.when.opt2.note" },
      { icon: 'fa-solid fa-compass', label: "quiz.when.opt3.label", sub: "quiz.when.opt3.sub", note: "quiz.when.opt3.note" }
    ]
  }
];

const quizResultCopy = {
  blanchiment: "quiz.result.blanchiment",
  orthodontie: "quiz.result.orthodontie",
  implants: "quiz.result.implants",
  facettes: "quiz.result.facettes",
  gencives: "quiz.result.gencives",
  pediatrique: "quiz.result.pediatrique"
};

(function initQuiz() {
  const bodyEl = document.getElementById('quiz-body');
  const resultEl = document.getElementById('quiz-result');
  const questionEl = document.getElementById('quiz-question');
  const optionsEl = document.getElementById('quiz-options');
  const labelEl = document.getElementById('quiz-step-label');
  const progressEl = document.getElementById('quiz-progress');
  const progressbarEl = document.getElementById('quiz-progressbar');
  const backBtn = document.getElementById('quiz-back');
  if (!bodyEl || !optionsEl) return;

  let stepIndex = 0;
  const answers = {};

  function renderStep() {
    const step = quizSteps[stepIndex];
    labelEl.textContent = t('js.quiz.step', { current: stepIndex + 1, total: quizSteps.length });
    progressEl.style.width = `${((stepIndex + 1) / quizSteps.length) * 100}%`;
    if (progressbarEl) progressbarEl.setAttribute('aria-valuenow', String(stepIndex + 1));
    questionEl.textContent = t(step.question);
    backBtn.classList.toggle('hidden', stepIndex === 0);

    optionsEl.innerHTML = '';
    step.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.setAttribute('aria-label', t(opt.label));
      btn.innerHTML = `<span class="quiz-icon" aria-hidden="true"><i class="${opt.icon}"></i></span>
        <span>
          <span class="block font-semibold text-pearl text-[15px]">${t(opt.label)}</span>
          <span class="block text-sm text-mist font-light mt-0.5">${opt.sub ? t(opt.sub) : ''}</span>
        </span>`;
      btn.addEventListener('click', () => {
        optionsEl.querySelectorAll('.quiz-option.selected').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        answers[step.key] = opt;
        setTimeout(() => {
          if (stepIndex < quizSteps.length - 1) {
            stepIndex++;
            renderStep();
          } else {
            showResult();
          }
        }, prefersReducedMotion ? 60 : 320);
      });
      optionsEl.appendChild(btn);
    });
  }

  function showResult() {
    const serviceKey = answers.goal && answers.goal.service ? answers.goal.service : 'blanchiment';
    const data = servicesData[serviceKey];
    if (!data) return;

    bodyEl.classList.add('hidden');
    resultEl.classList.remove('hidden');

    document.getElementById('quiz-result-title').textContent = t(data.title);
    document.getElementById('quiz-result-desc').textContent = t(quizResultCopy[serviceKey] || data.description);
    document.getElementById('quiz-result-price').textContent = t(data.price);
    document.getElementById('quiz-result-duration').textContent = t(data.duration);

    const notes = [];
    if (answers.priority && answers.priority.note) notes.push(t(answers.priority.note));
    if (answers.when && answers.when.note) notes.push(t(answers.when.note));
    document.getElementById('quiz-result-note').textContent = notes.join(' ');

    document.getElementById('quiz-book').onclick = () => bookService(serviceKey);
    document.getElementById('quiz-details').onclick = () => openServiceModal(serviceKey);

    const iconEl = resultEl.querySelector('.success-check');
    if (iconEl) { iconEl.classList.remove('success-check'); void iconEl.offsetWidth; iconEl.classList.add('success-check'); }
  }

  backBtn.addEventListener('click', () => {
    if (stepIndex > 0) { stepIndex--; renderStep(); }
  });

  // let the i18n layer re-render the result card in the new language
  window.refreshQuizResult = showResult;

  document.getElementById('quiz-restart').addEventListener('click', () => {
    stepIndex = 0;
    Object.keys(answers).forEach(k => delete answers[k]);
    resultEl.classList.add('hidden');
    bodyEl.classList.remove('hidden');
    renderStep();
    document.getElementById('quiz-card').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
  });

  renderStep();
})();

/* ---------- FAQ accordion ---------- */
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach(item => {
    const btn = item.querySelector('.faq-btn');
    const panel = item.querySelector('.faq-panel');
    if (!btn || !panel) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(other => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-btn');
        const otherPanel = other.querySelector('.faq-panel');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.style.height = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        panel.style.height = panel.scrollHeight + 'px';
      }
    });
  });
})();

/* ---------- Doctor profiles modal ---------- */
const doctorsData = {
  leila: {
    name: "doc.leila.name",
    role: "doc.leila.role",
    img: 'assets/doctor-leila.jpg',
    alt: "doc.leila.alt",
    bio: "doc.leila.bio",
    chips: ["doc.leila.chip.1", "doc.leila.chip.2", "doc.leila.chip.3"],
    creds: "doc.leila.creds",
    langs: "doc.leila.langs",
    exp: "doc.leila.exp",
    quote: "doc.leila.quote",
    serviceKey: 'facettes'
  },
  karim: {
    name: "doc.karim.name",
    role: "doc.karim.role",
    img: 'assets/doctor-karim.jpg',
    alt: "doc.karim.alt",
    bio: "doc.karim.bio",
    chips: ["doc.karim.chip.1", "doc.karim.chip.2", "doc.karim.chip.3"],
    creds: "doc.karim.creds",
    langs: "doc.karim.langs",
    exp: "doc.karim.exp",
    quote: "doc.karim.quote",
    serviceKey: 'orthodontie'
  },
  sara: {
    name: "doc.sara.name",
    role: "doc.sara.role",
    img: 'assets/doctor-sara.jpg',
    alt: "doc.sara.alt",
    bio: "doc.sara.bio",
    chips: ["doc.sara.chip.1", "doc.sara.chip.2", "doc.sara.chip.3"],
    creds: "doc.sara.creds",
    langs: "doc.sara.langs",
    exp: "doc.sara.exp",
    quote: "doc.sara.quote",
    serviceKey: 'implants'
  }
};

const doctorModal = document.getElementById('doctor-modal');
const doctorModalContent = document.getElementById('doctor-modal-content');
let currentDoctor = null;
let doctorLastFocused = null;

function openDoctorModal(key) {
  const doc = doctorsData[key];
  if (!doc || !doctorModal) return;
  currentDoctor = doc;
  doctorLastFocused = document.activeElement;

  const img = document.getElementById('doctor-img');
  img.src = doc.img;
  img.alt = t(doc.alt);

  const roleEl = document.querySelector('#doctor-role span:last-child');
  if (roleEl) roleEl.textContent = t(doc.role);
  document.getElementById('doctor-name').textContent = t(doc.name);
  document.getElementById('doctor-bio').textContent = t(doc.bio);
  document.getElementById('doctor-creds').textContent = t(doc.creds);
  document.getElementById('doctor-langs').textContent = t(doc.langs);
  document.getElementById('doctor-exp').textContent = t(doc.exp);
  document.getElementById('doctor-quote').textContent = t(doc.quote);

  const chipsEl = document.getElementById('doctor-chips');
  chipsEl.innerHTML = '';
  doc.chips.forEach(chip => {
    const span = document.createElement('span');
    span.className = 'text-[11px] font-semibold tracking-wide px-3 py-1.5 rounded-full bg-gold/10 border border-gold/25 text-gold-light';
    span.textContent = t(chip);
    chipsEl.appendChild(span);
  });

  doctorModal.classList.remove('hidden');
  doctorModal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    doctorModalContent.classList.remove('scale-95');
    doctorModalContent.classList.add('scale-100');
  });
  const closeBtn = document.getElementById('doctor-close');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}
window.openDoctorModal = openDoctorModal;

function closeDoctorModal() {
  if (!doctorModal || doctorModal.classList.contains('hidden')) return;
  doctorModalContent.classList.remove('scale-100');
  doctorModalContent.classList.add('scale-95');
  setTimeout(() => {
    doctorModal.classList.add('hidden');
    doctorModal.classList.remove('flex');
    document.body.style.overflow = '';
    if (doctorLastFocused && typeof doctorLastFocused.focus === 'function') {
      doctorLastFocused.focus({ preventScroll: true });
    }
  }, 200);
}

if (doctorModal) {
  document.getElementById('doctor-close').addEventListener('click', closeDoctorModal);
  document.getElementById('doctor-close-btn').addEventListener('click', closeDoctorModal);
  doctorModal.addEventListener('click', (e) => {
    if (e.target === doctorModal) closeDoctorModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !doctorModal.classList.contains('hidden')) closeDoctorModal();
  });
  document.getElementById('doctor-book').addEventListener('click', () => {
    const key = currentDoctor ? currentDoctor.serviceKey : '';
    closeDoctorModal();
    if (key) setTimeout(() => bookService(key), 220);
  });
}

/* ---------- i18n : keep dynamic UI in sync with the active language ---------- */
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function renderSuccessTitle() {
  const successTitle = document.getElementById('booking-success-title');
  if (!successTitle || !lastBookingFirstName) return;
  // The first name is data, never translated: it is wrapped in a skip node.
  successTitle.innerHTML = t('js.success.title', {
    name: `<span data-i18n-skip="booking-first-name">${escapeHtml(lastBookingFirstName)}</span>`
  });
}

function renderBookingRef() {
  const refEl = document.getElementById('booking-ref');
  if (refEl && lastBookingRef) refEl.textContent = lastBookingRef;
}

I18n.onChange(() => {
  setMobileMenuOpen(false);   // the mobile switcher closes the menu
  renderSuccessTitle();
  renderBookingRef();
  // Re-render whatever is currently on screen so no stale copy is left.
  if (modal && !modal.classList.contains('hidden') && selectedServiceKey) {
    openServiceModal(selectedServiceKey);
  }
  if (doctorModal && !doctorModal.classList.contains('hidden') && currentDoctor) {
    const key = Object.keys(doctorsData).find(k => doctorsData[k] === currentDoctor);
    if (key) openDoctorModal(key);
  }
  const quizResult = document.getElementById('quiz-result');
  if (quizResult && !quizResult.classList.contains('hidden')
      && typeof window.refreshQuizResult === 'function') {
    window.refreshQuizResult();
  }
  if (dateInput && dateInput.value) renderSlots();
  if (currentFormStep === 3) buildRecap();
  // Slot hint when no date is chosen yet
  if (slotHint && dateInput && !dateInput.value) {
    slotHint.textContent = SLOT_HINT_DEFAULT();
  }
});

/* ---------- Dynamic footer year ---------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
