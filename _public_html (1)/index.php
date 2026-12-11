<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Shivbuildcon – Building Dreams, Constructing Reality</title>
  <!-- Favicon -->
  <link rel="icon" type="image/png" href="images/logo/Shiv Buildcon.png" />
  <link rel="shortcut icon" type="image/png" href="images/logo/Shiv Buildcon.png" />
  <link rel="apple-touch-icon" href="images/logo/Shiv Buildcon.png" />
  <link rel="stylesheet" href="style.css?v=<?php echo filemtime('style.css'); ?>" />
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
</head>
<body>

  <!-- Scroll Progress Bar -->
  <div class="scroll-progress" id="scrollProgress"></div>

  <!-- ========== PRELOADER ========== -->
  <div id="preloader">
    <div class="loader-wrapper">
      <div class="loader-circle"></div>
      <div class="loader-text">SHIVBUILDCON</div>
    </div>
  </div>

  <!-- ========== HEADER / NAVBAR ========== -->
  <header id="header">
    <nav class="navbar">
      <a href="#home" class="nav-logo" title="Shiv Buildcon – Home">
        <img src="images/logo/Shiv Buildcon.png" alt="Shiv Buildcon Logo" class="nav-logo-img" />
        <div class="logo-text">
          <span class="logo-main">SHIVBUILDCON</span>
          <span class="logo-sub" data-i18n="logo.sub">Construction &amp; Builders</span>
        </div>
      </a>
      <ul class="nav-links" id="navLinks">
        <li><a href="#home" class="nav-link active" data-i18n="nav.home">Home</a></li>
        <li><a href="#about" class="nav-link" data-i18n="nav.about">About</a></li>
        <li><a href="#services" class="nav-link" data-i18n="nav.services">Services</a></li>
        <li><a href="#projects" class="nav-link" data-i18n="nav.projects">Projects</a></li>
        <li><a href="#why-us" class="nav-link" data-i18n="nav.whyus">Why Us</a></li>
        <li><a href="#our-work" class="nav-link" data-i18n="nav.work">Our Work</a></li>
        <li><a href="#contact" class="nav-link" data-i18n="nav.contact">Contact</a></li>
      </ul>
      <div class="nav-controls">
        <button class="hamburger" id="hamburger" type="button" aria-label="Open menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
        <button class="lang-toggle" id="langToggle" title="Switch Language / भाषा बदला" aria-label="Toggle language">
          <span class="lang-opt lang-active" id="langEN">EN</span>
          <span class="lang-sep">|</span>
          <span class="lang-opt" id="langMR">मराठी</span>
        </button>
      </div>
    </nav>
  </header>

  <!-- ========== HERO ========== -->
  <section class="hero" id="home">
    <img class="hero-bg-img" src="images/hero-bg.jpg" alt="" loading="eager" fetchpriority="high" />
    <div class="blob blob-1" data-parallax="0.12"></div>
    <div class="blob blob-2" data-parallax="0.08"></div>
    <div class="blob blob-3" data-parallax="0.18"></div>
    <div class="hero-bg-overlay"></div>
    <div class="hero-particles" id="particles"></div>
    <div class="hero-content">
      <div class="hero-badge"><i class="fas fa-award"></i> <span data-i18n="hero.badge">Trusted Since Years</span></div>
      <h1 class="hero-title" data-i18n-html="hero.title">
        Building <span class="highlight">Dreams</span><br/>
        Constructing <span class="highlight">Reality</span>
      </h1>
      <p class="hero-subtitle" data-i18n-html="hero.subtitle">
        Premium construction services in Vaijapur &amp; across Maharashtra.<br/>
        Quality. Integrity. Excellence.
      </p>
      <div class="hero-btns">
        <a href="#projects" class="btn btn-primary" data-i18n-html="hero.btn1"><i class="fas fa-eye"></i> Our Projects</a>
        <a href="#contact" class="btn btn-outline" data-i18n-html="hero.btn2"><i class="fas fa-phone-alt"></i> Get Free Quote</a>
      </div>
      <div class="hero-stats">
        <div class="stat-item">
          <span class="stat-num" data-target="150">0</span><span class="stat-plus">+</span>
          <span class="stat-label" data-i18n="stat.projects">Projects Done</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num" data-target="12">0</span><span class="stat-plus">+</span>
          <span class="stat-label" data-i18n="stat.years">Years Experience</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num" data-target="200">0</span><span class="stat-plus">+</span>
          <span class="stat-label" data-i18n="stat.clients">Happy Clients</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num" data-target="30">0</span><span class="stat-plus">+</span>
          <span class="stat-label" data-i18n="stat.team">Expert Team</span>
        </div>
      </div>
    </div>
    <div class="hero-scroll-indicator">
      <span data-i18n="hero.scroll">Scroll Down</span>
      <div class="scroll-arrow"><i class="fas fa-chevron-down"></i></div>
    </div>
  </section>

  <!-- ========== MARQUEE TICKER ========== -->
  <div class="ticker-wrap">
    <div class="ticker">
      <span><i class="fas fa-star"></i> Residential Construction</span>
      <span><i class="fas fa-star"></i> Commercial Buildings</span>
      <span><i class="fas fa-star"></i> Interior Design</span>
      <span><i class="fas fa-star"></i> Civil Works</span>
      <span><i class="fas fa-star"></i> Road Construction</span>
      <span><i class="fas fa-star"></i> Renovation & Repair</span>
      <span><i class="fas fa-star"></i> Project Management</span>
      <span><i class="fas fa-star"></i> Structural Design</span>
      <span><i class="fas fa-star"></i> Residential Construction</span>
      <span><i class="fas fa-star"></i> Commercial Buildings</span>
      <span><i class="fas fa-star"></i> Interior Design</span>
      <span><i class="fas fa-star"></i> Civil Works</span>
    </div>
  </div>

  <!-- ========== ABOUT ========== -->
  <section class="about section" id="about">
    <div class="container">
      <div class="about-grid">
        <div class="about-visual" data-aos="fade-right">
          <div class="about-img-main">
            <img src="images/about-main.jpg" alt="Shivbuildcon construction site" class="about-real-img" loading="lazy" />
          </div>
          <div class="about-exp-badge">
            <span class="exp-num">12</span>
            <span class="exp-text">Years of<br/>Excellence</span>
          </div>
          <div class="about-img-secondary">
            <img src="images/about-sm.jpg" alt="Civil engineer" class="about-real-img-sm" loading="lazy" />
          </div>
        </div>

        <div class="about-content" data-aos="fade-left">
          <div class="section-badge" data-i18n="about.badge">About Us</div>
          <h2 class="section-title" data-i18n-html="about.title">We Build More Than Just <span class="highlight">Structures</span></h2>
          <p class="about-desc">
            Shivbuildcon is a premier construction company based in Vaijapur, Maharashtra, led by
            <strong>Akshay Wagh</strong>. We specialize in delivering high-quality residential,
            commercial, and civil construction projects with uncompromising standards.
          </p>
          <p class="about-desc">
            Our commitment to excellence, timely delivery, and transparent pricing has earned us the
            trust of over 200 satisfied clients across the Chhatrapati Sambhajinagar district and beyond.
          </p>
          <div class="about-features">
            <div class="feature-item">
              <i class="fas fa-check-circle"></i>
              <span>ISO Certified Processes</span>
            </div>
            <div class="feature-item">
              <i class="fas fa-check-circle"></i>
              <span>Timely Project Delivery</span>
            </div>
            <div class="feature-item">
              <i class="fas fa-check-circle"></i>
              <span>Transparent Cost Estimates</span>
            </div>
            <div class="feature-item">
              <i class="fas fa-check-circle"></i>
              <span>Skilled & Certified Engineers</span>
            </div>
          </div>
          <div class="about-owner">
            <div class="owner-avatar"><i class="fas fa-user-tie"></i></div>
            <div class="owner-info">
              <span class="owner-name">Akshay Wagh</span>
              <span class="owner-title">Founder & CEO, Shivbuildcon</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ========== SERVICES ========== -->
  <section class="services section" id="services">
    <div class="container">
      <div class="section-header">
        <div class="section-badge" data-i18n="services.badge">Our Services</div>
        <h2 class="section-title" data-i18n-html="services.title">What We <span class="highlight">Build</span></h2>
        <p class="section-sub" data-i18n="services.sub">Comprehensive construction solutions tailored to your vision and budget</p>
      </div>
      <!-- Service Category Filter -->
      <div class="svc-filter-tabs" id="svcFilterTabs">
        <button class="svc-tab active" data-svc="all" data-i18n="tab.all">All Services</button>
        <button class="svc-tab" data-svc="design" data-i18n-html="tab.design"><i class="fas fa-drafting-compass"></i> Design &amp; Planning</button>
        <button class="svc-tab svc-tab-interior" data-svc="interior" data-i18n-html="tab.interior"><i class="fas fa-couch"></i> Interior Design</button>
        <button class="svc-tab" data-svc="construction" data-i18n-html="tab.construction"><i class="fas fa-hard-hat"></i> Construction</button>
        <button class="svc-tab" data-svc="engineering" data-i18n-html="tab.engineering"><i class="fas fa-cogs"></i> Engineering</button>
      </div>

      <!-- Interior Design Banner -->
      <div class="interior-banner" id="interiorBanner">
        <div class="interior-banner-icon"><i class="fas fa-couch"></i></div>
        <div class="interior-banner-text">
          <h3>Interior Design</h3>
          <p>Transform your space with bespoke interiors — modular kitchens, false ceilings, custom furniture, flooring, wall textures, and complete luxury fit-outs crafted to reflect your style.</p>
        </div>
        <a href="#contact" class="btn btn-primary btn-sm">Get a Quote <i class="fas fa-arrow-right"></i></a>
      </div>

      <div class="services-grid" id="servicesGrid">

        <!-- DESIGN & PLANNING -->
        <div class="service-card" data-svc-cat="design" data-aos="fade-up" data-delay="0">
          <div class="service-cat-tag">Design &amp; Planning</div>
          <div class="service-icon"><i class="fas fa-drafting-compass"></i></div>
          <h3>Architecture Plan</h3>
          <p>Detailed architectural drawings, floor plans, elevations, and section drawings for any scale of project.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="design" data-aos="fade-up" data-delay="80">
          <div class="service-cat-tag">Design &amp; Planning</div>
          <div class="service-icon"><i class="fas fa-cube"></i></div>
          <h3>3D Design</h3>
          <p>Photorealistic 3D visualizations and walkthroughs that bring your project to life before construction begins.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="design" data-aos="fade-up" data-delay="160">
          <div class="service-cat-tag">Design &amp; Planning</div>
          <div class="service-icon"><i class="fas fa-leaf"></i></div>
          <h3>Landscape Design</h3>
          <p>Creative landscape planning — gardens, pathways, water features, and outdoor spaces designed for beauty and function.</p>
          <div class="service-hover-line"></div>
        </div>

        <!-- INTERIOR DESIGN -->
        <div class="service-card service-card-interior" data-svc-cat="interior" data-aos="fade-up" data-delay="0">
          <div class="service-cat-tag service-cat-tag-interior"><i class="fas fa-star"></i> Interior Design</div>
          <div class="service-icon service-icon-interior"><i class="fas fa-couch"></i></div>
          <h3>Complete Interior Design</h3>
          <p>End-to-end interior design — modular kitchens, wardrobes, false ceilings, flooring, wall textures, lighting, and luxury fit-outs.</p>
          <ul class="service-features">
            <li><i class="fas fa-check"></i> Residential &amp; Commercial Interiors</li>
            <li><i class="fas fa-check"></i> Modular Furniture &amp; Kitchens</li>
            <li><i class="fas fa-check"></i> False Ceiling &amp; Lighting</li>
            <li><i class="fas fa-check"></i> Flooring &amp; Wall Textures</li>
          </ul>
          <div class="service-hover-line"></div>
        </div>

        <!-- CONSTRUCTION -->
        <div class="service-card" data-svc-cat="construction" data-aos="fade-up" data-delay="0">
          <div class="service-cat-tag">Construction</div>
          <div class="service-icon"><i class="fas fa-hard-hat"></i></div>
          <h3>Civil Construction</h3>
          <p>Complete civil construction — residential buildings, commercial structures, industrial projects executed with precision.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="construction" data-aos="fade-up" data-delay="80">
          <div class="service-cat-tag">Construction</div>
          <div class="service-icon"><i class="fas fa-file-signature"></i></div>
          <h3>Building Permission</h3>
          <p>End-to-end assistance for building plan approvals, government NOCs, and statutory permits from local authorities.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="construction" data-aos="fade-up" data-delay="160">
          <div class="service-cat-tag">Construction</div>
          <div class="service-icon"><i class="fas fa-calculator"></i></div>
          <h3>Estimation</h3>
          <p>Accurate project cost estimation — material quantities, labour costs, and detailed BOQ for any construction project.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="construction" data-aos="fade-up" data-delay="240">
          <div class="service-cat-tag">Construction</div>
          <div class="service-icon"><i class="fas fa-certificate"></i></div>
          <h3>Completion Certificate</h3>
          <p>Documentation, inspections, and coordination for obtaining occupancy and completion certificates from authorities.</p>
          <div class="service-hover-line"></div>
        </div>

        <!-- ENGINEERING -->
        <div class="service-card" data-svc-cat="engineering" data-aos="fade-up" data-delay="0">
          <div class="service-cat-tag">Engineering</div>
          <div class="service-icon"><i class="fas fa-drafting-compass"></i></div>
          <h3>Steel Design</h3>
          <p>Structural steel design, fabrication drawings, and RCC detailing ensuring safety and compliance with IS standards.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="engineering" data-aos="fade-up" data-delay="80">
          <div class="service-cat-tag">Engineering</div>
          <div class="service-icon"><i class="fas fa-tint"></i></div>
          <h3>Plumbing Design</h3>
          <p>Complete plumbing system design — water supply, drainage layout, sanitary fixtures, and underground piping networks.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="engineering" data-aos="fade-up" data-delay="160">
          <div class="service-cat-tag">Engineering</div>
          <div class="service-icon"><i class="fas fa-bolt"></i></div>
          <h3>Electric Design</h3>
          <p>Electrical layout planning — load calculations, wiring schematics, panel design, and safety compliance for all building types.</p>
          <div class="service-hover-line"></div>
        </div>

        <div class="service-card" data-svc-cat="construction" data-aos="fade-up" data-delay="240">
          <div class="service-cat-tag">Construction</div>
          <div class="service-icon"><i class="fas fa-hard-hat"></i></div>
          <h3>Complete Project Supervision</h3>
          <p>We provide complete on-site supervision for your project — from foundation to finishing — ensuring quality workmanship, timely progress, and full accountability at every stage.</p>
          <div class="service-hover-line"></div>
        </div>

      </div>
    </div>
  </section>

  <!-- ========== PROJECTS ========== -->
  <section class="projects section" id="projects">
    <div class="container">
      <div class="section-header">
        <div class="section-badge" data-i18n="projects.badge">Portfolio</div>
        <h2 class="section-title" data-i18n-html="projects.title">Our <span class="highlight">Projects</span></h2>
        <p class="section-sub" data-i18n="projects.sub">A glimpse of our completed and ongoing construction milestones</p>
      </div>
      <div class="filter-btns">
        <button class="filter-btn active" data-filter="all" data-i18n="proj.all">All</button>
        <button class="filter-btn" data-filter="residential" data-i18n="proj.residential">Residential</button>
        <button class="filter-btn" data-filter="commercial" data-i18n="proj.commercial">Commercial</button>
        <button class="filter-btn" data-filter="civil" data-i18n="proj.civil">Civil</button>
      </div>
      <div class="projects-grid" id="projectsGrid">

        <div class="project-card" data-category="residential">
          <div class="project-img">
            <img src="images/proj-bungalow.jpg" alt="Luxury Bungalow" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Residential</span>
              <h4>Luxury Bungalow</h4>
            </div>
          </div>
        </div>

        <div class="project-card" data-category="commercial">
          <div class="project-img">
            <img src="images/proj-commercial.jpg" alt="Commercial Complex" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Commercial</span>
              <h4>Commercial Complex</h4>
            </div>
          </div>
        </div>

        <div class="project-card" data-category="civil">
          <div class="project-img">
            <img src="images/proj-road.jpg" alt="Road Construction" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Civil</span>
              <h4>Road Construction</h4>
            </div>
          </div>
        </div>

        <div class="project-card" data-category="residential">
          <div class="project-img">
            <img src="images/proj-apartment.jpg" alt="Apartment Complex" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Residential</span>
              <h4>Apartment Complex</h4>
            </div>
          </div>
        </div>

        <div class="project-card" data-category="commercial">
          <div class="project-img">
            <img src="images/proj-warehouse.jpg" alt="Industrial Warehouse" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Commercial</span>
              <h4>Industrial Warehouse</h4>
            </div>
          </div>
        </div>

        <div class="project-card" data-category="civil">
          <div class="project-img">
            <img src="images/proj-bridge.jpg" alt="Bridge Project" loading="lazy" />
            <div class="project-overlay">
              <span class="project-cat">Civil</span>
              <h4>Bridge Project</h4>
            </div>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ========== WHY US ========== -->
  <section class="why-us section" id="why-us">
    <div class="blob blob-4" data-parallax="0.1"></div>
    <div class="blob blob-5" data-parallax="0.06"></div>
    <div class="container">
      <div class="why-grid">
        <div class="why-content" data-aos="fade-right">
          <div class="section-badge" data-i18n="whyus.badge">Why Choose Us</div>
          <h2 class="section-title" data-i18n-html="whyus.title">The <span class="highlight">Shivbuildcon</span> Advantage</h2>
          <p class="why-desc" data-i18n="whyus.desc">We combine decades of expertise with modern techniques to deliver construction that stands the test of time.</p>
          <div class="why-list">
            <div class="why-item">
              <div class="why-icon"><i class="fas fa-medal"></i></div>
              <div class="why-text">
                <h4>Premium Quality Materials</h4>
                <p>We source only certified, tested materials ensuring structural integrity and longevity.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-icon"><i class="fas fa-clock"></i></div>
              <div class="why-text">
                <h4>On-Time Delivery</h4>
                <p>Our project management systems ensure every project is delivered on schedule.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-icon"><i class="fas fa-rupee-sign"></i></div>
              <div class="why-text">
                <h4>Cost-Effective Solutions</h4>
                <p>Competitive pricing with no hidden costs — full transparency from start to finish.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-icon"><i class="fas fa-headset"></i></div>
              <div class="why-text">
                <h4>24/7 Support</h4>
                <p>Round-the-clock support and post-construction assistance for all our clients.</p>
              </div>
            </div>
          </div>
        </div>
        <div class="why-visual" data-aos="fade-left">
          <div class="counter-cards">
            <div class="counter-card orange">
              <i class="fas fa-project-diagram"></i>
              <span class="c-num" data-target="150">0</span><span>+</span>
              <p>Projects</p>
            </div>
            <div class="counter-card dark">
              <i class="fas fa-users"></i>
              <span class="c-num" data-target="200">0</span><span>+</span>
              <p>Clients</p>
            </div>
            <div class="counter-card dark">
              <i class="fas fa-hard-hat"></i>
              <span class="c-num" data-target="30">0</span><span>+</span>
              <p>Workers</p>
            </div>
            <div class="counter-card orange">
              <i class="fas fa-trophy"></i>
              <span class="c-num" data-target="12">0</span><span>+</span>
              <p>Years</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ========== TESTIMONIALS ========== -->
  <section class="testimonials section" id="testimonials">
    <div class="container">
      <div class="section-header">
        <div class="section-badge" data-i18n="testi.badge">Testimonials</div>
        <h2 class="section-title" data-i18n-html="testi.title">What Our <span class="highlight">Clients Say</span></h2>
      </div>
      <div class="testimonials-slider" id="testimonialsSlider">
        <div class="testimonial-card active">
          <div class="testi-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
          <p>"Shivbuildcon built our dream home exactly as we envisioned. Akshay sir and his team were professional, punctual, and the quality of work was outstanding!"</p>
          <div class="testi-author">
            <div class="testi-avatar"><i class="fas fa-user"></i></div>
            <div>
              <strong>Rajesh Patil</strong>
              <span>Homeowner, Vaijapur</span>
            </div>
          </div>
        </div>
        <div class="testimonial-card">
          <div class="testi-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
          <p>"Our commercial complex was completed ahead of schedule and within budget. Highly recommend Shivbuildcon for any construction project."</p>
          <div class="testi-author">
            <div class="testi-avatar"><i class="fas fa-user"></i></div>
            <div>
              <strong>Suresh Deshmukh</strong>
              <span>Business Owner, Aurangabad</span>
            </div>
          </div>
        </div>
        <div class="testimonial-card">
          <div class="testi-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i></div>
          <p>"Best construction company in Vaijapur! Very transparent about costs and the workmanship is top-notch. Will definitely work with them again."</p>
          <div class="testi-author">
            <div class="testi-avatar"><i class="fas fa-user"></i></div>
            <div>
              <strong>Priya Jadhav</strong>
              <span>Apartment Owner, Sambhajinagar</span>
            </div>
          </div>
        </div>
      </div>
      <div class="testi-dots" id="testiDots">
        <span class="dot active" data-index="0"></span>
        <span class="dot" data-index="1"></span>
        <span class="dot" data-index="2"></span>
      </div>
    </div>
  </section>

  <!-- ========== OUR WORK GALLERY ========== -->
  <section class="gallery-section section" id="our-work">
    <div class="gallery-bg-glow"></div>
    <div class="container">
      <div class="section-header" data-aos="fade-up">
        <span class="section-badge" data-i18n="gallery.badge">Photo Gallery</span>
        <h2 data-i18n-html="gallery.title">Our <span class="highlight">Work Gallery</span></h2>
        <p class="section-sub" data-i18n="gallery.sub">Real photos of our completed projects &amp; construction sites</p>
      </div>

      <div class="gallery-filters" data-aos="fade-up" data-aos-delay="100">
        <button class="gal-filter-btn active" data-filter="all" data-i18n="gal.all">All</button>
        <button class="gal-filter-btn" data-filter="design"><i class="fas fa-drafting-compass"></i> <span data-i18n="gal.design">3D Design</span></button>
        <button class="gal-filter-btn" data-filter="interior"><i class="fas fa-couch"></i> <span data-i18n="gal.interior">Interior</span></button>
        <button class="gal-filter-btn" data-filter="construction"><i class="fas fa-hard-hat"></i> <span data-i18n="gal.construction">Construction</span></button>
        <button class="gal-filter-btn" data-filter="completed"><i class="fas fa-building"></i> <span data-i18n="gal.completed">Completed</span></button>
      </div>

      <div class="gallery-grid" id="galleryGrid">
        <?php
        $jd_base = 'https://images.jdmagicbox.com/v2/comp/aurangabad-maharashtra/t3/9999px240.x240.251007194748.c9t3/catalogue/the-shiv-buildcon-vaijapur-aurangabad-maharashtra-';
        $jd_imgs = [
          ['6zj7x3xvf8','design'],  ['opp7iuvlmg','interior'],  ['cn2of092wg','construction'],
          ['ny81wqkpti','interior'], ['d89vxxyaf0','design'],    ['s3h2svrr8z','design'],
          ['2j3w0ab1jp','design'],  ['3ky2n004ww','construction'],['azvy4tvx0k','construction'],
          ['0zrbmc3lqj','construction'],['qc5cu2pp62','completed'],['qrpbdox3ca','completed'],
          ['40eqw149dm','construction'],['12oib4evv3','design'],  ['kn9823ds8p','construction'],
          ['txxtj62a2f','design'],  ['4x833ax3ny','construction'],['yvyxztrpmh','interior'],
          ['489kigvewx','interior'],['gvh3b4w51m','interior'],   ['ts65t0anak','design'],
          ['tj31w3893x','interior'],['bcvpjxwa89','design'],     ['4u4sntfh8j','interior'],
          ['v72owq4vxz','design'],  ['qe7c4gbhyv','design'],    ['k86wq7xvm6','interior'],
          ['m3nos657f7','design'],  ['pae4go79e6','design'],     ['jdvv99vpca','interior'],
          ['1hguhy7b86','interior'],['if7xsp2pmp','design'],     ['7pxdoq4acq','construction'],
          ['2kykpjdxww','interior'],['jqgo7cv659','interior'],   ['2b9gx07ejx','construction'],
          ['13pvu6mbpr','interior'],['hcjfttu1fs','construction'],['v1yl91iuae','construction'],
          ['ux6887mb70','construction'],['nwpt6p0dc2','construction'],['4r946a9i8p','construction'],
          ['8pvth4gx2x','completed'],['gohei50nfp','construction'],['6i9b7yjbbm','completed'],
          ['9or53ckid7','completed'],['dnt3s4517s','completed'],  ['2mn5p1eos7','completed'],
          ['j48lz2s7mg','completed'],['mdamfh6rwz','completed'],  ['34tia7805z','completed'],
          ['rmgtd39g8k','completed'],['rnl4kk0yun','completed'],  ['49s37m9jx9','completed'],
          ['71h881s2ea','completed'],['3nodn2mfvk','completed'],  ['ggcab9l2na','completed'],
          ['bmqz6dq2sg','completed'],['gsssxtiu2n','completed'],  ['obst5ezi4x','completed'],
        ];
        $jd_wide = [0,6,12,18,24,30,36,42,48,54];
        foreach ($jd_imgs as $i => $entry) {
          $hash = $entry[0]; $cat = $entry[1];
          $thumb = $jd_base . $hash . '-250.jpg';
          $full  = $jd_base . $hash . '-720.jpg';
          $cls   = in_array($i, $jd_wide) ? ' gal-wide' : '';
          echo '<div class="gal-item'.$cls.'" data-cat="'.$cat.'" data-index="'.$i.'">';
          echo '<img src="'.$thumb.'" data-full="'.$full.'" loading="lazy" alt="Shivbuildcon Work" />';
          echo '<div class="gal-overlay"><i class="fas fa-expand-alt"></i></div>';
          echo '</div>'."\n";
        }
        ?>
      </div>

      <div class="gallery-footer-note" data-aos="fade-up">
        <span class="gallery-count-badge"><i class="fas fa-images"></i> <span id="galleryCountNum">60</span> <span data-i18n="gal.photos">Photos</span></span>
      </div>
    </div>
  </section>

  <!-- Gallery Lightbox -->
  <div class="gal-lightbox" id="galLightbox" role="dialog" aria-modal="true" aria-label="Photo lightbox">
    <div class="gal-lb-backdrop" id="galLbBackdrop"></div>
    <button class="gal-lb-close" id="galLbClose" aria-label="Close"><i class="fas fa-times"></i></button>
    <button class="gal-lb-nav gal-lb-prev" id="galLbPrev" aria-label="Previous"><i class="fas fa-chevron-left"></i></button>
    <button class="gal-lb-nav gal-lb-next" id="galLbNext" aria-label="Next"><i class="fas fa-chevron-right"></i></button>
    <div class="gal-lb-content">
      <div class="gal-lb-spinner"><i class="fas fa-circle-notch fa-spin"></i></div>
      <img src="" alt="Gallery Photo" id="galLbImg" />
      <div class="gal-lb-counter" id="galLbCounter">1 / 60</div>
    </div>
  </div>

  <!-- ========== CONTACT ========== -->
  <section class="contact section" id="contact">

    <!-- Contact Hero Band -->
    <div class="contact-hero-band">
      <div class="contact-hero-glow"></div>
      <div class="container">
        <div class="contact-hero-inner">

          <!-- Person Card -->
          <div class="contact-person-card" data-aos="fade-right">
            <div class="cperson-avatar-wrap">
              <div class="cperson-avatar"><i class="fas fa-user-tie"></i></div>
              <span class="cperson-verified"><i class="fas fa-check"></i></span>
            </div>
            <div class="cperson-info">
              <span class="cperson-label">Contact Person</span>
              <h3 class="cperson-name">Akshay Wagh</h3>
              <span class="cperson-role">Founder &amp; CEO, Shivbuildcon</span>
              <span class="cperson-edu"><i class="fas fa-graduation-cap"></i> B.E. Civil Engineering &nbsp;<span class="edu-medal"><i class="fas fa-medal"></i> Gold Medalist</span></span>
              <div class="cperson-status"><span class="status-dot"></span> Available Now</div>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          <div class="contact-quick-links" data-aos="fade-up">
            <a href="tel:+919595328788" class="cq-link cq-phone">
              <div class="cq-icon"><i class="fas fa-phone-alt"></i></div>
              <div class="cq-text">
                <span>Call Directly</span>
                <strong>+91 95953 28788</strong>
              </div>
            </a>
            <a href="mailto:sshivbuildcon@gmail.com" class="cq-link cq-email">
              <div class="cq-icon"><i class="fas fa-envelope"></i></div>
              <div class="cq-text">
                <span>Email Us</span>
                <strong>sshivbuildcon@gmail.com</strong>
              </div>
            </a>
            <a href="https://wa.me/919595328788" class="cq-link cq-whatsapp" target="_blank">
              <div class="cq-icon"><i class="fab fa-whatsapp"></i></div>
              <div class="cq-text">
                <span>WhatsApp</span>
                <strong>Chat Now</strong>
              </div>
            </a>
          </div>

        </div>
      </div>
    </div>

    <div class="container">
      <div class="section-header" style="margin-top:64px">
        <div class="section-badge" data-i18n="contact.badge">Write To Us</div>
        <h2 class="section-title" data-i18n-html="contact.title">Get In <span class="highlight">Touch</span></h2>
        <p class="section-sub" data-i18n="contact.sub">Ready to start your project? Reach out for a free consultation and estimate.</p>
      </div>
      <div class="contact-grid">

        <!-- Left: Info Cards -->
        <div class="contact-info" data-aos="fade-right">
          <div class="contact-card contact-card-glow">
            <div class="contact-icon contact-icon-orange"><i class="fas fa-map-marker-alt"></i></div>
            <div class="contact-details">
              <h4>Our Address</h4>
              <p>Depo Road, Beside AA Corner,<br/>Vaijapur, Dist. Chhatrapati Sambhajinagar,<br/>Maharashtra</p>
            </div>
          </div>
          <div class="contact-card contact-card-glow">
            <div class="contact-icon contact-icon-orange"><i class="fas fa-phone-alt"></i></div>
            <div class="contact-details">
              <h4>Phone Number</h4>
              <p><a href="tel:+919595328788">+91 95953 28788</a></p>
              <span class="contact-tag"><i class="fas fa-user-tie"></i> Akshay Wagh</span>
            </div>
          </div>
          <div class="contact-card contact-card-glow">
            <div class="contact-icon contact-icon-orange"><i class="fas fa-envelope"></i></div>
            <div class="contact-details">
              <h4>Email Address</h4>
              <p><a href="mailto:sshivbuildcon@gmail.com">sshivbuildcon@gmail.com</a></p>
            </div>
          </div>
          <div class="contact-card contact-card-glow">
            <div class="contact-icon contact-icon-orange"><i class="fas fa-clock"></i></div>
            <div class="contact-details">
              <h4>Working Hours</h4>
              <p>Monday – Saturday: 9:00 AM – 7:00 PM<br/>Sunday: By Appointment</p>
            </div>
          </div>
          <div class="social-links">
            <a href="#" class="social-btn facebook"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="social-btn instagram"><i class="fab fa-instagram"></i></a>
            <a href="https://wa.me/919595328788" class="social-btn whatsapp" target="_blank"><i class="fab fa-whatsapp"></i></a>
            <a href="mailto:sshivbuildcon@gmail.com" class="social-btn email"><i class="fas fa-envelope"></i></a>
          </div>
        </div>

        <!-- Right: Form -->
        <div class="contact-form-wrap" data-aos="fade-left">
          <form class="contact-form" id="contactForm" action="send_mail.php" method="POST">
            <div class="form-header">
              <div class="form-header-icon"><i class="fas fa-paper-plane"></i></div>
              <div>
                <h3 data-i18n="form.header">Send Us a Message</h3>
                <p data-i18n="form.subhdr">We'll respond within 24 hours</p>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label><i class="fas fa-user"></i> <span data-i18n="form.name">Your Name</span></label>
                <input type="text" name="name" placeholder="Enter your name" required />
              </div>
              <div class="form-group">
                <label><i class="fas fa-phone"></i> <span data-i18n="form.phone">Phone Number</span></label>
                <input type="tel" name="phone" placeholder="+91 XXXXX XXXXX" required />
              </div>
            </div>
            <div class="form-group">
              <label><i class="fas fa-envelope"></i> <span data-i18n="form.email">Email Address</span></label>
              <input type="email" name="email" placeholder="your@email.com" />
            </div>
            <div class="form-group">
              <label><i class="fas fa-tools"></i> <span data-i18n="form.service">Service Required</span></label>
              <select name="service">
                <option value="">Select a service</option>
                <optgroup label="Design &amp; Planning">
                  <option>Architecture Plan</option>
                  <option>3D Design</option>
                  <option>Landscape Design</option>
                </optgroup>
                <optgroup label="Interior Design">
                  <option>Complete Interior Design</option>
                </optgroup>
                <optgroup label="Construction">
                  <option>Civil Construction</option>
                  <option>Building Permission</option>
                  <option>Estimation</option>
                  <option>Completion Certificate</option>
                </optgroup>
                <optgroup label="Engineering">
                  <option>Steel Design</option>
                  <option>Plumbing Design</option>
                  <option>Electric Design</option>
                </optgroup>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label><i class="fas fa-comment-alt"></i> <span data-i18n="form.message">Your Message</span></label>
              <textarea rows="4" name="message" placeholder="Tell us about your project..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-full btn-send" data-i18n-html="form.submit">
              <i class="fas fa-paper-plane"></i> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>

  <!-- ========== MAP ========== -->
  <div class="map-section">
    <iframe
      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d30217.0!2d74.7!3d19.9!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdc5b8b2fbffff%3A0x0!2sVaijapur%2C+Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
      width="100%" height="350" style="border:0;" allowfullscreen="" loading="lazy"
      referrerpolicy="no-referrer-when-downgrade" title="Shivbuildcon Location">
    </iframe>
  </div>

  <!-- ========== FOOTER ========== -->
  <footer class="footer">
    <div class="footer-top">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="#home" class="footer-logo" title="Shiv Buildcon – Home">
              <img src="images/logo/Shiv Buildcon.png" alt="Shiv Buildcon Logo" class="footer-logo-img" />
              <div>
                <span class="logo-main">SHIVBUILDCON</span>
                <span class="logo-sub">Construction &amp; Builders</span>
              </div>
            </a>
            <p data-i18n="footer.tagline">Building dreams into reality with quality, integrity, and passion.</p>
            <div class="social-links">
              <a href="https://www.facebook.com/share/r/1FmXEHd8Xx/?mibextid=wwXIfr" class="social-btn facebook" target="_blank"><i class="fab fa-facebook-f"></i></a>
              <a href="https://www.instagram.com/p/DWnCP7Yj_u2/?igsh=MXdzODVzMWd3ZXk2NA==" class="social-btn instagram" target="_blank"><i class="fab fa-instagram"></i></a>
              <a href="https://wa.me/919595328788" class="social-btn whatsapp" target="_blank"><i class="fab fa-whatsapp"></i></a>
            </div>
          </div>
          <div class="footer-links">
            <h4 data-i18n="footer.links">Quick Links</h4>
            <ul>
              <li><a href="#home"><i class="fas fa-chevron-right"></i> Home</a></li>
              <li><a href="#about"><i class="fas fa-chevron-right"></i> About Us</a></li>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Services</a></li>
              <li><a href="#projects"><i class="fas fa-chevron-right"></i> Projects</a></li>
              <li><a href="#contact"><i class="fas fa-chevron-right"></i> Contact</a></li>
            </ul>
          </div>
          <div class="footer-services">
            <h4 data-i18n="footer.services">Our Services</h4>
            <ul>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Residential Construction</a></li>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Commercial Buildings</a></li>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Civil Works</a></li>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Interior Fit-Outs</a></li>
              <li><a href="#services"><i class="fas fa-chevron-right"></i> Renovation & Repair</a></li>
            </ul>
          </div>
          <div class="footer-contact">
            <h4 data-i18n="footer.contact">Contact Info</h4>
            <div class="footer-contact-item">
              <i class="fas fa-map-marker-alt"></i>
              <p>Depo Road, Beside AA Corner, Vaijapur, Dist. Chhatrapati Sambhajinagar</p>
            </div>
            <div class="footer-contact-item">
              <i class="fas fa-phone-alt"></i>
              <p><a href="tel:+919595328788">+91 95953 28788</a></p>
            </div>
            <div class="footer-contact-item">
              <i class="fas fa-envelope"></i>
              <p><a href="mailto:sshivbuildcon@gmail.com">sshivbuildcon@gmail.com</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <p>&copy; 2026 Shivbuildcon. All Rights Reserved. | Designed &amp; Developed by <strong>Yogesh Suryawanshi</strong> &mdash; <a href="tel:+919579263798" style="color:var(--primary)">9579263798</a></p>
      </div>
    </div>
  </footer>

  <!-- WhatsApp Float -->
  <a href="https://wa.me/919595328788" class="whatsapp-float" target="_blank" title="Chat on WhatsApp">
    <i class="fab fa-whatsapp"></i>
  </a>

  <!-- Back to Top -->
  <button class="back-to-top" id="backToTop" title="Back to top">
    <i class="fas fa-chevron-up"></i>
  </button>

  <!-- ========== MOBILE BOTTOM NAV ========== -->
  <nav class="mob-nav" id="mobNav">
    <div class="mob-nav-inner">
      <a href="#home" class="mob-nav-item active" data-section="home">
        <i class="fas fa-home"></i><span data-i18n="mob.home">Home</span>
      </a>
      <a href="#about" class="mob-nav-item" data-section="about">
        <i class="fas fa-building"></i><span data-i18n="mob.about">About</span>
      </a>
      <a href="#services" class="mob-nav-item" data-section="services">
        <i class="fas fa-tools"></i><span data-i18n="mob.services">Services</span>
      </a>
      <a href="#projects" class="mob-nav-item" data-section="projects">
        <i class="fas fa-city"></i><span data-i18n="mob.projects">Projects</span>
      </a>
      <a href="#contact" class="mob-nav-item" data-section="contact">
        <i class="fas fa-phone-alt"></i><span data-i18n="mob.contact">Contact</span>
      </a>
    </div>
  </nav>

  <!-- ========== SUCCESS MODAL ========== -->
  <div class="success-modal" id="successModal" role="dialog" aria-modal="true">
    <div class="success-modal-inner">
      <button class="success-modal-close" id="successModalClose" aria-label="Close"><i class="fas fa-times"></i></button>
      <div class="success-modal-icon"><i class="fas fa-check-circle"></i></div>
      <h3 data-i18n="modal.title">Message Sent!</h3>
      <p data-i18n-html="modal.sub">Thank you for reaching out.<br/>We will contact you soon!</p>
      <div class="success-modal-contact">
        <p data-i18n="modal.contact">Our team will respond within 24 hours</p>
        <a href="tel:+919595328788" class="btn btn-primary btn-sm">
          <i class="fas fa-phone-alt"></i> <span data-i18n="modal.call">Call Now</span>
        </a>
      </div>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>
