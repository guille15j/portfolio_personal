(function () {
  "use strict";

  const EMAIL = "guillermosantosanchez@gmail.com";
  const CV_URL = "resources/CV.pdf";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.verPDF = function () {
    window.open(CV_URL, "_blank", "noopener,noreferrer");
  };



  /* ============ TOAST / NOTIFICACIONES ============ */
  const toast = document.getElementById("toast");
  const toastTitle = document.getElementById("toastTitle");
  const toastBody = document.getElementById("toastBody");
  let toastTimer = null;

  function notify(title, body) {
    if (!toast) return;
    toastTitle.textContent = title;
    toastBody.textContent = body;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function copiarCorreo() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(EMAIL)
        .then(() => notify("Copiado", "El correo " + EMAIL + " se copió al portapapeles."))
        .catch(() => notify("Aviso", "No se pudo copiar automáticamente. Correo: " + EMAIL));
    } else {
      notify("Aviso", "No se pudo copiar automáticamente. Correo: " + EMAIL);
    }
  }

  document.querySelectorAll(".copy-mail").forEach((el) => {
    el.addEventListener("click", copiarCorreo);
  });

  /* ============ SCROLL DE CTAS ============ */
  document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-to");
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  /* ============ BOTÓN VER CV ============ */
  document.querySelectorAll("[data-cv]").forEach((b) => b.addEventListener("click", verPDF));

  /* ============ MENÚ MÓVIL ============ */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("mainNav");

  if (burger && nav) {
    function setMenu(open) {
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    }

    burger.addEventListener("click", () => {
      setMenu(!nav.classList.contains("open"));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        burger.focus();
      }
    });

    nav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        setMenu(false);
      });
    });
  }

  /* ============ REVELADO POR SCROLL ============ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ============ NAVEGACIÓN ACTIVA ============ */
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    const linkById = new Map([...navLinks].map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => a.removeAttribute("aria-current"));
          const link = linkById.get(entry.target.id);
          if (link) link.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));
  }

  /* ============ NOMBRE REACTIVO AL CURSOR ============ */
  const hero = document.querySelector(".hero");
  const heroName = document.querySelector(".hero h1");
  if (hero && heroName && !prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      heroName.style.fontStretch = 100 + 25 * (e.clientX / window.innerWidth) + "%";
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { heroName.style.fontStretch = ""; });
  }

  /* ============ LÍNEAS DE NIVEL DEL FONDO ============ */
  function contourRings(cx, cy, r0, gap, n, amp, seed) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const r = r0 + i * gap;
      const pts = [];
      for (let a = 0; a <= 360; a += 6) {
        const t = (a * Math.PI) / 180;
        const k = 1 + amp * (Math.sin(3 * t + seed + i * 0.15) * 0.6 + Math.sin(5 * t + seed * 1.7 - i * 0.1) * 0.4);
        pts.push((cx + Math.cos(t) * r * k).toFixed(1) + " " + (cy + Math.sin(t) * r * k * 0.8).toFixed(1));
      }
      d += "M" + pts.join("L") + "Z";
    }
    return d;
  }

  const CONTOURS = {
    far: [[1180, 420, 70, 38, 15, 0.14, 1], [260, 1350, 50, 34, 9, 0.12, 4]],
    mid: [[330, 1080, 55, 30, 13, 0.16, 3], [1000, 1380, 40, 28, 8, 0.12, 5]],
    near: [[1320, 980, 40, 26, 10, 0.18, 7]],
  };

  document.querySelectorAll("[data-contour]").forEach((svg) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", CONTOURS[svg.dataset.contour].map((args) => contourRings(...args)).join(""));
    svg.appendChild(path);
  });

  /* ============ PARALLAX DEL FONDO DEL HERO ============ */
  if (hero && !prefersReducedMotion) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        hero.style.setProperty("--sy", Math.min(window.scrollY, hero.offsetHeight));
        ticking = false;
      });
    }, { passive: true });

    if (window.matchMedia("(hover: hover)").matches) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 2);
        hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5) * 2);
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        hero.style.setProperty("--mx", 0);
        hero.style.setProperty("--my", 0);
      });
    }
  }

  /* ============ ACORDEÓN DE PROYECTOS ============ */
  document.querySelectorAll(".case").forEach((caseEl) => {
    const summaryBtn = caseEl.querySelector(".case-summary");
    const body = caseEl.querySelector(".case-body");
    if (!summaryBtn || !body) return;

    function setCaseOpen(open) {
      caseEl.setAttribute("data-open", String(open));
      summaryBtn.setAttribute("aria-expanded", String(open));
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
    }

    summaryBtn.addEventListener("click", () => {
      const next = caseEl.getAttribute("data-open") !== "true";
      setCaseOpen(next);
    });

    summaryBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const next = caseEl.getAttribute("data-open") !== "true";
        setCaseOpen(next);
      }
    });
  });

  /* ============ BOTÓN VOLVER ARRIBA ============ */
  const btnTop = document.getElementById("btnTop");
  if (btnTop) {
    window.addEventListener(
      "scroll",
      () => {
        btnTop.classList.toggle("show", window.scrollY > 400);
      },
      { passive: true }
    );

    btnTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ============ VALIDACIÓN DE FORMULARIO ============ */
  const form = document.getElementById("contactForm");
  if (form) {
    const rules = {
      nombre: (v) => v.trim().length >= 2,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      phone: (v) => v.trim() === "" || /^[\d\s+()-]{6,}$/.test(v.trim()),
      asunto: (v) => v.trim().length >= 3,
      mensaje: (v) => v.trim().length >= 10
    };

    function validateField(id) {
      const input = document.getElementById(id);
      if (!input) return true;

      const field = input.closest(".field");
      const valid = rules[id](input.value);

      field.classList.toggle("invalid", !valid);

      if (valid) {
        input.removeAttribute("aria-invalid");
      } else {
        input.setAttribute("aria-invalid", "true");
      }

      return valid;
    }

    Object.keys(rules).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;

      input.addEventListener("blur", () => validateField(id));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("invalid")) validateField(id);
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const allValid = Object.keys(rules)
        .map(validateField)
        .every(Boolean);

      if (!allValid) {
        notify("Formulario incompleto", "Revisa los campos marcados antes de enviar.");

        const firstInvalid = Object.keys(rules)
          .map((id) => document.getElementById(id))
          .find((input) => input && input.getAttribute("aria-invalid") === "true");

        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Leemos los valores ANTES de resetear nada
      const now = new Date();
      const data = {
        nombre: form.nombre.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        asunto: form.asunto.value.trim(),
        mensaje: form.mensaje.value.trim(),
        date: now.toLocaleDateString("es-ES"),
        time: now.toLocaleTimeString("es-ES"),
      };

      try {
        const response = await emailjs.send(import.meta.env.VITE_GMAIL_ID_EMAILJS, import.meta.env.VITE_TEMPLATED_ID_EMAILJS, data);
        if (response.status !== 200) throw new Error("EmailJS status " + response.status);
      } catch (err) {
        console.error("EmailJS error:", err);
        notify("Error al enviar", "No se pudo enviar el mensaje. Inténtalo de nuevo.");
        return;
      }

      notify("Mensaje enviado", "Gracias por escribir. Responderé lo más pronto posible.");
      form.reset();
      Object.keys(rules).forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.closest(".field").classList.remove("invalid");
          el.removeAttribute("aria-invalid");
        }
      });
    });

    form.addEventListener("reset", () => {
      requestAnimationFrame(() => {
        Object.keys(rules).forEach((id) => {
          const el = document.getElementById(id);
          if (el) {
            el.closest(".field").classList.remove("invalid");
            el.removeAttribute("aria-invalid");
          }
        });
      });
    });
  }
})();



