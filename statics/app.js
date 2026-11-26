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

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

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

/* E-mail corporativo: recusa domínios de e-mail pessoal (lista no config.js).
   É uma barreira só no navegador; quem quiser pode contornar. */
const blockedDomains = new Set((CONFIG.dominiosBloqueados || []).map((domain) => domain.toLowerCase()));
const personalEmailMessage = "Use seu e-mail corporativo. E-mails pessoais (como Gmail, Hotmail ou Outlook) não são aceitos.";

const isPersonalEmail = (value) => {
  const domain = String(value).trim().toLowerCase().split("@")[1] || "";
  return blockedDomains.has(domain);
};

const validateForm = (form) => {
  let firstInvalid = null;
  let message = "";
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    if (field.type === "hidden" || field.closest(".hp-field")) return;
    let valid = field.checkValidity();
    let fieldMessage = "";
    if (valid && field.type === "email" && isPersonalEmail(field.value)) {
      valid = false;
      fieldMessage = personalEmailMessage;
    }
    field.toggleAttribute("aria-invalid", !valid);
    if (!valid && !firstInvalid) {
      firstInvalid = field;
      message = fieldMessage;
    }
  });
  if (firstInvalid) {
    if (!message) {
      const label = form.querySelector(`label[for="${firstInvalid.id}"]`);
      const name = label ? label.textContent.trim() : "o campo";
      message = `${firstInvalid.validity.valueMissing ? "Preencha" : "Confira"}: ${name}.`;
    }
    setStatus(form, message, "error");
    firstInvalid.focus();
    return false;
  }
  return true;
};

// Aviso já ao sair do campo, antes de enviar.
document.querySelectorAll('form[data-form] input[type="email"]').forEach((input) => {
  input.addEventListener("blur", () => {
    const form = input.form;
    if (input.value && isPersonalEmail(input.value)) {
      input.setAttribute("aria-invalid", "");
      setStatus(form, personalEmailMessage, "error");
    } else if (input.hasAttribute("aria-invalid") && input.checkValidity()) {
      input.removeAttribute("aria-invalid");
      setStatus(form, "", "");
    }
  });
});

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

/* Materiais em troca de e-mail: a pessoa marca vários e libera todos de uma vez.
   (Não é proteção real: os PDFs continuam públicos.) */
const MATERIAL_EMAIL_KEY = "thinkng-material-email";
const materialForm = document.querySelector('[data-form="material"]');

if (materialForm) {
  const materials = CONFIG.materiais || {};
  const options = [...document.querySelectorAll("[data-material-option]")];
  const hiddenField = materialForm.querySelector('[name="materiais"]');
  const summary = materialForm.querySelector("[data-material-summary]");
  const selectAll = materialForm.querySelector("[data-material-all]");
  const emailInput = materialForm.querySelector('[name="email"]');
  const savedEmail = storage.get(MATERIAL_EMAIL_KEY);
  if (savedEmail && emailInput) emailInput.value = savedEmail;

  const titleOf = (key) => (materials[key] || {}).titulo || key;
  const selectedKeys = () => options.filter((option) => option.checked).map((option) => option.value);

  const updateSelection = () => {
    const keys = selectedKeys();
    hiddenField.value = keys.join(", ");
    options.forEach((option) => option.closest(".material-card").classList.toggle("is-selected", option.checked));

    if (!keys.length) {
      summary.textContent = "Nenhum material marcado.";
    } else {
      const label = keys.length === 1 ? "1 material marcado" : `${keys.length} materiais marcados`;
      summary.innerHTML = `${label}: <strong>${keys.map((key) => escapeHtml(titleOf(key))).join(", ")}</strong>`;
    }

    const allChecked = keys.length === options.length;
    selectAll.textContent = allChecked ? "Desmarcar todos" : "Marcar todos";
  };

  options.forEach((option) => option.addEventListener("change", () => {
    updateSelection();
    setStatus(materialForm, "", "");
  }));

  selectAll.addEventListener("click", () => {
    const check = selectedKeys().length !== options.length;
    options.forEach((option) => {
      option.checked = check;
    });
    updateSelection();
  });

  // Nenhum marcado: impede o envio e explica.
  materialForm.addEventListener(
    "submit",
    (event) => {
      if (selectedKeys().length) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setStatus(materialForm, "Marque pelo menos um material acima.", "error");
      if (options[0]) options[0].focus();
    },
    true
  );

  const downloadAll = (files) => {
    // Os navegadores podem pedir permissão para baixar vários arquivos de uma vez.
    files.forEach((file, index) => {
      window.setTimeout(() => {
        const link = document.createElement("a");
        link.href = file;
        link.download = "";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }, index * 400);
    });
  };

  handleFormSubmit(materialForm, (form, result) => {
    if (emailInput) storage.set(MATERIAL_EMAIL_KEY, emailInput.value);

    const keys = selectedKeys();
    const ready = keys.filter((key) => (materials[key] || {}).arquivo);
    const pending = keys.filter((key) => !(materials[key] || {}).arquivo);

    let html = "<div class=\"material-result\">";
    if (ready.length) {
      html += `<p>Pronto! ${ready.length === 1 ? "Seu material está liberado:" : "Seus materiais estão liberados:"}</p><ul class="material-links">`;
      ready.forEach((key) => {
        html += `<li><a class="mail-link" href="${materials[key].arquivo}" download>Baixar ${escapeHtml(titleOf(key))} (PDF)</a></li>`;
      });
      html += "</ul>";
      if (ready.length > 1) {
        html += '<button type="button" class="btn btn-secondary btn-small" data-download-all>Baixar todos</button>';
      }
    }
    if (pending.length) {
      const names = pending.map((key) => escapeHtml(titleOf(key))).join(", ");
      html += `<p>${pending.length === 1 ? "Este material ainda está" : "Estes materiais ainda estão"} sendo finalizado${pending.length === 1 ? "" : "s"}: <strong>${names}</strong>. Enviamos para o seu e-mail assim que estiver${pending.length === 1 ? "" : "em"} pronto${pending.length === 1 ? "" : "s"}.</p>`;
    }
    html += `${simulatedNote(result)}</div>`;
    setStatus(form, html, "success");

    const allButton = form.querySelector("[data-download-all]");
    if (allButton) allButton.addEventListener("click", () => downloadAll(ready.map((key) => materials[key].arquivo)));
  });

  updateSelection();
}

