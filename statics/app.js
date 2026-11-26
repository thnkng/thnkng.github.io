/*
 * Thinkng — JavaScript do site (sem dependências além de GSAP e Lucide, ambos em statics/vendor).
 * IDs e URLs externos ficam em statics/config.js; perguntas da autoavaliação em statics/autoavaliacao-dados.js.
 */

const CONFIG = window.THINKNG_CONFIG || {};
const QUIZ_DATA = window.THINKNG_AUTOAVALIACAO || null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Armazenamento local (opcional, sempre em try/catch) ---------- */

const storage = {
  get(key) {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* localStorage indisponível: segue sem salvar */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* idem */
    }
  },
};

/* ---------- Header, menu mobile, navegação ---------- */

const header = document.querySelector("header");
const backToTop = document.querySelector(".back-to-top");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

const closeMobileMenu = () => {
  if (header) header.classList.remove("mobile-menu-open");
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
    if (event.target.closest("a")) closeMobileMenu();
  });
}

const updateHeaderState = () => {
  if (header) header.classList.toggle("scrolled", window.pageYOffset > 50);
  if (backToTop) backToTop.classList.toggle("is-visible", window.pageYOffset > 420);
};

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

const scrollToInitialHash = () => {
  if (!window.location.hash) return;
  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (!target) return;
  const headerOffset = header ? header.getBoundingClientRect().height : 0;
  const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset - 12;
  window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
};

window.addEventListener("load", () => {
  window.requestAnimationFrame(() => {
    scrollToInitialHash();
    window.setTimeout(scrollToInitialHash, 120);
  });
});

const navLinks = document.querySelectorAll("[data-nav-link]");
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
    });
  },
  { root: null, rootMargin: "-20% 0px -70% 0px", threshold: 0 }
);
document.querySelectorAll("section[id]").forEach((section) => navObserver.observe(section));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileMenu();
});

/* ---------- Links de agenda e analytics (vêm do config.js) ---------- */

const isPlaceholder = (value) => !value || /SEU_ID|SEU_USUARIO/.test(value);

document.querySelectorAll("[data-agenda-link]").forEach((link) => {
  if (isPlaceholder(CONFIG.agendaUrl)) {
    // Agenda ainda não configurada: o link leva ao formulário de contato.
    link.removeAttribute("target");
    link.removeAttribute("rel");
    link.setAttribute("href", "#contato");
    return;
  }
  link.setAttribute("href", CONFIG.agendaUrl);
});

if (CONFIG.analytics && CONFIG.analytics.src) {
  const analyticsScript = document.createElement("script");
  analyticsScript.defer = true;
  analyticsScript.src = CONFIG.analytics.src;
  Object.entries(CONFIG.analytics.attrs || {}).forEach(([name, value]) => analyticsScript.setAttribute(name, value));
  document.head.appendChild(analyticsScript);
}

/* ---------- Formulários (Formspree ou serviço equivalente) ---------- */

const formEndpoint = CONFIG.formEndpoint || "";
const formIsConfigured = !isPlaceholder(formEndpoint);
const isLocalPreview = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const contactEmail = CONFIG.email || "hello@thinkng.co";

const setStatus = (form, message, kind) => {
  const status = form.querySelector(".form-status");
  if (!status) return;
  status.innerHTML = message;
  status.dataset.kind = kind || "";
};

const validateForm = (form) => {
  let firstInvalid = null;
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    if (field.type === "hidden" || field.closest(".hp-field")) return;
    const valid = field.checkValidity();
    field.toggleAttribute("aria-invalid", !valid);
    if (!valid && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    const label = form.querySelector(`label[for="${firstInvalid.id}"]`);
    const name = label ? label.textContent.trim() : "o campo";
    const problem = firstInvalid.validity.valueMissing ? "Preencha" : "Confira";
    setStatus(form, `${problem}: ${name}.`, "error");
    firstInvalid.focus();
    return false;
  }
  return true;
};

const sendForm = async (form) => {
  const honeypot = form.querySelector('[name="_gotcha"]');
  if (honeypot && honeypot.value) return { ok: true, spam: true };

  if (!formIsConfigured) {
    if (isLocalPreview) return { ok: true, simulated: true };
    return { ok: false, notConfigured: true };
  }

  const response = await fetch(formEndpoint, {
    method: "POST",
    body: new FormData(form),
    headers: { Accept: "application/json" },
  });
  return { ok: response.ok };
};

const fallbackMessage = `Não conseguimos enviar agora. Escreva para <a href="mailto:${contactEmail}">${contactEmail}</a>.`;

