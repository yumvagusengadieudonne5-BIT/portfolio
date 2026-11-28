/* Dieudonne portfolio
   Edit personal links, the CV, and the contact form in SITE below.
   Edit projects, certificates, and copy in index.html. */

(() => {
  "use strict";

  /**
   * EDIT YOUR DETAILS HERE
   * email      example: "you@email.com"
   * linkedin   example: "https://www.linkedin.com/in/your-name"
   * github     example: "https://github.com/your-name"
   * whatsapp   example: "https://wa.me/2507XXXXXXX"
   * cvPath     put the PDF at assets/Dieudonne_CV.pdf
   * cvReady    set true after the PDF is in place (auto-detected on a local server too)
   * formEndpoint  Formspree example: "https://formspree.io/f/xxxxxxxx"
   */
  const SITE = {
    email: "yumvagusengadieudonne5@gmail.com",
    linkedin: "",
    github: "https://github.com/yumvagusengadieudonne5-BIT",
    whatsapp: "https://wa.me/250798010753",
    phone: "+250798010753",
    cvPath: "assets/Dieudonne_CV.pdf",
    cvReady: false,
    formEndpoint: "",
    location: "Kigali, Rwanda"
  };

  const PHRASES = [
    "BIT Student & Future IT Professional",
    "Aspiring Web Developer",
    "Technology Enthusiast",
    "Future Cybersecurity Professional",
    "Problem Solver",
    "Aspiring Innovator"
  ];

  const THEME_KEY = "dieudonne-theme";
  const PLACEHOLDERS = {
    email: "yumvagusengadieudonne5@gmail.com",
    linkedin: "[Your LinkedIn profile]",
    github: "[Your GitHub profile]",
    whatsapp: "[Your WhatsApp link]"
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  let toastTimer = 0;
  let lastFocus = null;

  function safeHttpUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(value.trim());
      if (url.protocol === "http:" || url.protocol === "https:") return url.href;
    } catch (error) {
      return "";
    }
    return "";
  }

  function looksLikeEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function prettyUrl(value) {
    try {
      const url = new URL(value);
      const path = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
      return `${url.hostname.replace(/^www\./, "")}${path}`;
    } catch (error) {
      return value;
    }
  }

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 5600);
  }

  function applyContactLinks() {
    $$("[data-contact]").forEach((el) => {
      const key = el.dataset.contact;
      const raw = (SITE[key] || "").trim();
      const valueEl = $(".contact-value", el);
      const ready = key === "email" ? looksLikeEmail(raw) : Boolean(safeHttpUrl(raw));

      if (valueEl) {
        if (key === "email") valueEl.textContent = ready ? raw : PLACEHOLDERS.email;
        else if (key === "whatsapp") valueEl.textContent = SITE.phone;
        else valueEl.textContent = ready ? prettyUrl(raw) : PLACEHOLDERS[key];
      }

      if (!ready) {
        el.classList.add("is-placeholder");
        el.setAttribute("aria-disabled", "true");
        el.removeAttribute("target");
        if (el.tagName === "A") el.href = "#contact";
        return;
      }

      el.classList.remove("is-placeholder");
      el.removeAttribute("aria-disabled");
      if (el.tagName !== "A") return;
      el.href = key === "email" ? `mailto:${raw}` : safeHttpUrl(raw);
      if (key === "email") {
        el.removeAttribute("target");
      } else {
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      }
    });

    const locationNodes = $$("[data-location]");
    locationNodes.forEach((node) => {
      node.textContent = SITE.location;
    });
  }

  function applyCvLinks() {
    $$("[data-cv]").forEach((link) => {
      link.href = SITE.cvPath;
      if (SITE.cvReady && link.dataset.cv === "download") {
        link.setAttribute("download", "Dieudonne_CV.pdf");
      } else {
        link.removeAttribute("download");
      }
      if (SITE.cvReady && link.dataset.cv === "view") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      const valueEl = $(".contact-value", link);
      if (valueEl) valueEl.textContent = SITE.cvReady ? "Download PDF" : "[Your CV file]";
      link.classList.toggle("is-placeholder", !SITE.cvReady);
    });

    const hint = $("#cv-hint");
    if (hint) hint.hidden = SITE.cvReady;
  }

  async function detectCv() {
    if (SITE.cvReady) return;
    try {
      let response = await fetch(SITE.cvPath, { method: "HEAD" });
      if (response.status === 405) response = await fetch(SITE.cvPath, { method: "GET" });
      if (response.ok) {
        SITE.cvReady = true;
        applyCvLinks();
      }
    } catch (error) {
      /* file:// previews cannot always check the PDF. Use SITE.cvReady. */
    }
  }

  function initTheme() {
    const button = $("#theme-toggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    const apply = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* Storage can be blocked. The toggle still works for this visit. */
      }
      if (meta) meta.setAttribute("content", theme === "light" ? "#f4f6f8" : "#07090d");
      if (button) {
        const light = theme === "light";
        button.setAttribute("aria-pressed", light ? "true" : "false");
        button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
      }
    };

    apply(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    if (!button) return;
    button.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
    });
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const panel = $("#site-nav");
    const mq = window.matchMedia("(max-width: 1239px)");
    if (!toggle || !panel) return;

    const setOpen = (open) => {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      panel.inert = mq.matches && !open;
    };

    const close = () => setOpen(false);

    setOpen(false);
    toggle.addEventListener("click", () => {
      setOpen(!document.body.classList.contains("nav-open"));
    });

    panel.addEventListener("click", (event) => {
      if (event.target.closest("a")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !document.body.classList.contains("nav-open")) return;
      if (document.querySelector("dialog[open]")) return;
      close();
      toggle.focus();
    });

    const onChange = () => {
      if (!mq.matches) close();
      else panel.inert = !document.body.classList.contains("nav-open");
    };

    if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange);
    else mq.addListener(onChange);

    const links = $$(".nav-links a");
    const sections = links
      .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
      .filter(Boolean);

    const markCurrent = () => {
      const marker = window.scrollY + 130;
      let current = sections[0];
      sections.forEach((section) => {
        if (section.offsetTop <= marker) current = section;
      });
      links.forEach((link) => {
        const active = current && link.getAttribute("href") === `#${current.id}`;
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };

    markCurrent();
    window.addEventListener("scroll", markCurrent, { passive: true });
  }

  function initTyping() {
    const el = $("#typed");
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = PHRASES[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = PHRASES[0].length;
    let deleting = true;

    const tick = () => {
      const phrase = PHRASES[phraseIndex];
      el.textContent = phrase.slice(0, charIndex);
      if (!deleting) {
        charIndex += 1;
        if (charIndex > phrase.length) {
          deleting = true;
          charIndex = phrase.length;
          window.setTimeout(tick, 1500);
          return;
        }
        window.setTimeout(tick, 72);
        return;
      }
      charIndex -= 1;
      if (charIndex < 0) {
        deleting = false;
        charIndex = 0;
        phraseIndex = (phraseIndex + 1) % PHRASES.length;
        window.setTimeout(tick, 320);
        return;
      }
      window.setTimeout(tick, 34);
    };

    window.setTimeout(tick, 1500);
  }

  function initReveal() {
    const items = $$(".reveal");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach((item) => observer.observe(item));
  }

  function initFilters() {
    const buttons = $$("[data-filter]");
    const cards = $$(".project-card");
    const empty = $("#projects-empty");
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", active ? "true" : "false");
        });
        let shown = 0;
        cards.forEach((card) => {
          const categories = (card.dataset.categories || "").split(/\s+/);
          const match = filter === "all" || categories.includes(filter);
          card.classList.toggle("is-hidden", !match);
          if (match) shown += 1;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    });
  }

  function setOptionalLink(link, url, readyLabel, emptyLabel) {
    if (!link) return;
    const safe = safeHttpUrl(url);
    link.textContent = safe ? readyLabel : emptyLabel;
    if (!safe) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-disabled");
      return;
    }
    link.href = safe;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
    link.classList.remove("is-disabled");
  }

  function openDialog(dialog) {
    if (!dialog) return;
    lastFocus = document.activeElement;
    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function bindDialog(dialog) {
    if (!dialog) return;
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && typeof dialog.close === "function") dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    });
    $$("[data-close]", dialog).forEach((button) => {
      button.addEventListener("click", () => {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      });
    });
  }

  function initProjectDialog() {
    const dialog = $("#project-dialog");
    bindDialog(dialog);
    $$("[data-open-project]").forEach((button) => {
      button.addEventListener("click", () => {
        const card = button.closest(".project-card");
        if (!card || !dialog) return;
        $("#project-dialog-status").textContent = ($(".status", card) || {}).textContent || "";
        $("#project-dialog-title").textContent = ($("h3", card) || {}).textContent || "Project";
        ["problem", "solution", "contribution", "learning"].forEach((key) => {
          const source = $(`[data-field="${key}"]`, card);
          const target = document.getElementById(`project-dialog-${key}`);
          if (target) target.textContent = source ? source.textContent.trim() : "";
        });
        const tech = $("#project-dialog-tech");
        if (tech) {
          tech.innerHTML = "";
          $$(".tech-list li", card).forEach((item) => {
            const li = document.createElement("li");
            li.textContent = item.textContent;
            tech.appendChild(li);
          });
        }
        const media = $("#project-dialog-media");
        if (media) {
          media.innerHTML = "";
          const image = $(".project-visual img", card);
          if (image) media.appendChild(image.cloneNode(true));
        }
        setOptionalLink($("#project-dialog-demo"), card.dataset.demo, "Live demo", "Live demo not available yet");
        setOptionalLink($("#project-dialog-github"), card.dataset.github, "GitHub repository", "Repository not available yet");
        openDialog(dialog);
      });
    });
  }

  function initNoteDialog() {
    const dialog = $("#note-dialog");
    bindDialog(dialog);
    $$("[data-open-note]").forEach((button) => {
      button.addEventListener("click", () => {
        const card = button.closest(".note-card");
        if (!card || !dialog) return;
        $("#note-dialog-title").textContent = ($("h3", card) || {}).textContent || "Note";
        $("#note-dialog-kicker").textContent = ($(".note-meta", card) || {}).textContent || "Example draft";
        const body = $("#note-dialog-body");
        const source = $(".note-body", card);
        if (body) body.innerHTML = source ? source.innerHTML : "";
        openDialog(dialog);
      });
    });
  }

  function setFieldError(input, message) {
    const field = input.closest(".field");
    if (!field) return;
    const error = $(".error", field);
    if (message) {
      input.setAttribute("aria-invalid", "true");
      field.classList.add("is-invalid");
      if (error) error.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      field.classList.remove("is-invalid");
      if (error) error.textContent = "";
    }
  }

  function setStatus(message, kind) {
    const status = $("#form-status");
    if (!status) return;
    status.textContent = message;
    status.className = `form-status ${kind}`;
  }

  function initForm() {
    const form = $("#contact-form");
    if (!form) return;
    const note = $("#form-note");
    if (note && safeHttpUrl(SITE.formEndpoint)) {
      note.textContent = "Messages are sent through the form service connected in script.js.";
    }

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        if (target.id !== "company") setFieldError(target, "");
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = $("#name");
      const email = $("#email");
      const subject = $("#subject");
      const message = $("#message");
      const honeypot = $("#company");
      let valid = true;

      const checks = [
        [name, name.value.trim().length >= 2 ? "" : "Please enter your name."],
        [email, looksLikeEmail(email.value) ? "" : "Enter a valid email address."],
        [subject, subject.value.trim().length >= 2 ? "" : "Please add a subject."],
        [message, message.value.trim().length >= 10 ? "" : "Please write a message of at least 10 characters."]
      ];

      checks.forEach(([input, error]) => {
        setFieldError(input, error);
        if (error) valid = false;
      });
      if (!valid) {
        setStatus("Please fix the highlighted fields.", "is-error");
        const firstInvalid = $(".is-invalid input, .is-invalid textarea", form);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (honeypot && honeypot.value.trim()) {
        setStatus("The message could not be sent.", "is-error");
        return;
      }

      const endpoint = safeHttpUrl(SITE.formEndpoint);
      if (!endpoint) {
        const body = `From: ${name.value.trim()} <${email.value.trim()}>\n\n${message.value.trim()}`;
        window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject.value.trim())}&body=${encodeURIComponent(body)}`;
        setStatus("Opening your email app to send this message.", "is-info");
        return;
      }

      const button = $("[type='submit']", form);
      const original = button.textContent;
      button.disabled = true;
      button.textContent = "Sending...";
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Request failed");
        form.reset();
        setStatus("Message sent. Thank you — I will get back to you.", "is-success");
      } catch (error) {
        setStatus("The message could not be sent. Please try again, or use email once it is listed above.", "is-error");
      } finally {
        button.disabled = false;
        button.textContent = original;
      }
    });
  }

  function initCv() {
    applyCvLinks();
    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-cv]");
      if (!link || SITE.cvReady) return;
      event.preventDefault();
      showToast("Add your PDF as assets/Dieudonne_CV.pdf, then set cvReady to true at the top of script.js.");
    });
    detectCv();
  }

  function initImages() {
    $$("img").forEach((image) => {
      image.addEventListener("error", () => {
        image.classList.add("img-missing");
        const frame = image.closest(".portrait");
        if (frame) frame.classList.add("is-fallback");
      });
    });
  }

  function initProgress() {
    const bar = $(".scroll-progress span");
    if (!bar) return;
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = height > 0 ? (window.scrollY / height) * 100 : 0;
      bar.style.width = `${progress}%`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  function initBackToTop() {
    const button = $(".to-top");
    if (!button) return;
    const update = () => {
      button.hidden = window.scrollY < 500;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    button.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  function initYear() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initPlaceholderGuards() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-contact][aria-disabled='true']");
      if (link) event.preventDefault();
    });
  }

  function init() {
    applyContactLinks();
    initTheme();
    initNav();
    initTyping();
    initReveal();
    initFilters();
    initProjectDialog();
    initNoteDialog();
    initForm();
    initImages();
    initProgress();
    initBackToTop();
    initYear();
    initPlaceholderGuards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