/* ---------- Autoavaliação de maturidade em IA ---------- */

const QUIZ_KEY = "thinkng-autoavaliacao";
const assess = document.getElementById("assess");
const resultForm = document.querySelector('[data-form="resultado"]');

const refreshIcons = () => {
  if (window.lucide) lucide.createIcons();
};


const formatScore = (value) => value.toFixed(1).replace(".", ",");

/* Nota média ponderada (1 a 5) no geral e por dimensão. */
const computeResult = (answers) => {
  const byDimension = {};
  let total = 0;
  let weights = 0;

  QUIZ_DATA.perguntas.forEach((question) => {
    const option = question.opcoes[answers[question.id]];
    if (!option) return;
    const weight = question.peso || 1;
    total += option.pontos * weight;
    weights += weight;

    const dimension = byDimension[question.dimensao] || { total: 0, weights: 0 };
    dimension.total += option.pontos * weight;
    dimension.weights += weight;
    byDimension[question.dimensao] = dimension;
  });

  const score = weights ? total / weights : 1;
  const level = QUIZ_DATA.niveis.find((item) => score <= item.ate) || QUIZ_DATA.niveis[QUIZ_DATA.niveis.length - 1];
  const dimensions = Object.entries(byDimension).map(([name, data]) => ({ name, score: data.total / data.weights }));
  const ordered = [...dimensions].sort((a, b) => b.score - a.score);

  return { score, level, dimensions, strongest: ordered[0], weakest: ordered[ordered.length - 1] };
};

