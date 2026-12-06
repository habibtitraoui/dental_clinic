// ============================================================
// PureSmile — Interactions (premium edition)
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
  menuBtn.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Menu principal');
}

menuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setMobileMenuOpen(mobileMenu.classList.contains('hidden'));
});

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
    title: "Blanchiment Dentaire Signature",
    subtitle: "Un éclat irrésistible en toute sécurité",
    price: "dès 30 000 DA",
    duration: "1 séance · 60 minutes",
    description: "Notre clinique utilise les technologies d'éclaircissement dentaire les plus avancées du marché, combinant l'application d'un gel d'éclaircissement breveté et une activation douce par lumière LED de haute intensité. Ce procédé permet de gagner plusieurs teintes de blanc en une seule séance de 60 minutes.",
    features: [
      "Traitement rapide en 1 heure au fauteuil",
      "Résultats visibles immédiatement",
      "Gel protecteur appliqué sur la gencive (sans sensibilité)",
      "Teinte finale ultra-naturelle harmonisée",
      "Kit de maintenance personnalisé offert pour la maison"
    ]
  },
  orthodontie: {
    title: "Orthodontie Moderne & Invisible",
    subtitle: "Alignez votre sourire en toute discrétion",
    price: "dès 180 000 DA",
    duration: "Suivi toutes les 6 à 8 semaines",
    description: "Dites adieu aux bagues métalliques traditionnelles. Grâce aux aligneurs transparents amovibles thermoformés sur mesure, nous corrigeons l'alignement de vos dents de manière quasiment invisible. Idéal pour les adultes et adolescents en quête de confort et de discrétion absolue.",
    features: [
      "Gouttières translucides amovibles pour manger librement",
      "Planification 3D complète visualisable avant le début",
      "Rendez-vous de suivi espacés toutes les 6 à 8 semaines",
      "Hygiène dentaire préservée au quotidien",
      "Résultats stables garantis avec fils de contention discrets"
    ]
  },
  implants: {
    title: "Implants Dentaires Premium",
    subtitle: "La solution définitive de restauration",
    price: "dès 120 000 DA / implant",
    duration: "Chirurgie guidée · Garantie 5 ans",
    description: "Remplacez une ou plusieurs dents manquantes avec des implants en titane biocompatible haut de gamme. Intégrés parfaitement à votre mâchoire, ils servent de racines artificielles robustes pour des couronnes en céramique de haute facture, recréant l'aspect et la force de vos dents naturelles.",
    features: [
      "Matériaux biocompatibles d'origine suisse",
      "Chirurgie assistée par ordinateur de haute précision",
      "Taux de réussite clinique supérieur à 98%",
      "Mastication confortable et élocution parfaitement naturelle",
      "Prévention de la perte osseuse de la mâchoire"
    ]
  },
  facettes: {
    title: "Facettes Dentaires en Céramique",
    subtitle: "Le secret des sourires parfaits",
    price: "dès 45 000 DA / dent",
    duration: "2 séances · Empreinte 3D",
    description: "Les facettes sont de fines pellicules de céramique pure collées sur la face externe de vos dents. Elles corrigent instantanément les défauts de structure, d'alignement léger, de coloration résistante, de forme ou les espaces entre les dents (diastèmes), pour un rendu spectaculaire.",
    features: [
      "Céramiques IPS e.max® hautement esthétiques",
      "Prise d'empreinte numérique 3D ultra-précise (sans pâte)",
      "Résistance exceptionnelle aux taches de café et thé",
      "Préservation maximale de la structure dentaire saine",
      "Sourire sur mesure adapté à la morphologie de votre visage"
    ]
  },
  gencives: {
    title: "Parodontologie & Soins des Gencives",
    subtitle: "Protégez les fondations de votre sourire",
    price: "dès 15 000 DA",
    duration: "Laser médical indolore",
    description: "Des gencives saines sont essentielles pour la pérennité de vos dents. Nous diagnostiquons et traitons les affections gingivales (gingivites, parodontites) grâce à des techniques modernes de surfaçage radiculaire aux ultra-sons et protocoles de désinfection laser indolores.",
    features: [
      "Bilan parodontal complet avec radiographie numérique",
      "Nettoyage en profondeur sous-gingival indolore",
      "Utilisation du laser médical pour éliminer les bactéries",
      "Stabilisation efficace du déchaussement des dents",
      "Protocole de maintenance personnalisé pour prévenir les récidives"
    ]
  },
  pediatrique: {
    title: "Soins Dentaires Pédiatriques",
    subtitle: "Accompagner les enfants avec douceur",
    price: "dès 8 000 DA",
    duration: "Dès 3 ans · Sans douleur",
    description: "Nous croyons que les premières visites chez le dentiste déterminent la relation future avec la santé bucco-dentaire. Notre espace est chaleureusement pensé pour apaiser les enfants. Notre équipe emploie une approche pédagogique, rassurante et ludique pour chaque soin.",
    features: [
      "Approche psychologique douce sans douleur",
      "Sensibilisation ludique au brossage des dents",
      "Scellement des sillons protecteurs contre les caries",
      "Suivi précoce de la croissance des mâchoires (orthodontie préventive)",
      "Certificat de courage et cadeau offerts en fin de séance"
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

  modalSubtitle.innerText = data.subtitle;
  modalTitle.innerText = data.title;
  modalDescription.innerText = data.description;
  if (modalPrice) modalPrice.innerText = data.price;
  if (modalDuration) modalDuration.innerText = data.duration;

  modalFeatures.innerHTML = '';
  data.features.forEach(feat => {
    const li = document.createElement('li');
    li.className = 'flex items-start gap-3';
    li.innerHTML = `<span class="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-gold/12 border border-gold/35 flex items-center justify-center"><i class="fa-solid fa-check text-gold text-[10px]" aria-hidden="true"></i></span><span>${feat}</span>`;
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
const selectElements = document.querySelectorAll('.floating-select');

const SLOT_HINT_DEFAULT = "Sélectionnez d'abord une date pour voir les créneaux disponibles.";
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
  const d = new Date(dateStr + 'T12:00:00');
  const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function renderSlots() {
  if (!slotGrid) return;
  chosenSlot = null;
  slotGrid.innerHTML = '';
  if (slotError) { slotError.classList.add('hidden'); slotError.classList.remove('flex'); }

  const dateStr = dateInput ? dateInput.value : '';
  if (!dateStr) {
    if (slotHint) { slotHint.textContent = SLOT_HINT_DEFAULT; slotHint.className = 'text-xs text-mist mb-3'; }
    return;
  }

  const result = generateSlots(dateStr);
  if (result.closed) {
    if (slotHint) {
      slotHint.textContent = 'Le cabinet est fermé le dimanche — merci de choisir un autre jour.';
      slotHint.className = 'text-xs text-red-300 mb-3';
    }
    return;
  }

  if (slotHint) {
    slotHint.textContent = `Créneaux du ${formatDateFr(dateStr)} · ${result.startHour}h – ${result.endHour}h`;
    slotHint.className = 'text-xs text-mist mb-3';
  }

  result.slots.forEach(slot => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.textContent = slot.time;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('aria-label', slot.taken ? `${slot.time}, indisponible` : `Choisir ${slot.time}`);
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
    { label: 'Nom complet', value: name ? name.value.trim() : '' },
    { label: 'Téléphone', value: phone ? phone.value.trim() : '' },
    { label: 'E-mail', value: email ? email.value.trim() : '' },
    { label: 'Service', value: serviceLabel },
    { label: 'Date', value: dateInput && dateInput.value ? formatDateFr(dateInput.value) : '—' },
    { label: 'Horaire', value: chosenSlot ? chosenSlot.time : '—' },
    { label: 'Message', value: message ? message.value.trim() : '', wide: true }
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
    if (successTitle && firstName) successTitle.innerText = `Merci, ${firstName} !`;

    const refEl = document.getElementById('booking-ref');
    if (refEl) {
      refEl.innerText = `PS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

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
      if (slotGrid) slotGrid.innerHTML = '';
      if (slotHint) { slotHint.textContent = SLOT_HINT_DEFAULT; slotHint.className = 'text-xs text-mist mb-3'; }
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
    question: 'Quel est votre objectif principal ?',
    options: [
      { icon: 'fa-solid fa-sparkles', label: 'Des dents plus blanches', sub: 'Un éclat immédiat, zéro douleur', service: 'blanchiment' },
      { icon: 'fa-solid fa-teeth', label: 'Aligner mon sourire', sub: 'En toute discrétion', service: 'orthodontie' },
      { icon: 'fa-solid fa-tooth', label: 'Remplacer une dent manquante', sub: 'Une solution durable premium', service: 'implants' },
      { icon: 'fa-solid fa-face-smile', label: 'Corriger forme & teinte', sub: "L'harmonie parfaite du sourire", service: 'facettes' },
      { icon: 'fa-solid fa-hand-holding-medical', label: 'Soigner mes gencives', sub: 'La santé avant tout', service: 'gencives' },
      { icon: 'fa-solid fa-child', label: 'Pour mon enfant', sub: 'Une approche douce et ludique', service: 'pediatrique' }
    ]
  },
  {
    key: 'priority',
    question: 'Quelle est votre priorité ?',
    options: [
      { icon: 'fa-solid fa-bolt', label: 'Un résultat rapide', sub: 'Un protocole en une ou deux séances', note: 'Nous privilégierons un protocole rapide, en une ou deux séances.' },
      { icon: 'fa-solid fa-eye-slash', label: 'La discrétion totale', sub: 'Invisible au quotidien', note: 'Votre traitement restera totalement invisible au quotidien.' },
      { icon: 'fa-solid fa-shield-heart', label: 'La durabilité maximale', sub: 'Des matériaux garantis 5 ans', note: 'Nous vous proposerons les matériaux les plus durables, garantis 5 ans.' },
      { icon: 'fa-solid fa-wallet', label: 'Un budget maîtrisé', sub: 'Devis transparent, 3x sans frais', note: 'Devis écrit transparent et paiement fractionné en 3 fois sans frais.' }
    ]
  },
  {
    key: 'when',
    question: 'Quand souhaitez-vous commencer ?',
    options: [
      { icon: 'fa-solid fa-calendar-check', label: 'Dès que possible', sub: 'Créneaux prioritaires sous 48h', note: 'Créneaux prioritaires sous 48h selon les disponibilités.' },
      { icon: 'fa-regular fa-calendar', label: 'Ce mois-ci', sub: 'À votre rythme', note: 'Nous calerons votre première visite à votre rythme.' },
      { icon: 'fa-solid fa-compass', label: 'Je me renseigne', sub: 'Sans aucun engagement', note: 'Commencez par une consultation offerte, sans aucun engagement.' }
    ]
  }
];

const quizResultCopy = {
  blanchiment: "Notre Blanchiment Signature LED illumine votre sourire de plusieurs teintes en une seule séance de 60 minutes — sans sensibilité, avec un gel protecteur breveté.",
  orthodontie: "Nos gouttières invisibles amovibles, thermoformées sur mesure après un scan 3D, alignent vos dents en toute discrétion — avec une simulation du résultat avant de commencer.",
  implants: "Nos implants en titane suisse biocompatible, posés en chirurgie guidée par ordinateur, restaurent fonction et esthétique pour une solution définitive, garantie 5 ans.",
  facettes: "Nos facettes en céramique pure E.max®, réalisées à partir d'une empreinte 3D numérique, corrigent forme et teinte pour un sourire d'une harmonie parfaite.",
  gencives: "Notre parodontologie au laser médical traite et prévient les maladies gingivales en douceur, pour des fondations saines et durables.",
  pediatrique: "Notre approche pédiatrique douce et ludique initie les plus jeunes à la santé bucco-dentaire — sans peur, sans douleur, avec le sourire."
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
    labelEl.textContent = `Étape ${stepIndex + 1} sur ${quizSteps.length}`;
    progressEl.style.width = `${((stepIndex + 1) / quizSteps.length) * 100}%`;
    if (progressbarEl) progressbarEl.setAttribute('aria-valuenow', String(stepIndex + 1));
    questionEl.textContent = step.question;
    backBtn.classList.toggle('hidden', stepIndex === 0);

    optionsEl.innerHTML = '';
    step.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.setAttribute('aria-label', opt.label);
      btn.innerHTML = `<span class="quiz-icon" aria-hidden="true"><i class="${opt.icon}"></i></span>
        <span>
          <span class="block font-semibold text-pearl text-[15px]">${opt.label}</span>
          <span class="block text-sm text-mist font-light mt-0.5">${opt.sub || ''}</span>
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

    document.getElementById('quiz-result-title').textContent = data.title;
    document.getElementById('quiz-result-desc').textContent = quizResultCopy[serviceKey] || data.description;
    document.getElementById('quiz-result-price').textContent = data.price;
    document.getElementById('quiz-result-duration').textContent = data.duration;

    const notes = [];
    if (answers.priority && answers.priority.note) notes.push(answers.priority.note);
    if (answers.when && answers.when.note) notes.push(answers.when.note);
    document.getElementById('quiz-result-note').textContent = notes.join(' ');

    document.getElementById('quiz-book').onclick = () => bookService(serviceKey);
    document.getElementById('quiz-details').onclick = () => openServiceModal(serviceKey);

    const iconEl = resultEl.querySelector('.success-check');
    if (iconEl) { iconEl.classList.remove('success-check'); void iconEl.offsetWidth; iconEl.classList.add('success-check'); }
  }

  backBtn.addEventListener('click', () => {
    if (stepIndex > 0) { stepIndex--; renderStep(); }
  });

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
    name: 'Dr Leila Mansouri',
    role: 'Dentisterie Esthétique & Facettes',
    img: 'assets/doctor-leila.jpg',
    alt: 'Portrait du Dr Leila Mansouri',
    bio: "Fondatrice de PureSmile, le Dr Mansouri est spécialisée en dentisterie esthétique du sourire. Formée à Paris aux techniques de smile design les plus avancées, elle conçoit chaque sourire comme une œuvre sur mesure, en harmonie parfaite avec le visage de ses patients.",
    chips: ['Blanchiment Signature', 'Facettes E.max®', 'Smile Design 3D'],
    creds: 'CES de Dentisterie Esthétique — Paris',
    langs: 'Français · Arabe · Anglais',
    exp: "14 ans d'expérience · 2 000+ sourires sublimés",
    quote: "« Chaque sourire que nous restaurons est une œuvre d'art unique. »",
    serviceKey: 'facettes'
  },
  karim: {
    name: 'Dr Karim Bouras',
    role: 'Orthodontie Invisible',
    img: 'assets/doctor-karim.jpg',
    alt: 'Portrait du Dr Karim Bouras',
    bio: "Orthodontiste passionné, le Dr Bouras est certifié Invisalign® Provider. Il traite adolescents et adultes avec des gouttières invisibles sur mesure, planifiées en 3D pour un alignement parfait — en toute discrétion.",
    chips: ['Orthodontie Invisible', 'Invisalign® Provider', 'Simulation 3D'],
    creds: 'Spécialisation en Orthodontie — Alger & Paris',
    langs: 'Français · Arabe · Anglais',
    exp: "11 ans d'expérience · Adolescents & adultes",
    quote: "« Révéler l'éclat de votre personnalité, en toute confiance. »",
    serviceKey: 'orthodontie'
  },
  sara: {
    name: 'Dr Sara Amrani',
    role: 'Implantologie & Chirurgie',
    img: 'assets/doctor-sara.jpg',
    alt: 'Portrait du Dr Sara Amrani',
    bio: "Implantologue formée à Genève, le Dr Amrani réalise des chirurgies guidées par ordinateur d'une précision millimétrique. Elle restaure les sourires les plus complexes avec des implants suisses premium, garantis 5 ans.",
    chips: ['Implants Premium', 'Chirurgie Guidée 3D', 'Réhabilitation Complète'],
    creds: 'Formation en Implantologie — Genève',
    langs: 'Français · Arabe · Anglais',
    exp: "9 ans d'expérience · 1 500+ implants posés",
    quote: "« Redonner vie à vos expressions et à votre confort. »",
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
  img.alt = doc.alt;

  const roleEl = document.querySelector('#doctor-role span:last-child');
  if (roleEl) roleEl.textContent = doc.role;
  document.getElementById('doctor-name').textContent = doc.name;
  document.getElementById('doctor-bio').textContent = doc.bio;
  document.getElementById('doctor-creds').textContent = doc.creds;
  document.getElementById('doctor-langs').textContent = doc.langs;
  document.getElementById('doctor-exp').textContent = doc.exp;
  document.getElementById('doctor-quote').textContent = doc.quote;

  const chipsEl = document.getElementById('doctor-chips');
  chipsEl.innerHTML = '';
  doc.chips.forEach(chip => {
    const span = document.createElement('span');
    span.className = 'text-[11px] font-semibold tracking-wide px-3 py-1.5 rounded-full bg-gold/10 border border-gold/25 text-gold-light';
    span.textContent = chip;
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

/* ---------- Dynamic footer year ---------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
