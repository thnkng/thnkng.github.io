const header = document.querySelector("header");
const backToTop = document.querySelector(".back-to-top");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const isProductPage = document.body.classList.contains("product-page");
const productScroller =
  isProductPage && window.matchMedia("(min-width: 761px)").matches
    ? document.querySelector(".product-page main")
    : null;

const closeMobileMenu = () => {
  if (header) {
    header.classList.remove("mobile-menu-open");
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute("aria-label", "Abrir menu");
  }
};

if (header && mobileMenuToggle && primaryNavigation) {
  mobileMenuToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("mobile-menu-open");
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  });

  primaryNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMobileMenu();
    }
  });
}

const updateHeaderState = () => {
  if (header) {
    const scrollOffset = productScroller ? productScroller.scrollLeft : window.pageYOffset;

    if (scrollOffset > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }
};

const createProductScrollHint = () => {
  if (!productScroller) return null;

  const hint = document.createElement("button");
  hint.type = "button";
  hint.className = "product-scroll-hint";
  hint.setAttribute("aria-label", "Rolar para a próxima seção");
  hint.innerHTML = '<span>Role para explorar</span><i data-lucide="move-right"></i>';

  hint.addEventListener("click", () => {
    productScroller.scrollBy({ left: window.innerWidth, behavior: "smooth" });
  });

  document.body.appendChild(hint);

  if (window.lucide) {
    lucide.createIcons();
  }

  return hint;
};

const productScrollHint = createProductScrollHint();

const scrollToInitialHash = () => {
  if (isProductPage || !window.location.hash) return;

  const targetId = decodeURIComponent(window.location.hash.slice(1));
  const target = document.getElementById(targetId);
  if (!target) return;

  const headerOffset = header ? header.getBoundingClientRect().height : 0;
  const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset - 12;

  window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
};

window.addEventListener("scroll", () => {
  updateHeaderState();

  if (backToTop) {
    backToTop.classList.toggle("is-visible", window.pageYOffset > 420);
  }
});

if (productScroller) {
  let wheelFrame = 0;
  let pendingWheel = 0;

  const scrollProductHorizontally = (event) => {
    const dominantDelta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (!dominantDelta) return;

    event.preventDefault();
    event.stopPropagation();

    const modeMultiplier = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerWidth : 1;
    pendingWheel += dominantDelta * modeMultiplier;

    if (wheelFrame) return;

    wheelFrame = window.requestAnimationFrame(() => {
      productScroller.scrollBy({ left: pendingWheel, top: 0, behavior: "auto" });
      pendingWheel = 0;
      wheelFrame = 0;
    });
  };

  document.addEventListener("wheel", scrollProductHorizontally, { passive: false, capture: true });

  const updateProductParallax = () => {
    const progress = productScroller.scrollLeft / Math.max(1, productScroller.scrollWidth - productScroller.clientWidth);
    document.documentElement.style.setProperty("--product-scroll", progress.toFixed(4));

    if (productScrollHint) {
      productScrollHint.classList.toggle("is-hidden", progress > 0.82);
    }

    productScroller.querySelectorAll("section").forEach((section) => {
      const sectionProgress = (section.offsetLeft - productScroller.scrollLeft) / Math.max(1, productScroller.clientWidth);
      section.style.setProperty("--section-parallax", sectionProgress.toFixed(4));
    });
  };

  productScroller.addEventListener("scroll", () => {
    updateHeaderState();
    updateProductParallax();
  });

  window.addEventListener("pointermove", (event) => {
    const x = (event.clientX / window.innerWidth - 0.5).toFixed(4);
    const y = (event.clientY / window.innerHeight - 0.5).toFixed(4);

    document.documentElement.style.setProperty("--pointer-x", x);
    document.documentElement.style.setProperty("--pointer-y", y);
  });

  updateProductParallax();
}

window.addEventListener("load", () => {
  window.requestAnimationFrame(() => {
    scrollToInitialHash();
    window.setTimeout(scrollToInitialHash, 120);
  });
});

const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll("[data-nav-link]");

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    });
  },
  {
    root: null,
    rootMargin: "-20% 0px -70% 0px",
    threshold: 0,
  }
);