const handleFormSubmit = (form, onSuccess) => {
  if (formIsConfigured) form.setAttribute("action", formEndpoint);
  if (CONFIG.thanksUrl && !form.querySelector('[name="_next"]')) {
    const next = document.createElement("input");
    next.type = "hidden";
    next.name = "_next";
    next.value = CONFIG.thanksUrl;
    form.appendChild(next);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm(form)) return;

    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    setStatus(form, "Enviando…", "");

    try {
      const result = await sendForm(form);
      if (!result.ok) {
        setStatus(form, fallbackMessage, "error");
        return;
      }
      onSuccess(form, result);
    } catch (error) {
      setStatus(form, fallbackMessage, "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
};

const simulatedNote = (result) => (result.simulated ? " <small>(simulação local: o formulário ainda não está configurado)</small>" : "");

/* Contato */
document.querySelectorAll('[data-form="contato"]').forEach((form) => {
  handleFormSubmit(form, (currentForm, result) => {
    currentForm.reset();
    setStatus(currentForm, `Obrigado! Recebemos sua mensagem e respondemos por e-mail.${simulatedNote(result)}`, "success");
  });
});

/* Materiais em troca de e-mail (não é proteção real: o PDF continua público) */
const MATERIAL_EMAIL_KEY = "thinkng-material-email";
const materialForm = document.querySelector('[data-form="material"]');

if (materialForm) {
  const materialInput = materialForm.querySelector('[name="material"]');
  const materialName = materialForm.querySelector("[data-material-name]");
  const emailInput = materialForm.querySelector('[name="email"]');
  const savedEmail = storage.get(MATERIAL_EMAIL_KEY);
  if (savedEmail && emailInput) emailInput.value = savedEmail;

  const materials = CONFIG.materiais || {};

  document.querySelectorAll("[data-material]").forEach((button) => {
    button.setAttribute("aria-controls", "material-form-wrap");
    button.addEventListener("click", () => {
      const key = button.dataset.material;
      const material = materials[key] || { titulo: key };
      materialInput.value = key;
      materialName.textContent = material.titulo;
      setStatus(materialForm, "", "");
      document.querySelectorAll("[data-material]").forEach((item) => item.classList.toggle("is-selected", item === button));
      materialForm.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      if (emailInput) emailInput.focus({ preventScroll: true });
    });
  });

  handleFormSubmit(materialForm, (form, result) => {
    const key = materialInput.value;
    const material = materials[key] || { titulo: key, arquivo: null };
    if (emailInput) storage.set(MATERIAL_EMAIL_KEY, emailInput.value);

    const message = material.arquivo
      ? `Pronto! <a class="mail-link" href="${material.arquivo}" download>Baixar ${material.titulo} (PDF)</a>`
      : `Obrigado! O material ${material.titulo} ainda está sendo finalizado. Enviamos para o seu e-mail assim que estiver pronto.`;
    setStatus(form, message + simulatedNote(result), "success");
  });
}

/* ---------- Autoavaliação de maturidade em IA ---------- */

const QUIZ_KEY = "thinkng-autoavaliacao";
const quizForm = document.getElementById("quiz-form");
const quizQuestions = document.getElementById("quiz-questions");
const quizProgress = document.getElementById("quiz-progress");
const quizError = document.getElementById("quiz-error");
const quizResult = document.getElementById("quiz-result");
const quizRestart = document.getElementById("quiz-restart");
const resultForm = document.querySelector('[data-form="resultado"]');

const computeLevel = (answers) => {
  let total = 0;
  let weights = 0;
  QUIZ_DATA.perguntas.forEach((question) => {
    const option = question.opcoes[answers[question.id]];
    if (!option) return;
    const weight = question.peso || 1;
    total += option.pontos * weight;
    weights += weight;
  });
  const score = weights ? total / weights : 1;
  const level = QUIZ_DATA.niveis.find((item) => score <= item.ate) || QUIZ_DATA.niveis[QUIZ_DATA.niveis.length - 1];
  return { score, level };
};

const readAnswers = () => {
  const answers = {};
  QUIZ_DATA.perguntas.forEach((question) => {
    const checked = quizForm.querySelector(`input[name="${question.id}"]:checked`);
    if (checked) answers[question.id] = Number(checked.value);
  });
  return answers;
};

const updateQuizProgress = () => {
  const answered = Object.keys(readAnswers()).length;
  quizProgress.textContent = `${answered} de ${QUIZ_DATA.perguntas.length} respondidas`;
};

const renderQuiz = () => {
  const saved = (storage.get(QUIZ_KEY) || {}).respostas || {};

  QUIZ_DATA.perguntas.forEach((question, questionIndex) => {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "quiz-question";
    fieldset.id = `pergunta-${question.id}`;

    const legend = document.createElement("legend");
    legend.innerHTML = `<span class="quiz-dimension">${questionIndex + 1}. ${question.dimensao}</span><span class="quiz-text"></span>`;
    legend.querySelector(".quiz-text").textContent = question.texto;
    fieldset.appendChild(legend);

    question.opcoes.forEach((option, optionIndex) => {
      const id = `${question.id}-${optionIndex}`;
      const wrapper = document.createElement("div");
      wrapper.className = "quiz-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = question.id;
      input.id = id;
      input.value = String(optionIndex);
      input.required = true;
      if (saved[question.id] === optionIndex) input.checked = true;

      const label = document.createElement("label");
      label.setAttribute("for", id);
      label.textContent = option.texto;

      wrapper.append(input, label);
      fieldset.appendChild(wrapper);
    });

    quizQuestions.appendChild(fieldset);
  });

  updateQuizProgress();
};

const showQuizResult = (answers) => {
  const { score, level } = computeLevel(answers);

  quizResult.querySelector("[data-result-number]").textContent = level.numero;
  quizResult.querySelector("[data-result-name]").textContent = level.nome;
  quizResult.querySelector("[data-result-summary]").textContent = level.resumo;
  quizResult.querySelector("[data-result-next]").textContent = level.proximoPasso;
  quizResult.querySelectorAll(".quiz-scale span").forEach((bar, index) => bar.classList.toggle("is-on", index < level.numero));

  if (resultForm) {
    const lines = QUIZ_DATA.perguntas.map((question) => {
      const option = question.opcoes[answers[question.id]];
      return `${question.texto} — ${option ? option.texto : "sem resposta"}`;
    });
    resultForm.querySelector('[name="nivel"]').value = `${level.numero} - ${level.nome}`;
    resultForm.querySelector('[name="pontuacao"]').value = score.toFixed(2);
    resultForm.querySelector('[name="respostas"]').value = lines.join("\n");
    setStatus(resultForm, "", "");
  }

  quizForm.hidden = true;
  quizResult.hidden = false;
  quizResult.focus({ preventScroll: true });
  quizResult.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
};

if (quizForm && quizQuestions && QUIZ_DATA) {
  renderQuiz();

  quizForm.addEventListener("change", () => {
    updateQuizProgress();
    quizError.textContent = "";
    storage.set(QUIZ_KEY, { respostas: readAnswers() });
  });

  quizForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = readAnswers();
    const missing = QUIZ_DATA.perguntas.filter((question) => answers[question.id] === undefined);

    quizForm.querySelectorAll(".quiz-question").forEach((fieldset) => fieldset.classList.remove("is-missing"));

    if (missing.length) {
      missing.forEach((question) => document.getElementById(`pergunta-${question.id}`).classList.add("is-missing"));
      quizError.textContent =
        missing.length === 1 ? "Falta responder 1 pergunta." : `Faltam responder ${missing.length} perguntas.`;
      const firstMissing = document.getElementById(`pergunta-${missing[0].id}`);
      firstMissing.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      firstMissing.querySelector("input").focus({ preventScroll: true });
      return;
    }

    showQuizResult(answers);
  });

  if (quizRestart) {
    quizRestart.addEventListener("click", () => {
      storage.remove(QUIZ_KEY);
      quizForm.reset();
      quizResult.hidden = true;
      quizForm.hidden = false;
      updateQuizProgress();
      const firstInput = quizForm.querySelector("input");
      quizForm.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      if (firstInput) firstInput.focus({ preventScroll: true });
    });
  }

  if (resultForm) {
    handleFormSubmit(resultForm, (form, result) => {
      setStatus(form, `Enviado! O resultado vai para o seu e-mail.${simulatedNote(result)}`, "success");
    });
  }
} else if (quizForm) {
  quizForm.hidden = true;
}