if (assess && QUIZ_DATA) {
  assess.hidden = false;

  const steps = {
    intro: assess.querySelector('[data-assess-step="intro"]'),
    quiz: assess.querySelector('[data-assess-step="quiz"]'),
    result: assess.querySelector('[data-assess-step="result"]'),
  };
  const questions = QUIZ_DATA.perguntas;
  const dimensionsInfo = QUIZ_DATA.dimensoes || {};
  const optionsBox = assess.querySelector("[data-assess-options]");
  const questionText = assess.querySelector("[data-assess-question]");
  const nextButton = assess.querySelector("[data-assess-next]");
  const nextLabel = assess.querySelector("[data-assess-next-label]");
  const backButton = assess.querySelector("[data-assess-back]");
  const bar = assess.querySelector("[data-assess-bar]");
  const startLabel = assess.querySelector("[data-assess-start-label]");

  let answers = (storage.get(QUIZ_KEY) || {}).respostas || {};
  let current = 0;
  let advanceTimer = 0;

  const save = () => storage.set(QUIZ_KEY, { respostas: answers });

  const showStep = (name) => {
    Object.entries(steps).forEach(([key, element]) => {
      element.hidden = key !== name;
    });
    assess.dataset.step = name;
  };

  const scrollToAssess = () => {
    const headerOffset = header ? header.getBoundingClientRect().height : 0;
    const top = assess.getBoundingClientRect().top + window.pageYOffset - headerOffset - 24;
    if (Math.abs(window.pageYOffset - top) > 40) {
      window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  /* Abertura: lista das dimensões */
  const dimensionsList = assess.querySelector("[data-assess-dimensions]");
  const dimensionNames = [...new Set(questions.map((question) => question.dimensao))];
  dimensionsList.innerHTML = dimensionNames
    .map((name) => {
      const count = questions.filter((question) => question.dimensao === name).length;
      const icon = (dimensionsInfo[name] || {}).icone || "circle";
      return `<li><i data-lucide="${icon}" aria-hidden="true"></i><span>${escapeHtml(name)}</span><small>${count} ${count === 1 ? "pergunta" : "perguntas"}</small></li>`;
    })
    .join("");

  const answeredCount = () => questions.filter((question) => answers[question.id] !== undefined).length;

  const updateStartLabel = () => {
    const answered = answeredCount();
    startLabel.textContent = answered > 0 && answered < questions.length ? "Continuar de onde parei" : "Começar a avaliação";
  };

  /* Uma pergunta */
  const renderQuestion = (focusQuestion) => {
    const question = questions[current];
    const info = dimensionsInfo[question.dimensao] || {};

    assess.querySelector("[data-assess-current]").textContent = current + 1;
    assess.querySelector("[data-assess-total]").textContent = questions.length;
    assess.querySelector(".assess-chip").innerHTML = `<i data-lucide="${info.icone || "circle"}" aria-hidden="true"></i><span>${escapeHtml(question.dimensao)}</span>`;
    bar.style.width = `${((current + (answers[question.id] !== undefined ? 1 : 0)) / questions.length) * 100}%`;
    questionText.textContent = question.texto;

    optionsBox.innerHTML = question.opcoes
      .map((option, index) => {
        const id = `${question.id}-${index}`;
        const checked = answers[question.id] === index ? " checked" : "";
        return `<div class="assess-option">
            <input type="radio" name="assess-answer" id="${id}" value="${index}"${checked}>
            <label for="${id}"><span class="assess-key" aria-hidden="true">${index + 1}</span><span>${escapeHtml(option.texto)}</span></label>
          </div>`;
      })
      .join("");

    const isLast = current === questions.length - 1;
    nextLabel.textContent = isLast ? "Ver meu resultado" : "Próxima";
    nextButton.disabled = answers[question.id] === undefined;
    backButton.disabled = false;

    refreshIcons();
    if (focusQuestion) questionText.focus({ preventScroll: true });
  };

  const goTo = (index) => {
    window.clearTimeout(advanceTimer);
    current = Math.max(0, Math.min(questions.length - 1, index));
    assess.classList.remove("is-entering");
    void assess.offsetWidth;
    assess.classList.add("is-entering");
    renderQuestion(true);
  };

  const firstUnanswered = () => {
    const index = questions.findIndex((question) => answers[question.id] === undefined);
    return index === -1 ? 0 : index;
  };

  const choose = (index, fromPointer) => {
    const question = questions[current];
    answers[question.id] = index;
    save();
    const input = optionsBox.querySelector(`input[value="${index}"]`);
    if (input) input.checked = true;
    nextButton.disabled = false;
    bar.style.width = `${((current + 1) / questions.length) * 100}%`;

    // Com mouse ou toque, avança sozinho; pelo teclado, a pessoa confirma com Enter.
    if (fromPointer && current < questions.length - 1) {
      window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(() => goTo(current + 1), reducedMotion ? 0 : 320);
    }
  };

  optionsBox.addEventListener("change", (event) => {
    if (event.target.name === "assess-answer") choose(Number(event.target.value), false);
  });

  optionsBox.addEventListener("click", (event) => {
    const label = event.target.closest("label");
    if (!label || event.detail === 0) return;
    const input = document.getElementById(label.getAttribute("for"));
    if (input) choose(Number(input.value), true);
  });

  steps.quiz.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const number = Number(event.key);
    const question = questions[current];
    if (number >= 1 && number <= question.opcoes.length) {
      event.preventDefault();
      choose(number - 1, false);
      const input = optionsBox.querySelector(`input[value="${number - 1}"]`);
      if (input) input.focus();
    }
  });

  steps.quiz.addEventListener("submit", (event) => {
    event.preventDefault();
    if (answers[questions[current].id] === undefined) return;
    if (current < questions.length - 1) {
      goTo(current + 1);
      return;
    }
    const missing = firstUnanswered();
    if (answers[questions[missing].id] === undefined) {
      goTo(missing);
      return;
    }
    showResult();
  });

  backButton.addEventListener("click", () => {
    if (current === 0) {
      showStep("intro");
      updateStartLabel();
      assess.querySelector("[data-assess-start]").focus();
      return;
    }
    goTo(current - 1);
  });

  assess.querySelector("[data-assess-start]").addEventListener("click", () => {
    showStep("quiz");
    goTo(answeredCount() === questions.length ? 0 : firstUnanswered());
    scrollToAssess();
  });

  /* Resultado */
  const showResult = () => {
    const result = computeResult(answers);
    const { level } = result;
    const panel = steps.result;

    panel.querySelector("[data-result-number]").textContent = level.numero;
    panel.querySelector("[data-result-name]").textContent = level.nome;
    panel.querySelector("[data-result-score]").textContent = formatScore(result.score);
    panel.querySelector("[data-result-summary]").textContent = level.resumo;
    panel.querySelector("[data-result-next]").textContent = level.proximoPasso;
    panel.querySelector("[data-result-strong]").textContent = `${result.strongest.name} (${formatScore(result.strongest.score)})`;
    panel.querySelector("[data-result-weak]").textContent = `${result.weakest.name} (${formatScore(result.weakest.score)})`;
    panel.querySelector("[data-result-reco]").textContent = (dimensionsInfo[result.weakest.name] || {}).recomendacao || "";

    panel.querySelector("[data-assess-levels]").innerHTML = QUIZ_DATA.niveis
      .map(
        (item) =>
          `<li class="${item.numero === level.numero ? "is-current" : item.numero < level.numero ? "is-past" : ""}"${
            item.numero === level.numero ? ' aria-current="step"' : ""
          }><span>${item.numero}</span>${escapeHtml(item.nome)}</li>`
      )
      .join("");

    panel.querySelector("[data-assess-bars]").innerHTML = result.dimensions
      .map((dimension) => {
        const icon = (dimensionsInfo[dimension.name] || {}).icone || "circle";
        const percent = ((dimension.score - 1) / 4) * 100;
        return `<li>
            <span class="assess-bar-label"><i data-lucide="${icon}" aria-hidden="true"></i>${escapeHtml(dimension.name)}</span>
            <span class="assess-bar-track" aria-hidden="true"><span class="assess-bar-fill" style="--value:${percent.toFixed(1)}%"></span></span>
            <span class="assess-bar-score">${formatScore(dimension.score)}</span>
          </li>`;
      })
      .join("");

    const gauge = panel.querySelector("[data-assess-gauge]");
    gauge.style.setProperty("--value", (((result.score - 1) / 4) * 100).toFixed(1));

    if (resultForm) {
      const lines = questions.map((question) => {
        const option = question.opcoes[answers[question.id]];
        return `[${question.dimensao}] ${question.texto} — ${option ? option.texto : "sem resposta"}`;
      });
      const dimensionLines = result.dimensions.map((dimension) => `${dimension.name}: ${formatScore(dimension.score)}`);
      resultForm.querySelector('[name="nivel"]').value = `${level.numero} - ${level.nome}`;
      resultForm.querySelector('[name="pontuacao"]').value = `${formatScore(result.score)} (${dimensionLines.join("; ")})`;
      resultForm.querySelector('[name="respostas"]').value = lines.join("\n");
      setStatus(resultForm, "", "");
    }

    showStep("result");
    panel.classList.remove("is-revealed");
    refreshIcons();
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => panel.classList.add("is-revealed")));
    panel.focus({ preventScroll: true });
    scrollToAssess();
  };

  assess.querySelector("[data-assess-restart]").addEventListener("click", () => {
    answers = {};
    storage.remove(QUIZ_KEY);
    showStep("quiz");
    goTo(0);
    scrollToAssess();
  });

  if (resultForm) {
    handleFormSubmit(resultForm, (form, result) => {
      setStatus(form, `Enviado! O resultado vai para o seu e-mail.${simulatedNote(result)}`, "success");
    });
  }

  showStep("intro");
  updateStartLabel();
}

/* ---------- Ícones ---------- */

if (window.lucide) {
  lucide.createIcons();
}

/* ---------- Animações de entrada ---------- */

const animatedElements = document.querySelectorAll(
  [".hero-copy > *", ".signal-panel", ".section-heading", ".info-card", ".level-list > li", ".split-block", ".contact-card", ".assess"].join(", ")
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