sections.forEach((section) => navObserver.observe(section));

document.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    document.body.classList.add("user-is-tabbing");
  }

  if (event.key === "Escape") {
    closeMobileMenu();
  }

  if (productScroller && ["ArrowRight", "PageDown", "ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    const direction = event.key === "ArrowLeft" || event.key === "PageUp" ? -1 : 1;
    productScroller.scrollBy({ left: direction * window.innerWidth, behavior: "smooth" });
  }
});

document.addEventListener("mousedown", () => {
  document.body.classList.remove("user-is-tabbing");
});

if (window.lucide) {
  lucide.createIcons();
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const initSynapsisLightning = () => {
  const hero = document.querySelector(".product-synapsis .product-detail-hero");
  if (!hero || reducedMotion) return;

  const canvas = document.createElement("canvas");
  canvas.className = "synapsis-lightning-canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let nodes = [];
  let bolts = [];
  let lastStrike = 0;
  let nextStrikeDelay = 260;

  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const resizeLightningCanvas = () => {
    const dpr = window.devicePixelRatio || 1;
    width = hero.clientWidth;
    height = hero.clientHeight;

    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodeCount = Math.max(16, Math.min(34, Math.floor(width / 48)));
    nodes = Array.from({ length: nodeCount }, () => ({
      x: randomBetween(width * 0.04, width * 0.96),
      y: randomBetween(height * 0.08, height * 0.92),
      r: randomBetween(1.1, 2.5),
      pulse: randomBetween(0, Math.PI * 2),
    }));
  };

  const makeLightningPath = (startX, startY, angle, steps, stepMin, stepMax, jitter) => {
    const segments = [];
    let x = startX;
    let y = startY;
    let direction = angle;

    for (let index = 0; index < steps; index += 1) {
      direction += randomBetween(-jitter, jitter);
      const distance = randomBetween(stepMin, stepMax);
      const nextX = clamp(x + Math.cos(direction) * distance, 8, width - 8);
      const nextY = clamp(y + Math.sin(direction) * distance, 8, height - 8);

      segments.push({ x1: x, y1: y, x2: nextX, y2: nextY, branch: false });

      if (Math.random() > 0.66 && index > 1) {
        let branchX = x;
        let branchY = y;
        let branchDirection = direction + randomBetween(-1.35, 1.35);
        const branchSteps = 2 + Math.floor(Math.random() * 3);

        for (let branchIndex = 0; branchIndex < branchSteps; branchIndex += 1) {
          branchDirection += randomBetween(-0.62, 0.62);
          const branchDistance = randomBetween(14, 42);
          const branchNextX = clamp(branchX + Math.cos(branchDirection) * branchDistance, 8, width - 8);
          const branchNextY = clamp(branchY + Math.sin(branchDirection) * branchDistance, 8, height - 8);
          segments.push({ x1: branchX, y1: branchY, x2: branchNextX, y2: branchNextY, branch: true });
          branchX = branchNextX;
          branchY = branchNextY;
        }
      }

      x = nextX;
      y = nextY;
    }

    return segments;
  };

  const createBolt = () => {
    const node = nodes[Math.floor(Math.random() * nodes.length)] || { x: width / 2, y: height / 2 };
    const angle = randomBetween(-Math.PI, Math.PI);
    const steps = 5 + Math.floor(Math.random() * 7);
    const segments = makeLightningPath(node.x, node.y, angle, steps, 24, 76, 0.86);

    bolts.push({
      segments,
      life: 1,
      decay: randomBetween(0.032, 0.055),
      width: randomBetween(1.1, 2.2),
      flash: Math.random() > 0.58,
    });
  };

  const drawBolt = (bolt) => {
    const alpha = Math.max(0, bolt.life);
    const coreAlpha = Math.min(0.95, alpha + 0.2);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(177, 76, 255, 0.82)";
    ctx.shadowBlur = bolt.flash ? 22 * alpha : 13 * alpha;

    ctx.beginPath();
    bolt.segments.forEach((segment) => {
      ctx.moveTo(segment.x1, segment.y1);
      ctx.lineTo(segment.x2, segment.y2);
    });
    ctx.strokeStyle = `rgba(177, 76, 255, ${0.34 * alpha})`;
    ctx.lineWidth = bolt.width * 4.2;
    ctx.stroke();

    ctx.shadowBlur = 5 * alpha;
    ctx.beginPath();
    bolt.segments.forEach((segment) => {
      ctx.moveTo(segment.x1, segment.y1);
      ctx.lineTo(segment.x2, segment.y2);
    });
    ctx.strokeStyle = `rgba(247, 236, 255, ${coreAlpha})`;
    ctx.lineWidth = bolt.width;
    ctx.stroke();

    ctx.beginPath();
    bolt.segments
      .filter((segment) => segment.branch)
      .forEach((segment) => {
        ctx.moveTo(segment.x1, segment.y1);
        ctx.lineTo(segment.x2, segment.y2);
      });
    ctx.strokeStyle = `rgba(210, 160, 255, ${0.62 * alpha})`;
    ctx.lineWidth = Math.max(0.65, bolt.width * 0.62);
    ctx.stroke();
    ctx.restore();
  };

  const drawNodes = (time) => {
    nodes.forEach((node, index) => {
      const pulse = 0.5 + Math.sin(time * 0.003 + node.pulse) * 0.5;
      const alpha = 0.13 + pulse * 0.18;

      ctx.beginPath();
      ctx.fillStyle = `rgba(177, 76, 255, ${alpha})`;
      ctx.arc(node.x, node.y, node.r + (index % 3 === 0 ? pulse * 1.7 : 0), 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const renderLightning = (time) => {
    ctx.clearRect(0, 0, width, height);
    drawNodes(time);

    if (time - lastStrike > nextStrikeDelay) {
      const burstCount = Math.random() > 0.72 ? 2 + Math.floor(Math.random() * 2) : 1;
      for (let index = 0; index < burstCount; index += 1) {
        createBolt();
      }

      lastStrike = time;
      nextStrikeDelay = randomBetween(240, 720);
    }

    bolts.forEach((bolt) => {
      drawBolt(bolt);
      bolt.life -= bolt.decay;
    });
    bolts = bolts.filter((bolt) => bolt.life > 0);

    window.requestAnimationFrame(renderLightning);
  };

  resizeLightningCanvas();
  window.requestAnimationFrame(renderLightning);
  window.addEventListener("resize", resizeLightningCanvas);
};

initSynapsisLightning();

const animatedElements = document.querySelectorAll(
  [
    ".hero-copy > *",
    ".product-detail-copy > *",
    ".signal-panel",
    ".product-detail-panel",
    ".section-heading",
    ".compact-card",
    ".product-detail-card",
    ".product-detail-card i",
    ".product-detail-list > *",
    ".process-card",
    ".product-layer > *",
    ".product-switcher",
    ".product-card",
    ".offer-row",
    ".case-card",
    ".about-copy > *",
    ".metric-row > *",
    ".expertise-grid > *",
    ".no-list > *",
    ".contact-card",
  ].join(", ")
);

animatedElements.forEach((element, index) => {
  element.classList.add("animate-on-scroll");
  element.style.setProperty("--stagger-delay", `${(index % 5) * 55}ms`);
});

const hasGsap = Boolean(window.gsap);
const hasScrollTrigger = Boolean(window.ScrollTrigger);

if (hasGsap && hasScrollTrigger && !reducedMotion) {
  gsap.registerPlugin(ScrollTrigger);

  if (isProductPage && productScroller) {
    gsap.set(animatedElements, { autoAlpha: 1 });
    gsap.from(".product-detail-copy > *", { autoAlpha: 0, x: -34, duration: 0.8, stagger: 0.08, ease: "power3.out" });
    gsap.from(".product-detail-panel", {
      autoAlpha: 0,
      x: 42,
      rotateY: -4,
      duration: 0.9,
      ease: "power3.out",
      onComplete: () => gsap.set(".product-detail-panel", { clearProps: "transform" }),
    });

    const productRevealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          gsap.fromTo(
            entry.target,
            { autoAlpha: 0, x: 58, scale: 0.97 },
            { autoAlpha: 1, x: 0, scale: 1, duration: 0.78, ease: "power3.out" }
          );
          observer.unobserve(entry.target);
        });
      },
      {
        root: productScroller,
        rootMargin: "0px -18% 0px -18%",
        threshold: 0.22,
      }
    );

    document
      .querySelectorAll(".product-detail-section .section-heading, .product-detail-card, .product-detail-cta .section-heading")
      .forEach((element) => productRevealObserver.observe(element));
  } else {
    gsap.set(animatedElements, { autoAlpha: 0, y: 22 });
    gsap.set(".signal-panel, .product-detail-panel", { y: 28, rotateX: -2, transformPerspective: 900 });
    gsap.set(".product-detail-card", { y: 24, scale: 0.98 });
    gsap.set(".hero-canvas", { autoAlpha: 0 });

    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .to(".hero-canvas", { autoAlpha: 0.75, duration: 0.8 }, 0)
      .to(".hero-copy > *, .product-detail-copy > *", { autoAlpha: 1, y: 0, duration: 0.78, stagger: 0.08 }, 0.08)
      .to(".signal-panel, .product-detail-panel", { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.9 }, 0.22);

    const revealGroups = [
      ".section-heading",
      ".compact-card",
      ".product-detail-card",
      ".product-detail-card i",
      ".product-detail-list > *",
      ".process-card",
      ".product-layer > *",
      ".product-switcher",
      ".product-card",
      ".offer-row",
      ".case-card",
      ".about-copy > *",
      ".expertise-grid > *",
      ".no-list > *",
      ".contact-card",
    ];

    revealGroups.forEach((selector) => {
      gsap.utils.toArray(selector).forEach((element) => {
        if (element.closest(".hero-section")) return;

        gsap.to(element, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 86%",
            once: true,
          },
        });
      });
    });

    gsap.to(".hero-copy", {
      y: -18,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(".signal-panel", {
      y: 22,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(".product-detail-copy", {
      y: -24,
      ease: "none",
      scrollTrigger: {
        trigger: ".product-detail-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(".product-detail-panel", {
      y: 28,
      ease: "none",
      scrollTrigger: {
        trigger: ".product-detail-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    },
    {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.12,
    }
  );

  animatedElements.forEach((element) => revealObserver.observe(element));
}

const productModeButtons = document.querySelectorAll("[data-product-mode]");

productModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    productModeButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    if (hasGsap && !reducedMotion) {
      gsap.fromTo(
        ".product-card",
        { y: 10, autoAlpha: 0.82 },
        { y: 0, autoAlpha: 1, duration: 0.38, ease: "power2.out", stagger: 0.035 }
      );
    }
  });
});

const heroCanvas = document.getElementById("hero-canvas");

if (heroCanvas && !reducedMotion) {
  const ctx = heroCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let nodes = [];

  const resizeCanvas = () => {
    const section = heroCanvas.closest(".hero-section");
    if (!section) return;

    width = section.clientWidth;
    height = section.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    heroCanvas.width = width * dpr;
    heroCanvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(24, Math.min(52, Math.floor(width / 34)));
    nodes = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      color: index % 5 === 0 ? "#ff006e" : index % 3 === 0 ? "#0b5fff" : "#111111",
    }));
  };

  const drawGrid = () => {
    ctx.strokeStyle = "rgba(17, 17, 17, 0.055)";
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);
    drawGrid();

    nodes.forEach((node, index) => {
      node.x += node.vx;
      node.y += node.vy;

      if (node.x < -10) node.x = width + 10;
      if (node.x > width + 10) node.x = -10;
      if (node.y < -10) node.y = height + 10;
      if (node.y > height + 10) node.y = -10;

      for (let j = index + 1; j < nodes.length; j += 1) {
        const other = nodes[j];
        const dx = other.x - node.x;
        const dy = other.y - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(17, 17, 17, ${0.11 - distance / 1500})`;
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.fillStyle = node.color;
      ctx.globalAlpha = node.color === "#111111" ? 0.28 : 0.68;
      ctx.arc(node.x, node.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    window.requestAnimationFrame(render);
  };

  resizeCanvas();
  render();
  window.addEventListener("resize", resizeCanvas);
}
