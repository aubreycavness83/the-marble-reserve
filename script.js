/* ------------------------------------------------------
   THE MARBLE RESERVE — script.js
   Sections: Nav · Hero Reveal · Hero Parallax · Hero Smoke
             Cuts Drag Scroll · Flame Canvas · Craft Reveal
             Wine Cellar Card Reveal · Reserve Reveal
             Temperature Counter · Form UX · Marquee Pause
------------------------------------------------------ */

function initPage() {
  /* ------------------------------------------
     NAV — scroll shrink + mobile toggle
  ------------------------------------------ */
  const siteNav = document.getElementById("siteNav");
  const hamburger = document.getElementById("navToggle");
  const navMobile = document.getElementById("navDrawer");

  if (siteNav) {
    window.addEventListener(
      "scroll",
      () => {
        siteNav.classList.toggle("scrolled", window.scrollY > 60);
      },
      { passive: true },
    );
  }

  const closeBtn = document.getElementById("navClose");

  function openDrawer() {
    navMobile.classList.add("open");
    hamburger.setAttribute("aria-expanded", "true");
    navMobile.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    navMobile.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    navMobile.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (hamburger && navMobile) {
    hamburger.addEventListener("click", openDrawer);

    if (closeBtn) {
      closeBtn.addEventListener("click", closeDrawer);
    }

    navMobile.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeDrawer);
    });
  }

  /* ------------------------------------------
     HERO — staggered text reveal on load
  ------------------------------------------ */
  const heroEyebrow = document.querySelector(".hero__subtitle");
  const heroLines = document.querySelectorAll(".hero__title-line");
  const heroSub = document.querySelector(".hero__sub");

  function revealHero() {
    [heroEyebrow, ...heroLines, heroSub].forEach((el) => {
      if (el) el.classList.add("revealed");
    });
  }

  setTimeout(revealHero, 120);

  /* ------------------------------------------
     HERO — slide-up photo reveal
     Photo starts at translateY(100%) and slides
     up to translateY(0) as the user scrolls.
     Brand card fades in once photo is mostly up.
  ------------------------------------------ */
  const heroPhotoLayer = document.getElementById("heroPhotoLayer");
  const heroCardPhase = document.getElementById("heroCardPhase");
  const heroCard = document.getElementById("heroCard");

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function onHeroScroll() {
    const scrolled = window.scrollY;
    const vh = window.innerHeight;

    // progress: 0 (top of page) → 1 (scrolled one full viewport)
    const progress = Math.min(scrolled / vh, 1);
    const eased = easeOutCubic(progress);

    // -- Photo slides up: 100% → 0% --
    if (heroPhotoLayer) {
      heroPhotoLayer.style.transform = `translateY(${(1 - eased) * 100}%)`;
    }

    // -- Card fades + rises in once photo is 65% up --
    if (heroCardPhase && heroCard) {
      const cardStart = 0.65;
      const cardRaw = Math.max(
        0,
        Math.min((progress - cardStart) / (1 - cardStart), 1),
      );
      const cardEased = easeOutCubic(cardRaw);

      heroCard.style.opacity = cardEased;
      heroCard.style.transform = `translateY(${(1 - cardEased) * 30}px)`;
      heroCardPhase.style.pointerEvents = cardEased > 0.05 ? "auto" : "none";
    }
  }

  window.addEventListener("scroll", onHeroScroll, { passive: true });
  onHeroScroll(); // correct state on refresh mid-scroll

  /* ------------------------------------------
     HERO SMOKE CANVAS
     Draws slowly-rising particle wisps that
     feel like smoke floating off a hot grill.
  ------------------------------------------ */
  const smokeCanvas = document.getElementById("heroSmoke");
  if (smokeCanvas) {
    const sc = smokeCanvas.getContext("2d");
    let sw, sh;
    const particles = [];
    const PARTICLE_COUNT = 55;

    function resizeSmoke() {
      sw = smokeCanvas.width = smokeCanvas.offsetWidth;
      sh = smokeCanvas.height = smokeCanvas.offsetHeight;
    }

    window.addEventListener("resize", resizeSmoke, { passive: true });
    resizeSmoke();

    function createSmokeParticle() {
      return {
        x: Math.random() * sw,
        y: sh + Math.random() * 60,
        radius: 30 + Math.random() * 70,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.25 + Math.random() * 0.5),
        alpha: 0,
        alphaTarget: 0.08 + Math.random() * 0.14,
        life: 0,
        maxLife: 280 + Math.random() * 200,
      };
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = createSmokeParticle();
      p.y = Math.random() * sh; // scatter on init
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }

    function drawSmoke() {
      sc.clearRect(0, 0, sw, sh);

      particles.forEach((p) => {
        p.life++;
        p.x += p.vx + Math.sin(p.life * 0.018) * 0.35;
        p.y += p.vy;
        p.radius += 0.18;

        const t = p.life / p.maxLife;
        if (t < 0.2) p.alpha = (t / 0.2) * p.alphaTarget;
        else if (t < 0.7) p.alpha = p.alphaTarget;
        else p.alpha = p.alphaTarget * (1 - (t - 0.7) / 0.3);

        if (p.life >= p.maxLife) {
          Object.assign(p, createSmokeParticle());
          return;
        }

        const grad = sc.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(200,180,140,${p.alpha})`);
        grad.addColorStop(1, `rgba(200,180,140,0)`);
        sc.beginPath();
        sc.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        sc.fillStyle = grad;
        sc.fill();
      });

      requestAnimationFrame(drawSmoke);
    }

    drawSmoke();
  }

  /* ------------------------------------------
     CUTS — drag-to-scroll
  ------------------------------------------ */
  const cutsWrapper = document.querySelector(".cuts__track-wrap");
  if (cutsWrapper) {
    let isDown = false;
    let startX, scrollLeft;

    cutsWrapper.addEventListener("mousedown", (e) => {
      isDown = true;
      startX = e.pageX - cutsWrapper.offsetLeft;
      scrollLeft = cutsWrapper.scrollLeft;
      cutsWrapper.classList.add("dragging");
    });

    document.addEventListener("mouseup", () => {
      isDown = false;
      cutsWrapper.classList.remove("dragging");
    });
    document.addEventListener("mouseleave", () => {
      isDown = false;
      cutsWrapper.classList.remove("dragging");
    });

    cutsWrapper.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - cutsWrapper.offsetLeft;
      const walk = (x - startX) * 1.6;
      cutsWrapper.scrollLeft = scrollLeft - walk;
    });

    // Touch support
    let touchStartX, touchScrollLeft;
    cutsWrapper.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.touches[0].pageX;
        touchScrollLeft = cutsWrapper.scrollLeft;
      },
      { passive: true },
    );

    cutsWrapper.addEventListener(
      "touchmove",
      (e) => {
        const diff = touchStartX - e.touches[0].pageX;
        cutsWrapper.scrollLeft = touchScrollLeft + diff;
      },
      { passive: true },
    );
  }

  /* ------------------------------------------
     FLAME CANVAS — craft section background
     Draws upward-flickering flame particles.
  ------------------------------------------ */
  const flameCanvas = document.getElementById("flameCanvas");
  if (flameCanvas) {
    const fc = flameCanvas.getContext("2d");
    let fw, fh;
    const flameParticles = [];
    const FLAME_COUNT = 90;

    function resizeFlame() {
      fw = flameCanvas.width = flameCanvas.offsetWidth;
      fh = flameCanvas.height = flameCanvas.offsetHeight;
    }

    window.addEventListener("resize", resizeFlame, { passive: true });
    resizeFlame();

    function createFlameParticle() {
      const x = fw * 0.2 + Math.random() * fw * 0.6;
      return {
        x,
        y: fh + 10,
        baseX: x,
        size: 4 + Math.random() * 12,
        vy: -(1.2 + Math.random() * 2.5),
        life: 0,
        maxLife: 60 + Math.random() * 80,
        hue: Math.random() < 0.6 ? 28 : Math.random() < 0.5 ? 14 : 45,
      };
    }

    for (let i = 0; i < FLAME_COUNT; i++) {
      const p = createFlameParticle();
      p.life = Math.random() * p.maxLife;
      p.y = fh - p.life * Math.abs(p.vy);
      flameParticles.push(p);
    }

    function drawFlame() {
      fc.clearRect(0, 0, fw, fh);

      flameParticles.forEach((p) => {
        p.life++;
        p.y += p.vy;
        p.x = p.baseX + Math.sin(p.life * 0.12) * 14;
        p.size *= 0.993;

        const t = p.life / p.maxLife;
        const alpha = t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7;

        if (p.life >= p.maxLife || p.size < 0.5) {
          Object.assign(p, createFlameParticle());
          return;
        }

        // Outer glow
        const glow = fc.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          p.size * 2.5,
        );
        glow.addColorStop(0, `hsla(${p.hue},100%,65%,${alpha * 0.5})`);
        glow.addColorStop(1, `hsla(${p.hue},100%,30%,0)`);
        fc.beginPath();
        fc.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        fc.fillStyle = glow;
        fc.fill();

        // Core bright dot
        fc.beginPath();
        fc.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        fc.fillStyle = `hsla(55,100%,90%,${alpha * 0.7})`;
        fc.fill();
      });

      requestAnimationFrame(drawFlame);
    }

    drawFlame();
  }

  /* ------------------------------------------
     TEMPERATURE COUNTER — counts up to 900
     when the craft section enters viewport
  ------------------------------------------ */
  const tempEl = document.getElementById("tempCounter");
  let tempStarted = false;

  function animateTemp(target, duration) {
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      tempEl.textContent = Math.round(ease * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ------------------------------------------
     INTERSECTION OBSERVER — reveals
  ------------------------------------------ */
  const ioOptions = { threshold: 0.15 };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el = entry.target;

      // Craft text block
      if (el.hasAttribute("data-craft-text")) {
        el.classList.add("visible");
      }

      // Craft visual
      if (el.hasAttribute("data-craft-visual")) {
        el.classList.add("visible");
      }

      // Craft pillars — stagger
      if (el.hasAttribute("data-pillar")) {
        const pillars = document.querySelectorAll("[data-pillar]");
        const idx = Array.from(pillars).indexOf(el);
        setTimeout(() => el.classList.add("visible"), idx * 140);
      }

      // Wine Cellar cards — stagger
      if (el.hasAttribute("data-wine-card")) {
        const cards = document.querySelectorAll("[data-wine-card]");
        const idx = Array.from(cards).indexOf(el);
        setTimeout(() => el.classList.add("visible"), idx * 120);
      }

      // Reserve detail items — stagger
      if (el.hasAttribute("data-reserve-item")) {
        const items = document.querySelectorAll("[data-reserve-item]");
        const idx = Array.from(items).indexOf(el);
        setTimeout(() => el.classList.add("visible"), idx * 120);
      }

      // Temperature counter
      if (el.classList.contains("craft__visual") && !tempStarted) {
        tempStarted = true;
        setTimeout(() => animateTemp(1200, 1800), 400);
      }

      revealObserver.unobserve(el);
    });
  }, ioOptions);

  document
    .querySelectorAll(
      "[data-craft-text], [data-craft-visual], [data-pillar], [data-wine-card], [data-reserve-item]",
    )
    .forEach((el) => revealObserver.observe(el));

  /* ------------------------------------------
     RESERVATION FORM — shimmer button
     + floating label for select/date
  ------------------------------------------ */
  const form = document.getElementById("reserveForm");
  const submitBtn = form ? form.querySelector(".reservation__submit") : null;

  // Shimmer animation on hover
  if (submitBtn) {
    const shimmer = submitBtn.querySelector(".btn-primary__shimmer");
    submitBtn.addEventListener("mouseenter", () => {
      if (!shimmer) return;
      shimmer.style.transition = "none";
      shimmer.style.left = "-75%";
      requestAnimationFrame(() => {
        shimmer.style.transition = "left 0.65s ease";
        shimmer.style.left = "125%";
      });
    });
  }

  // Prevent form default + show success flash
  const formStatus = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector(".reservation__submit .btn-primary__text");
      const original = btn.textContent;
      btn.textContent = "Reservation Requested ✓";
      submitBtn.style.pointerEvents = "none";
      if (formStatus)
        formStatus.textContent =
          "Thank you! We will confirm your reservation within 24 hours.";
      setTimeout(() => {
        btn.textContent = original;
        submitBtn.style.pointerEvents = "";
        if (formStatus) formStatus.textContent = "";
        form.reset();
      }, 3800);
    });
  }

  // Keep select label floated when a value is picked
  const guestSelect = document.getElementById("guests");
  if (guestSelect) {
    guestSelect.addEventListener("change", () => {
      const label = guestSelect.nextElementSibling;
      if (label && label.tagName === "LABEL") {
        label.classList.toggle("always-up", guestSelect.value !== "");
      }
    });
  }

  /* ------------------------------------------
     Wine Cellar CARDS — touch/click flip toggle
  ------------------------------------------ */
  document.querySelectorAll(".wine-cellar__card").forEach((card) => {
    card.addEventListener("click", () => {
      // Only manually flip on non-hover devices
      if (window.matchMedia("(hover: none)").matches) {
        card.classList.toggle("flipped");
      }
    });
  });

  /* ------------------------------------------
     SCROLL-BASED cursor dot (subtle luxury UX)
  ------------------------------------------ */
  const cursor = document.createElement("div");
  cursor.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 9999;
    width: 8px; height: 8px;
    background: var(--secondary);
    border-radius: 50%;
    top: 0; left: 0;
    transform: translate(-50%,-50%);
    transition: transform 0.12s ease, opacity 0.3s ease;
    opacity: 0;
  `;
  document.body.appendChild(cursor);

  const ring = document.createElement("div");
  ring.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 9998;
    width: 36px; height: 36px;
    border: 1px solid rgba(210,178,75,0.55);
    border-radius: 50%;
    top: 0; left: 0;
    transform: translate(-50%,-50%);
    transition: transform 0.22s ease, opacity 0.3s ease, width 0.3s ease, height 0.3s ease;
    opacity: 0;
  `;
  document.body.appendChild(ring);

  let mx = 0,
    my = 0;
  let rx = 0,
    ry = 0;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + "px";
    cursor.style.top = my + "px";
    cursor.style.opacity = "1";
    ring.style.opacity = "1";
  });

  window.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
    ring.style.opacity = "0";
  });

  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + "px";
    ring.style.top = ry + "px";
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Expand ring over clickable elements
  document
    .querySelectorAll("a, button, .cuts__card, .wine-cellar__card")
    .forEach((el) => {
      el.addEventListener("mouseenter", () => {
        ring.style.width = "60px";
        ring.style.height = "60px";
        ring.style.borderColor = "rgba(210,178,75,0.9)";
        cursor.style.transform = "translate(-50%,-50%) scale(2)";
      });
      el.addEventListener("mouseleave", () => {
        ring.style.width = "36px";
        ring.style.height = "36px";
        ring.style.borderColor = "rgba(210,178,75,0.55)";
        cursor.style.transform = "translate(-50%,-50%) scale(1)";
      });
    });
}

/* --------------------------------------
   ABOUT PAGE  scroll-reveal animations
-------------------------------------- */
function initAbout() {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  document
    .querySelectorAll(".about-standards__card, .about-sourcing__pillar")
    .forEach((el, i) => {
      el.style.transitionDelay = i * 0.1 + "s";
      observer.observe(el);
    });

  const revealObs = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          revealObs.unobserve(e.target);
        }
      }),
    { threshold: 0.1 },
  );
  document
    .querySelectorAll("[data-about-reveal]")
    .forEach((el) => revealObs.observe(el));
}

/* --------------------------------------
   COMPONENT LOADER
   Fetches any [data-component] partial and
   injects it in place of the placeholder.
   Dispatches 'componentsReady' when done.
-------------------------------------- */
(async function () {
  const slots = document.querySelectorAll("[data-component]");
  if (!slots.length) {
    window._componentsReady = true;
    document.dispatchEvent(new Event("componentsReady"));
    return;
  }

  await Promise.all(
    Array.from(slots).map(async (el) => {
      try {
        const res = await fetch(el.dataset.component);
        const html = await res.text();
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        el.replaceWith(...tmp.childNodes);
      } catch (err) {
        console.warn(
          "[script.js] Could not load component:",
          el.dataset.component,
        );
      }
    }),
  );

  window._componentsReady = true;
  document.dispatchEvent(new Event("componentsReady"));
})();

/* -- Boot: run after components are injected -- */
document.addEventListener("componentsReady", () => {
  initPage();
  if (document.querySelector("[data-about-reveal], .about-standards__card")) {
    initAbout();
  }
});