(function () {
  "use strict";

  const TITULOS_FOLDER = "/resources/titulos/";
  const TITULOS_MANIFEST = TITULOS_FOLDER + "manifest.json";
  const TITULOS_PER_PAGE = 8;

  function getContainer(id) {
    return document.getElementById(id);
  }

  function renderPlaceholder(track) {
    track.innerHTML = "";
    track.classList.remove("is-marquee");
    const placeholder = document.createElement("div");
    placeholder.className = "titulos-placeholder";
    placeholder.textContent = "Work in progress — títulos en camino.";
    track.appendChild(placeholder);
  }

  function showBrokenState(card, imgEl) {
    card.classList.add("titulo-card--broken");
    imgEl.remove();
  }

  function formatDate(value) {
    if (!/^\d{4}-\d{2}$/.test(value || "")) return "";
    return new Date(value + "-01T00:00:00").toLocaleDateString("es-ES", { month: "short", year: "numeric" });
  }

  function sortByDate(entries) {
    return entries
      .map((entry, index) => ({ entry, index }))
      .sort((a, b) => (b.entry.date || "").localeCompare(a.entry.date || "") || a.index - b.index)
      .map(({ entry }) => entry);
  }

  function buildCard(entry) {
    const isPdf = /\.pdf$/i.test(entry.file);
    const thumbSrc = entry.thumb || (isPdf ? null : entry.file);

    const card = document.createElement("a");
    card.className = "titulo-card";
    card.href = TITULOS_FOLDER + encodeURI(entry.file);
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const dateLabel = formatDate(entry.date);
    if (dateLabel) {
      const time = document.createElement("time");
      time.className = "titulo-date";
      time.dateTime = entry.date;
      time.textContent = dateLabel;
      card.appendChild(time);
    }

    const caption = document.createElement("span");
    caption.className = "titulo-caption";
    caption.textContent = entry.file.replace(/\.[^/.]+$/, "");
    card.appendChild(caption);

    if (isPdf) {
      const badge = document.createElement("span");
      badge.className = "titulo-badge";
      badge.textContent = "PDF";
      card.appendChild(badge);
    }

    if (thumbSrc) {
      const imgWrapper = document.createElement("div");
      imgWrapper.className = "titulo-img-wrapper";

      const img = document.createElement("img");
      img.src = TITULOS_FOLDER + encodeURI(thumbSrc);
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () { showBrokenState(card, img); };

      imgWrapper.appendChild(img);
      card.appendChild(imgWrapper);
    }
    return card;
  }

  function renderCards(track, entries) {
    track.innerHTML = "";
    track.classList.remove("is-marquee");
    entries.forEach((entry) => track.appendChild(buildCard(entry)));
  }

  

  function buildPager(pager, pages, onChange) {
    if (!pager || pages < 2) return () => {};
    let current = 1;
    const add = (label, ariaLabel, target) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "titulos-page";
      button.textContent = label;
      button.setAttribute("aria-label", ariaLabel);
      button.addEventListener("click", () => onChange(target()));
      pager.appendChild(button);
      return button;
    };
    const prev = add("←", "Página anterior", () => current - 1);
    const numbers = Array.from({ length: pages }, (_, i) => add(String(i + 1), "Página " + (i + 1), () => i + 1));
    const next = add("→", "Página siguiente", () => current + 1);

    return (page) => {
      current = page;
      prev.disabled = page === 1;
      next.disabled = page === pages;
      numbers.forEach((button, i) => {
        if (i + 1 === page) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      });
    };
  }

  function initTitulos(gridId, pagerId) {
    const grid = getContainer(gridId);
    if (!grid) return;

    fetch(TITULOS_MANIFEST, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("manifest no encontrado");
        return res.json();
      })
      .then((files) => {
        if (!Array.isArray(files) || files.length === 0) {
          renderPlaceholder(grid);
          return;
        }

        const sorted = sortByDate(files);
        const pages = Math.ceil(sorted.length / TITULOS_PER_PAGE);


        const show = (page) => {
          renderCards(grid, sorted.slice((page - 1) * TITULOS_PER_PAGE, page * TITULOS_PER_PAGE));
          syncPager(page);
        };
        const syncPager = buildPager(getContainer(pagerId), pages, show);
        show(1);
      })
      .catch(() => renderPlaceholder(grid));
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTitulos("titulosGrid", "titulosPager");
  });
})();

function getAnonId() {
  const existing = document.cookie.match(/anonId=([^;]+)/)?.[1];
  if (existing) return existing;

  const newId = crypto.randomUUID();
  document.cookie = `anonId=${newId}; path=/; max-age=31536000`;
  return newId;
}

async function registrarVisita() {
  const anonId = getAnonId();
  const hora = new Date().toISOString();
  let comunidad = "Desconocida";

  try {
    const geoRes = await fetch("https://ipapi.co/json/");
    if (geoRes.ok) {
      const geo = await geoRes.json();
      comunidad = geo.region || "Desconocida";
    }
  } catch (e) {}

  try {
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anonId,
        hora,
        comunidad,
        userAgent: navigator.userAgent
      })
    });
  } catch (err) {
    console.error("Error registrando visita:", err);
  }
}
// registrarVisita();
if (typeof emailjs !== "undefined") emailjs.init(import.meta.env.VITE_EMAILJS_ID);
