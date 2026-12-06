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
    const formSection = document.getElementById('reservation');
    if (formSection) {
      setTimeout(() => formSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }), 120);
    }
  });
}

/* ---------- Booking form ---------- */
const form = document.getElementById('booking-form');
const bookingCard = document.getElementById('booking-card');
const bookingSuccess = document.getElementById('booking-success');
const resetBookingBtn = document.getElementById('reset-booking');
const dateInput = document.getElementById('date-rdv');
const selectElements = document.querySelectorAll('.floating-select');

selectElements.forEach(select => {
  select.addEventListener('change', () => {
    select.classList.toggle('has-value', select.value !== '');
  });
});

if (dateInput) {
  dateInput.min = new Date().toISOString().split('T')[0];
  dateInput.addEventListener('change', () => {
    dateInput.classList.toggle('has-value', dateInput.value !== '');
  });
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Personalised confirmation with a dossier reference
    const nameInput = document.getElementById('nom-complet');
    const firstName = nameInput && nameInput.value.trim()
      ? nameInput.value.trim().split(/\s+/)[0]
      : '';
    const successTitle = document.getElementById('booking-success-title');
    if (successTitle && firstName) {
      successTitle.innerText = `Merci, ${firstName} !`;
    }
    const refEl = document.getElementById('booking-ref');
    if (refEl) {
      const ref = `PS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      refEl.innerText = ref;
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
      bookingSuccess.classList.add('hidden');
      bookingSuccess.classList.remove('flex');
      form.classList.remove('hidden');
      bookingCard.style.opacity = '1';
      bookingCard.style.transform = 'translateY(0)';
    }, 400);
  });
}

/* ---------- Dynamic footer year ---------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
