/* ============================================================
   SHIVBUILDCON – script.js  (v2 – parallax + app-like mobile)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const isMobile = () => window.innerWidth <= 768;
  const isTouch  = () => ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  /* ========================================================
     PRELOADER
  ======================================================== */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hidden'), 900);
  });

  /* ========================================================
     SCROLL PROGRESS BAR
  ======================================================== */
  const progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && total > 0) progressBar.style.width = (window.scrollY / total * 100) + '%';
  }

  /* ========================================================
     NAVBAR  (scroll + hide-on-down mobile)
  ======================================================== */
  const header    = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');
  let lastScroll  = 0;

  function onScroll() {
    const y = window.scrollY;

    if (isMobile()) {
      if (y > lastScroll + 6 && y > 120) header.classList.add('nav-hidden');
      else if (y < lastScroll - 6)        header.classList.remove('nav-hidden');
    } else {
      header.classList.remove('nav-hidden');
    }
    lastScroll = y;

    header.classList.toggle('scrolled', y > 60);
    if (backToTop) backToTop.classList.toggle('visible', y > 400);

    updateProgress();
    highlightNavLink();
    updateMobNav();
    if (!isTouch()) scheduleParallax();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ========================================================
     MOBILE HAMBURGER
  ======================================================== */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      navLinks.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }
  if (navLinks) {
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.classList.remove('nav-open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* ========================================================
     ACTIVE NAV HIGHLIGHT
  ======================================================== */
  function highlightNavLink() {
    const sections  = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 120;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        const a = document.querySelector(`.nav-link[href="#${sec.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }

  /* ========================================================
     MOBILE BOTTOM NAV ACTIVE STATE
  ======================================================== */
  function updateMobNav() {
    const sections  = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + window.innerHeight * 0.4;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        document.querySelectorAll('.mob-nav-item').forEach(i => i.classList.remove('active'));
        const a = document.querySelector(`.mob-nav-item[data-section="${sec.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }

  /* ========================================================
     BACK TO TOP
  ======================================================== */
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ========================================================
     PARALLAX ENGINE  (RAF-throttled, desktop/non-touch only)
  ======================================================== */
  let rafPending = false;

  function scheduleParallax() {
    if (!rafPending) { rafPending = true; requestAnimationFrame(runParallax); }
  }

  function runParallax() {
    rafPending = false;
    const scrollY = window.scrollY;
    const vh      = window.innerHeight;

    /* Floating blobs */
    document.querySelectorAll('[data-parallax]').forEach(el => {
      const speed  = parseFloat(el.getAttribute('data-parallax'));
      const rect   = el.parentElement ? el.parentElement.getBoundingClientRect() : { top: 0, height: vh };
      const offset = (vh / 2 - (rect.top + rect.height / 2)) * speed;
      el.style.transform = `translateY(${offset}px)`;
    });

    /* Hero content float + fade */
    const heroContent = document.querySelector('.hero-content');
    if (heroContent && scrollY < vh) {
      heroContent.style.transform = `translateY(${scrollY * 0.18}px)`;
      heroContent.style.opacity   = String(Math.max(0, 1 - scrollY / (vh * 0.75)));
    }
  }

  /* ========================================================
     HERO PARTICLES
  ======================================================== */
  const particleContainer = document.getElementById('particles');
  if (particleContainer) {
    const count = isMobile() ? 18 : 40;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const sz = Math.random() * 4 + 1;
      p.style.cssText = `
        position:absolute; width:${sz}px; height:${sz}px;
        background:rgba(255,107,53,${(Math.random()*0.5+0.1).toFixed(2)});
        border-radius:50%;
        top:${(Math.random()*100).toFixed(1)}%;
        left:${(Math.random()*100).toFixed(1)}%;
        animation:floatParticle ${(Math.random()*12+8).toFixed(1)}s linear infinite;
        animation-delay:${(Math.random()*-15).toFixed(1)}s;
        pointer-events:none;
      `;
      particleContainer.appendChild(p);
    }
    const s = document.createElement('style');
    s.textContent = `
      @keyframes floatParticle {
        0%   { transform:translateY(0) translateX(0) scale(1); opacity:.6; }
        33%  { transform:translateY(-60px) translateX(30px) scale(1.1); }
        66%  { transform:translateY(-30px) translateX(-20px) scale(.9); }
        100% { transform:translateY(0) translateX(0) scale(1); opacity:.6; }
      }`;
    document.head.appendChild(s);
  }

  /* ========================================================
     COUNTER ANIMATION
  ======================================================== */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const step   = target / (1800 / 16);
    let current  = 0;
    const timer  = setInterval(() => {
      current += step;
      if (current >= target) { el.textContent = target; clearInterval(timer); }
      else el.textContent = Math.floor(current);
    }, 16);
  }

  const counted = new Set();
  const cObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !counted.has(e.target)) {
        counted.add(e.target);
        animateCounter(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-target]').forEach(el => cObs.observe(el));

  /* ========================================================
     SCROLL REVEAL (AOS)
  ======================================================== */
  const aosObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
        setTimeout(() => entry.target.classList.add('aos-animate'), delay);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('[data-aos]').forEach(el => aosObs.observe(el));

  /* ========================================================
     PROJECT FILTER
  ======================================================== */
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hidden', !match);
        if (match) card.style.animation = 'fadeIn 0.4s ease both';
      });
    });
  });

  /* ========================================================
     SERVICE CATEGORY FILTER
  ======================================================== */
  const svcTabs       = document.querySelectorAll('.svc-tab');
  const svcCards      = document.querySelectorAll('.service-card[data-svc-cat]');
  const interiorBanner = document.getElementById('interiorBanner');

  svcTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      svcTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.getAttribute('data-svc');

      // Show/hide interior banner
      if (interiorBanner) interiorBanner.classList.toggle('visible', cat === 'interior');

      svcCards.forEach(card => {
        const cardCat = card.getAttribute('data-svc-cat');
        const show = cat === 'all' || cardCat === cat;
        card.classList.toggle('svc-hidden', !show);
        if (show) { card.style.animation = 'fadeIn 0.4s ease both'; }
      });
    });
  });

  /* ========================================================
     TESTIMONIAL SLIDER  +  TOUCH SWIPE
  ======================================================== */
  const testiCards = document.querySelectorAll('.testimonial-card');
  const dots       = document.querySelectorAll('.dot');
  let current      = 0;
  let autoSlide;
  let swipeStartX  = 0;

  function showSlide(index) {
    const i = ((index % testiCards.length) + testiCards.length) % testiCards.length;
    testiCards.forEach(c => c.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    testiCards[i].classList.add('active');
    if (dots[i]) dots[i].classList.add('active');
    current = i;
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(autoSlide);
      showSlide(parseInt(dot.getAttribute('data-index'), 10));
      startAutoSlide();
    });
  });

  const slider = document.getElementById('testimonialsSlider');
  if (slider) {
    slider.addEventListener('touchstart', e => { swipeStartX = e.changedTouches[0].screenX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const diff = swipeStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        clearInterval(autoSlide);
        showSlide(diff > 0 ? current + 1 : current - 1);
        startAutoSlide();
      }
    }, { passive: true });
  }

  function startAutoSlide() {
    clearInterval(autoSlide);
    autoSlide = setInterval(() => showSlide(current + 1), 4500);
  }
  startAutoSlide();

  /* ========================================================
     CONTACT FORM  – AJAX to send_mail.php
  ======================================================== */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn  = contactForm.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;

      // Loading state
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
      btn.disabled  = true;

      try {
        const res  = await fetch('send_mail.php', {
          method : 'POST',
          body   : new FormData(contactForm)
        });
        const data = await res.json();

        if (data.success) {
          btn.innerHTML    = '<i class="fas fa-check"></i> Sent!';
          btn.style.background = '#22c55e';
          showSuccessModal();
          setTimeout(() => {
            contactForm.reset();
            btn.innerHTML    = orig;
            btn.style.background = '';
            btn.disabled     = false;
          }, 2000);
        } else {
          btn.innerHTML = orig;
          btn.disabled  = false;
          showFormToast(data.message, 'error');
        }
      } catch {
        btn.innerHTML = orig;
        btn.disabled  = false;
        showFormToast('Network error. Please call us directly at +91 95953 28788.', 'error');
      }
    });
  }

  function showFormToast(msg, type) {
    const t = document.createElement('div');
    t.className = 'form-toast form-toast-' + type;
    t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${msg}`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('form-toast-show'));
    setTimeout(() => { t.classList.remove('form-toast-show'); setTimeout(() => t.remove(), 400); }, 5000);
  }

  /* ========================================================
     SMOOTH SCROLL
  ======================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = isMobile() ? 0 : 80;
      window.scrollTo({ top: target.offsetTop - navH, behavior: 'smooth' });
    });
  });

  /* ========================================================
     3D TILT  (desktop only)
  ======================================================== */
  if (!isTouch()) {
    document.querySelectorAll('.service-card, .project-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width  - 0.5;
        const y = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${-y*8}deg) rotateY(${x*8}deg) translateY(-8px) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ========================================================
     RIPPLE EFFECT  (app-like tap feedback)
  ======================================================== */
  const rippleCSS = document.createElement('style');
  rippleCSS.textContent = `@keyframes ripple { to { transform:scale(4);opacity:0; } }`;
  document.head.appendChild(rippleCSS);

  document.querySelectorAll('.btn, .mob-nav-item, .filter-btn, .cq-link').forEach(el => {
    el.addEventListener('click', function(e) {
      const r    = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      r.style.cssText = `
        position:absolute;border-radius:50%;pointer-events:none;
        width:${size}px;height:${size}px;
        top:${e.clientY-rect.top-size/2}px;
        left:${e.clientX-rect.left-size/2}px;
        background:rgba(255,255,255,0.28);
        animation:ripple 0.55s linear;`;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(r);
      setTimeout(() => r.remove(), 560);
    });
  });

  /* ========================================================
     COUNTER-CARD PULSE on entry
  ======================================================== */
  new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('pulse-in'); });
  }, { threshold: 0.3 }).observe
    ? document.querySelectorAll('.counter-card').forEach(c => {
        new IntersectionObserver((entries) => {
          entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('pulse-in'); });
        }, { threshold: 0.3 }).observe(c);
      })
    : null;

  /* ========================================================
     SUCCESS MODAL
  ======================================================== */
  const successModal     = document.getElementById('successModal');
  const successModalClose = document.getElementById('successModalClose');

  function showSuccessModal() {
    if (!successModal) return;
    successModal.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }
  function hideSuccessModal() {
    if (!successModal) return;
    successModal.classList.remove('visible');
    document.body.style.overflow = '';
  }
  if (successModalClose) successModalClose.addEventListener('click', hideSuccessModal);
  if (successModal) {
    successModal.addEventListener('click', e => {
      if (e.target === successModal) hideSuccessModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideSuccessModal();
    });
  }

  /* ========================================================
     LANGUAGE TOGGLE  (English ↔ Marathi)
  ======================================================== */
  const T = {
    en: {
      'logo.sub':       'Construction & Builders',
      'nav.home':       'Home',       'nav.about':    'About',
      'nav.services':   'Services',   'nav.projects': 'Projects',
      'nav.whyus':      'Why Us',     'nav.contact':  'Contact',
      'hero.badge':     'Trusted Since Years',
      'hero.title':     'Building <span class="highlight">Dreams</span><br/>Constructing <span class="highlight">Reality</span>',
      'hero.subtitle':  'Premium construction services in Vaijapur &amp; across Maharashtra.<br/>Quality. Integrity. Excellence.',
      'hero.btn1':      '<i class="fas fa-eye"></i> Our Projects',
      'hero.btn2':      '<i class="fas fa-phone-alt"></i> Get Free Quote',
      'stat.projects':  'Projects Done', 'stat.years':   'Years Experience',
      'stat.clients':   'Happy Clients', 'stat.team':    'Expert Team',
      'hero.scroll':    'Scroll Down',
      'about.badge':    'About Us',
      'about.title':    'We Build More Than Just <span class="highlight">Structures</span>',
      'services.badge': 'Our Services',
      'services.title': 'What We <span class="highlight">Build</span>',
      'services.sub':   'Comprehensive construction solutions tailored to your vision and budget',
      'tab.all':        'All Services',
      'tab.design':     '<i class="fas fa-drafting-compass"></i> Design &amp; Planning',
      'tab.interior':   '<i class="fas fa-couch"></i> Interior Design',
      'tab.construction':'<i class="fas fa-hard-hat"></i> Construction',
      'tab.engineering':'<i class="fas fa-cogs"></i> Engineering',
      'projects.badge': 'Portfolio',
      'projects.title': 'Our <span class="highlight">Projects</span>',
      'projects.sub':   'A glimpse of our completed and ongoing construction milestones',
      'proj.all':       'All',   'proj.residential': 'Residential',
      'proj.commercial':'Commercial', 'proj.civil': 'Civil',
      'whyus.badge':    'Why Choose Us',
      'whyus.title':    'The <span class="highlight">Shivbuildcon</span> Advantage',
      'whyus.desc':     'We combine decades of expertise with modern techniques to deliver construction that stands the test of time.',
      'testi.badge':    'Testimonials',
      'testi.title':    'What Our <span class="highlight">Clients Say</span>',
      'contact.badge':  'Write To Us',
      'contact.title':  'Get In <span class="highlight">Touch</span>',
      'contact.sub':    'Ready to start your project? Reach out for a free consultation and estimate.',
      'form.header':    'Send Us a Message',
      'form.subhdr':    "We'll respond within 24 hours",
      'form.name':      'Your Name',    'form.phone':   'Phone Number',
      'form.email':     'Email Address','form.service': 'Service Required',
      'form.message':   'Your Message',
      'form.submit':    '<i class="fas fa-paper-plane"></i> Send Message',
      'footer.tagline': 'Building dreams into reality with quality, integrity, and passion.',
      'footer.links':   'Quick Links', 'footer.services': 'Our Services',
      'footer.contact': 'Contact Info',
      'mob.home':       'Home',    'mob.about':    'About',
      'mob.services':   'Services','mob.projects': 'Projects', 'mob.contact': 'Contact',
      'modal.title':    'Message Sent!',
      'modal.sub':      'Thank you for reaching out.<br/>We will contact you soon!',
      'modal.contact':  'Our team will respond within 24 hours',
      'modal.call':     'Call Now',
      // Gallery
      'nav.work':        'Our Work',
      'gallery.badge':   'Photo Gallery',
      'gallery.title':   'Our <span class="highlight">Work Gallery</span>',
      'gallery.sub':     'Real photos of our completed projects & construction sites',
      'gal.all':         'All',
      'gal.design':      '3D Design',
      'gal.interior':    'Interior',
      'gal.construction':'Construction',
      'gal.completed':   'Completed',
      'gal.photos':      'Photos',
    },
    mr: {
      'logo.sub':       'बांधकाम व बिल्डर्स',
      'nav.home':       'घर',            'nav.about':    'आमच्याबद्दल',
      'nav.services':   'सेवा',          'nav.projects': 'प्रकल्प',
      'nav.whyus':      'आम्हीच का?',   'nav.contact':  'संपर्क',
      'hero.badge':     'वर्षांपासून विश्वासार्ह',
      'hero.title':     'स्वप्ने <span class="highlight">बांधतो</span><br/>वास्तव <span class="highlight">उभारतो</span>',
      'hero.subtitle':  'वैजापूर व महाराष्ट्रभर उत्कृष्ट बांधकाम सेवा.<br/>गुणवत्ता. प्रामाणिकता. श्रेष्ठता.',
      'hero.btn1':      '<i class="fas fa-eye"></i> आमचे प्रकल्प',
      'hero.btn2':      '<i class="fas fa-phone-alt"></i> मोफत अंदाजपत्रक',
      'stat.projects':  'पूर्ण प्रकल्प', 'stat.years':  'वर्षांचा अनुभव',
      'stat.clients':   'समाधानी ग्राहक','stat.team':   'तज्ञ संघ',
      'hero.scroll':    'खाली स्क्रोल करा',
      'about.badge':    'आमच्याबद्दल',
      'about.title':    'आम्ही फक्त इमारती नव्हे, <span class="highlight">स्वप्ने उभारतो</span>',
      'services.badge': 'आमच्या सेवा',
      'services.title': 'आम्ही काय <span class="highlight">करतो</span>',
      'services.sub':   'तुमच्या दृष्टी व बजेटनुसार सर्वसमावेशक बांधकाम उपाय',
      'tab.all':        'सर्व सेवा',
      'tab.design':     '<i class="fas fa-drafting-compass"></i> डिझाइन व नियोजन',
      'tab.interior':   '<i class="fas fa-couch"></i> इंटेरियर डिझाइन',
      'tab.construction':'<i class="fas fa-hard-hat"></i> बांधकाम',
      'tab.engineering':'<i class="fas fa-cogs"></i> अभियांत्रिकी',
      'projects.badge': 'पोर्टफोलिओ',
      'projects.title': 'आमचे <span class="highlight">प्रकल्प</span>',
      'projects.sub':   'आमच्या पूर्ण व सुरू असलेल्या प्रकल्पांची झलक',
      'proj.all':       'सर्व', 'proj.residential': 'निवासी',
      'proj.commercial':'व्यावसायिक', 'proj.civil': 'नागरी',
      'whyus.badge':    'आम्हालाच का निवडा',
      'whyus.title':    '<span class="highlight">शिवबिल्डकॉन</span>चा फायदा',
      'whyus.desc':     'दशकांचा अनुभव आणि आधुनिक तंत्रज्ञानाचा मेळ घालत आम्ही काळाच्या कसोटीवर टिकणारे बांधकाम देतो.',
      'testi.badge':    'अभिप्राय',
      'testi.title':    'आमचे <span class="highlight">ग्राहक काय म्हणतात</span>',
      'contact.badge':  'आम्हाला लिहा',
      'contact.title':  '<span class="highlight">संपर्क</span> साधा',
      'contact.sub':    'प्रकल्प सुरू करायला तयार? मोफत सल्ला व अंदाजपत्रकासाठी संपर्क करा.',
      'form.header':    'आम्हाला संदेश पाठवा',
      'form.subhdr':    'आम्ही २४ तासांत उत्तर देऊ',
      'form.name':      'तुमचे नाव',  'form.phone':   'फोन नंबर',
      'form.email':     'ईमेल पत्ता', 'form.service': 'आवश्यक सेवा',
      'form.message':   'तुमचा संदेश',
      'form.submit':    '<i class="fas fa-paper-plane"></i> संदेश पाठवा',
      'footer.tagline': 'गुणवत्ता, प्रामाणिकता आणि उत्कटतेने स्वप्ने वास्तवात साकारतो.',
      'footer.links':   'त्वरित दुवे', 'footer.services': 'आमच्या सेवा',
      'footer.contact': 'संपर्क माहिती',
      'mob.home':       'घर',    'mob.about':    'आमच्याबद्दल',
      'mob.services':   'सेवा', 'mob.projects': 'प्रकल्प', 'mob.contact': 'संपर्क',
      'modal.title':    'संदेश पाठवला!',
      'modal.sub':      'संपर्क केल्याबद्दल धन्यवाद.<br/>आम्ही लवकरच तुमच्याशी संपर्क करू!',
      'modal.contact':  'आमचा संघ २४ तासांत उत्तर देईल',
      'modal.call':     'आता फोन करा',
      // Gallery
      'nav.work':        'आमचे काम',
      'gallery.badge':   'फोटो गॅलरी',
      'gallery.title':   'आमची <span class="highlight">काम गॅलरी</span>',
      'gallery.sub':     'आमच्या पूर्ण प्रकल्पांचे व बांधकाम स्थळांचे खरे फोटो',
      'gal.all':         'सर्व',
      'gal.design':      '३D डिझाईन',
      'gal.interior':    'इंटेरिअर',
      'gal.construction':'बांधकाम',
      'gal.completed':   'पूर्ण',
      'gal.photos':      'फोटो',
    }
  };

  let currentLang = localStorage.getItem('sbcLang') || 'en';

  function applyLang(lang) {
    currentLang = lang;
    localStorage.setItem('sbcLang', lang);
    const t = T[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t[el.getAttribute('data-i18n')];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const v = t[el.getAttribute('data-i18n-html')];
      if (v !== undefined) el.innerHTML = v;
    });
    const elEN = document.getElementById('langEN');
    const elMR = document.getElementById('langMR');
    if (elEN) elEN.classList.toggle('lang-active', lang === 'en');
    if (elMR) elMR.classList.toggle('lang-active', lang === 'mr');
    document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';
  }

  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => applyLang(currentLang === 'en' ? 'mr' : 'en'));
  }

  // Apply saved/default language on load
  applyLang(currentLang);

  // ===== GALLERY FILTER & LIGHTBOX =====
  (function() {
    const grid       = document.getElementById('galleryGrid');
    const filterBtns = document.querySelectorAll('.gal-filter-btn');
    const lightbox   = document.getElementById('galLightbox');
    const lbImg      = document.getElementById('galLbImg');
    const lbClose    = document.getElementById('galLbClose');
    const lbPrev     = document.getElementById('galLbPrev');
    const lbNext     = document.getElementById('galLbNext');
    const lbCounter  = document.getElementById('galLbCounter');
    const lbBackdrop = document.getElementById('galLbBackdrop');
    const lbContent  = document.querySelector('.gal-lb-content');
    const countEl    = document.getElementById('galleryCountNum');

    if (!grid || !lightbox) return;

    let currentFilter = 'all';
    let currentIndex  = 0;
    let visibleItems  = [];

    function getVisible() {
      return [...grid.querySelectorAll('.gal-item:not(.gal-hidden)')];
    }

    function applyGalFilter(cat) {
      currentFilter = cat;
      const items = grid.querySelectorAll('.gal-item');
      let count = 0;
      items.forEach((item, idx) => {
        const show = cat === 'all' || item.dataset.cat === cat;
        if (show) {
          item.classList.remove('gal-hidden');
          item.classList.add('gal-animate-in');
          setTimeout(() => item.classList.remove('gal-animate-in'), 450);
          count++;
        } else {
          item.classList.add('gal-hidden');
        }
      });
      if (countEl) countEl.textContent = count;
      visibleItems = getVisible();
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyGalFilter(btn.dataset.filter);
      });
    });

    // Init
    applyGalFilter('all');

    // Open lightbox on click
    grid.addEventListener('click', e => {
      const item = e.target.closest('.gal-item');
      if (!item) return;
      visibleItems = getVisible();
      currentIndex = visibleItems.indexOf(item);
      if (currentIndex < 0) return;
      openLightbox();
    });

    function openLightbox() {
      const item = visibleItems[currentIndex];
      if (!item) return;
      const img  = item.querySelector('img');
      loadLbImage(img.dataset.full || img.src);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      updateCounter();
    }

    function loadLbImage(src) {
      lbContent.classList.add('gal-lb-loading');
      lbImg.src = '';
      const tmp = new Image();
      tmp.onload = () => {
        lbImg.src = src;
        lbContent.classList.remove('gal-lb-loading');
      };
      tmp.onerror = () => {
        const fallback = src.replace('-720.jpg', '-250.jpg');
        lbImg.src = fallback;
        lbContent.classList.remove('gal-lb-loading');
      };
      tmp.src = src;
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => { lbImg.src = ''; }, 300);
    }

    function navigate(dir) {
      visibleItems = getVisible();
      currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
      openLightbox();
    }

    function updateCounter() {
      visibleItems = getVisible();
      lbCounter.textContent = (currentIndex + 1) + ' / ' + visibleItems.length;
    }

    lbClose.addEventListener('click', closeLightbox);
    lbBackdrop.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => navigate(-1));
    lbNext.addEventListener('click', () => navigate(1));

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')      closeLightbox();
      if (e.key === 'ArrowLeft')   navigate(-1);
      if (e.key === 'ArrowRight')  navigate(1);
    });

    // Touch swipe support
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
    });
  })();

});