/* ---------- Ícones ---------- */

if (window.lucide) {
  lucide.createIcons();
}

/* ---------- Animações de entrada ---------- */

const animatedElements = document.querySelectorAll(
  [".hero-copy > *", ".signal-panel", ".section-heading", ".info-card", ".level-list > li", ".split-block", ".contact-card"].join(", ")
);

const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

if (hasGsap && !reducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.set(animatedElements, { autoAlpha: 0, y: 22 });
  gsap.set(".signal-panel", { y: 28, rotateX: -2, transformPerspective: 900 });
  gsap.set(".hero-canvas", { autoAlpha: 0 });

  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .to(".hero-canvas", { autoAlpha: 0.75, duration: 0.8 }, 0)
    .to(".hero-copy > *", { autoAlpha: 1, y: 0, duration: 0.78, stagger: 0.08 }, 0.08)
    .to(".signal-panel", { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.9 }, 0.22);

  gsap.utils.toArray(animatedElements).forEach((element) => {
    if (element.closest(".hero-section")) return;
    gsap.to(element, {
      autoAlpha: 1,
      y: 0,
      duration: 0.65,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 90%", once: true },
    });
  });
}

/* ---------- Canvas do hero ---------- */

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
      color: index % 5 === 0 ? "#fb1a48" : "#f5f0e8",
    }));
  };

  const drawGrid = () => {
    ctx.strokeStyle = "rgba(245, 240, 232, 0.04)";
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
        const distance = Math.hypot(other.x - node.x, other.y - node.y);
        if (distance < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(245, 240, 232, ${0.1 - distance / 1500})`;
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.fillStyle = node.color;
      ctx.globalAlpha = node.color === "#f5f0e8" ? 0.3 : 0.75;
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
