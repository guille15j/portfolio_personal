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

  /* ============ REGRESO DESDE PROYECTOS ============ */
  if (!document.getElementById("backLink")) {
    window.addEventListener("pagehide", () => sessionStorage.setItem("indexY", window.scrollY));

    window.addEventListener("pageshow", (e) => {
      const entrada = performance.getEntriesByType("navigation")[0];
      if (!e.persisted && entrada?.type !== "back_forward" && !sessionStorage.getItem("volver")) return;
      sessionStorage.removeItem("volver");

      const destino = sessionStorage.getItem("destino");
      sessionStorage.removeItem("destino");
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
      window.scrollTo({ top: Number(sessionStorage.getItem("indexY")) || 0, behavior: "instant" });

      if (destino) {
        setTimeout(() => {
          document.getElementById(destino)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        }, 350);
      }
    });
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

  window.pintarCurvas = (raiz) => raiz.querySelectorAll("[data-contour]").forEach((svg) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", CONTOURS[svg.dataset.contour].map((args) => contourRings(...args)).join(""));
    svg.appendChild(path);
  });
  window.pintarCurvas(document);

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

  /* ============ TRAYECTORIA INTERACTIVA (ESCRITORIO) ============ */ 
  (function initExperiencia() {
    const section = document.getElementById("registro");
    const timeline = section && section.querySelector(".timeline");
    if (!timeline) return;

    const DURATION = 8000;
    const RING_R = 76;
    const RING_C = 2 * Math.PI * RING_R;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    const items = [...timeline.querySelectorAll(".timeline-entry")].map((li) => {
      const h3 = li.querySelector("h3");
      const [name, ...rest] = h3.textContent.trim().split(" - ");
      const org = h3.dataset.org || rest.join(" - ");
      let desc = li.querySelector("p").textContent.replace(/\s+/g, " ").trim();
      if (org && desc.startsWith(org)) desc = desc.slice(org.length).replace(/^[\s.]+/, "");
      return {
        kind: li.dataset.kind,
        short: h3.dataset.short || name,
        name,
        org,
        dates: li.querySelector("time").textContent.trim(),
        desc,
        result: h3.dataset.result ? h3.dataset.result.split("|").map((r) => r.trim()) : [],
        stack: [...li.querySelectorAll(".timeline-chips .chip")].map((c) => c.textContent.trim()),
        img: h3.dataset.img || "resources/avatar2.png",
      };
    });
    if (!items.length) return;

    const root = document.createElement("div");
    root.className = "exp";
    root.innerHTML = `
      <div class="exp-tabs" role="tablist" aria-label="Formación y puestos de trabajo">
        ${items.map((it, i) => `<button type="button" role="tab" class="exp-tab" id="exp-tab-${i}" aria-controls="exp-panel" data-kind="${it.kind}" title="${esc(it.name)}"><span class="exp-tab-label">${esc(it.short)}</span></button>`).join("")}
      </div>
      <div class="exp-stage" id="exp-panel" role="tabpanel">
        <svg class="exp-lines" aria-hidden="true"></svg>
        <div class="exp-left">
          <div class="exp-card exp-name" data-slot="name"></div>
          <div class="exp-card exp-org" data-slot="org"></div>
          <div class="exp-card exp-dates" data-slot="dates"></div>
          <div class="exp-card exp-desc" data-slot="desc"></div>
        </div>
        <div class="exp-hub" aria-hidden="true">
          <svg viewBox="0 0 160 160"><circle class="exp-ring-track" cx="80" cy="80" r="${RING_R}"/><circle class="exp-ring" cx="80" cy="80" r="${RING_R}" transform="rotate(-90 80 80)"/></svg>
          <img class="exp-photo" alt="" src="${items[0].img}">
        </div>
        <div class="exp-right">
          <div class="exp-card exp-result"><p class="exp-label">Resultado</p><div data-slot="result"></div></div>
          <div class="exp-card exp-stack"><p class="exp-label">Tecnologías</p><div class="exp-chips" data-slot="stack"></div></div>
        </div>
      </div>
      <button type="button" class="exp-toggle" aria-pressed="false">Pausar rotación</button>`;
    timeline.after(root);
    section.classList.add("exp-ready");

    const tabs = [...root.querySelectorAll(".exp-tab")];
    const stage = root.querySelector(".exp-stage");
    const left = root.querySelector(".exp-left");
    const right = root.querySelector(".exp-right");
    const lines = root.querySelector(".exp-lines");
    const hub = root.querySelector(".exp-hub");
    const photo = root.querySelector(".exp-photo");
    const ring = root.querySelector(".exp-ring");
    const toggle = root.querySelector(".exp-toggle");
    ring.style.strokeDasharray = RING_C;
    ring.style.strokeDashoffset = RING_C;

    let current = 0;
    let ringAnim = null;
    let raf = 0;
    let userPaused = prefersReducedMotion;
    let hovering = false;
    let visible = false;
    let started = false;

    const slot = (name) => root.querySelector(`[data-slot="${name}"]`);
    const fade = (tag, text, i = 0) => `<${tag} class="exp-fade" style="--i:${i}">${esc(text)}</${tag}>`;

    function render(i) {
      const it = items[i];
      const cards = [...stage.querySelectorAll(".exp-card")];
      const filled = slot("name").childElementCount > 0;
      const from = cards.map((c) => c.getBoundingClientRect().height);
      cards.forEach((c) => c.getAnimations().forEach((a) => a.cancel()));

      slot("name").innerHTML = fade("h3", it.name);
      slot("org").innerHTML = fade("p", it.org, 1);
      slot("dates").innerHTML = fade("time", it.dates, 2);
      slot("desc").innerHTML = fade("p", it.desc, 3);
      slot("result").innerHTML = `<ul>${it.result.map((r, n) => fade("li", r, n + 2)).join("")}</ul>`;
      slot("stack").innerHTML = it.stack.map((s, n) => `<span class="chip exp-fade" style="--i:${n + 4}">${esc(s)}</span>`).join("");
      if (photo.getAttribute("src") !== it.img) photo.src = it.img;

      if (!filled || prefersReducedMotion) return;
      const to = cards.map((c) => c.offsetHeight);
      cards.forEach((c, n) => {
        c.animate([{ height: `${from[n]}px` }, { height: `${to[n]}px` }], { duration: 500, easing: "ease-in-out" });
      });
    }

    // redibuja las flechas mientras las cajas se mueven
    function follow() {
      cancelAnimationFrame(raf);
      const end = performance.now() + 650;
      (function step() {
        drawLines();
        if (performance.now() < end) raf = requestAnimationFrame(step);
      })();
    }

    function drawLines(replay) {
      const s = stage.getBoundingClientRect();
      if (!s.width) return;
      const h = hub.getBoundingClientRect();
      const hubL = h.left - s.left;
      const hubR = h.right - s.left;
      const hubY = h.top - s.top + h.height / 2;
      const cx = hubL - 48;
      const d = [];
      left.querySelectorAll(".exp-card").forEach((c) => {
        const r = c.getBoundingClientRect();
        const x = r.right - s.left;
        const y = r.top - s.top + r.height / 2;
        const k = (cx - x) * 0.55;
        d.push(`M${x} ${y}C${x + k} ${y} ${cx - k * 0.6} ${hubY} ${cx} ${hubY}`);
      });
      d.push(`M${cx} ${hubY}H${hubL}`);
      const t = right.querySelector(".exp-result").getBoundingClientRect();
      const tx = t.left - s.left - 6;
      const ty = t.top - s.top + t.height / 2;
      d.push(`M${hubR} ${hubY}C${hubR + 50} ${hubY} ${tx - 50} ${ty} ${tx} ${ty}`);
      d.push(`M${tx - 9} ${ty - 5}L${tx} ${ty}L${tx - 9} ${ty + 5}`);
      lines.setAttribute("viewBox", `0 0 ${s.width} ${s.height}`);
      while (lines.children.length < d.length) lines.append(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      d.forEach((p, n) => lines.children[n].setAttribute("d", p));
    }

    function sync() {
      const run = !userPaused && !hovering && visible && !document.hidden;
      if (!ringAnim || ringAnim.playState === "finished") return;
      if (run) ringAnim.play();
      else ringAnim.pause();
    }

    function startProgress() {
      // el anillo retrocede suavemente desde donde esté y vuelve a llenarse
      const from = parseFloat(getComputedStyle(ring).strokeDashoffset) || 0;
      if (ringAnim) ringAnim.cancel();
      const back = ring.animate([{ strokeDashoffset: from }, { strokeDashoffset: RING_C }], { duration: 500, easing: "ease-in-out", fill: "forwards" });
      ringAnim = back;
      back.onfinish = () => {
        ringAnim = ring.animate([{ strokeDashoffset: RING_C }, { strokeDashoffset: 0 }], { duration: DURATION, easing: "linear", fill: "forwards" });
        back.cancel();
        ringAnim.onfinish = () => go(current + 1);
        sync();
      };
    }

    function go(i) {
      started = true;
      current = (i + items.length) % items.length;
      tabs.forEach((t, n) => {
        const on = n === current;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle("is-active", on);
      });
      stage.setAttribute("aria-labelledby", "exp-tab-" + current);
      render(current);
      follow();
      startProgress();
    }

    tabs.forEach((t, n) => {
      t.addEventListener("click", () => go(n));
      t.addEventListener("keydown", (e) => {
        const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        let target = null;
        if (move) target = (n + move + items.length) % items.length;
        else if (e.key === "Home") target = 0;
        else if (e.key === "End") target = items.length - 1;
        if (target === null) return;
        e.preventDefault();
        go(target);
        tabs[target].focus();
      });
    });

    toggle.addEventListener("click", () => {
      userPaused = !userPaused;
      toggle.setAttribute("aria-pressed", userPaused);
      toggle.textContent = userPaused ? "Reanudar rotación" : "Pausar rotación";
      sync();
    });
    toggle.setAttribute("aria-pressed", userPaused);
    if (userPaused) toggle.textContent = "Reanudar rotación";

    root.addEventListener("mouseenter", () => { hovering = true; sync(); });
    root.addEventListener("mouseleave", () => { hovering = false; sync(); });
    root.addEventListener("focusin", () => { hovering = true; if (!started) go(0); sync(); });
    root.addEventListener("focusout", () => { hovering = false; sync(); });
    document.addEventListener("visibilitychange", sync);

    tabs.forEach((t, n) => { t.tabIndex = n === 0 ? 0 : -1; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) go(0);
        sync();
      }, { threshold: 0.35 }).observe(root);
    } else {
      visible = true;
      go(0);
    }
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (started) drawLines(false); }).observe(stage);
  })();

/* ============ SOBRE MÍ ============ */
  (function initSobreMi() {
    const section = document.getElementById("sobre-mi");
    const thread = section && section.querySelector(".ab-thread");
    if (!thread) return;

    const svg = thread.querySelector(".ab-knot");
    const wide = window.matchMedia("(min-width: 1024px)");

    /* espectro: ruido alto y rápido al principio, pulso bajo y lento al final;
       en escritorio corre en horizontal y en móvil en vertical */
    function drawSpectrum() {
      const box = svg.getBoundingClientRect();
      const horizontal = wide.matches;
      const length = horizontal ? box.width : box.height;
      const cross = horizontal ? box.height : box.width;
      if (!length) return;
      const step = 9;
      const count = Math.floor(length / step);
      let bars = "";
      for (let i = 0; i < count; i++) {
        const p = i / (count - 1);
        const noise = 0.3 + 0.7 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 4.1414));
        const wave = 0.5 + 0.5 * Math.sin(i * 0.35);
        const chaos = Math.pow(Math.max(0, 1 - p / 0.85), 1.3);
        const size = Math.max(5, cross * (chaos * noise + (1 - chaos) * (0.08 + 0.1 * wave)));
        const pos = i * step;
        const start = (cross - size) / 2;
        const rect = horizontal
          ? `x="${pos}" y="${start}" width="4" height="${size}"`
          : `x="${start}" y="${pos}" width="${size}" height="4"`;
        const time = (0.45 + p * 2.2).toFixed(2);
        const delay = horizontal ? p : p * 0.8;
        bars += `<rect ${rect} rx="2" style="animation-duration:${time}s;animation-delay:-${(noise + delay).toFixed(2)}s"/>`;
      }
      const end = horizontal ? `x2="${length}" y2="0"` : `x2="0" y2="${length}"`;
      svg.classList.toggle("is-horizontal", horizontal);
      svg.innerHTML = `<defs><linearGradient id="ab-mood" gradientUnits="userSpaceOnUse" x1="0" y1="0" ${end}>
        <stop offset="0" class="ab-stop-noise"/><stop offset="0.4" class="ab-stop-mid"/><stop offset="0.8" class="ab-stop-calm"/>
      </linearGradient></defs><g fill="url(#ab-mood)">${bars}</g>`;
    }

    drawSpectrum();
    if ("ResizeObserver" in window) new ResizeObserver(drawSpectrum).observe(thread);
  })();

/* ============ STACK EN CAPAS ============ */
  (function initStack() {
    const section = document.getElementById("sistemas");
    const list = section && section.querySelector(".stack-list");
    const blocks = list ? [...list.querySelectorAll(".stack-block")] : [];
    if (!blocks.length) return;

    const DURATION = 8000;
    const EXPLODE_STORAGE_KEY = "stackCubeExploded";

    const LAYER_COLORS = [
      "rgb(56, 217, 150)",   // 1. Seguridad
      "rgb(96, 165, 250)",   // 2. Frontend
      "rgb(192, 132, 252)",  // 3. Datos
      "rgb(251, 146, 60)",   // 4. Backend
      "rgb(34, 211, 238)",   // 5. IoT
      "rgb(244, 114, 182)",  // 6. Procesos
    ];

    const LAYER_VARS = [
      "rgba(56, 217, 150, 0.4)",
      "rgba(59, 130, 246, 0.4)",
      "rgba(168, 85, 247, 0.4)",
      "rgba(245, 158, 11, 0.4)",
      "rgba(34, 211, 238, 0.4)",
      "rgba(236, 72, 153, 0.4)",
    ];

    const ICON_PATHS = {
      seguridad:      `<path d="M100 29L128 41L116 58L100 63L84 58L72 41Z"/><ellipse cx="100" cy="46" rx="8" ry="3.5"/><circle cx="100" cy="46" r="2.2" fill="currentColor"/>`,
      ciberseguridad: `<path d="M100 29L128 41L116 58L100 63L84 58L72 41Z"/><ellipse cx="100" cy="46" rx="8" ry="3.5"/><circle cx="100" cy="46" r="2.2" fill="currentColor"/>`,
      frontend:       `<path d="M84 42L74 46.5L84 51 M116 41L126 45.5L116 50 M103 39L97 53" opacity="0.85"/>`,
      datos:          `<ellipse cx="100" cy="36" rx="18" ry="8"/><path d="M82 36V54C82 58.4 90 62 100 62C110 62 118 58.4 118 54V36"/>`,
      backend:        `<path d="M86 38C81 38 81 43 77 46C81 49 81 54 86 54 M114 38C119 38 119 43 123 46C119 49 119 54 114 54" opacity="0.88"/>`,
      iot:            `<circle cx="100" cy="52" r="2.6" fill="currentColor"/><path d="M88 47.5C95 43.5 105 43.5 112 47.5 M79 42.5C91 35.5 109 35.5 121 42.5" opacity="0.85"/>`,
      procesos:       `<path d="M68 51L82 44.8L91 48.8L77 55Z M93 39.8L107 33.6L116 37.6L102 43.8Z M114 49.2L128 43L137 47L123 53.2Z M86.5 46.8L97.5 41.8 M111.5 40.7L120.5 44.8"/>`,
    };

    const ICON_ORDER = [
      ICON_PATHS.seguridad,
      ICON_PATHS.frontend,
      ICON_PATHS.datos,
      ICON_PATHS.backend,
      ICON_PATHS.iot,
      ICON_PATHS.procesos,
    ];

    function renderPlate(kind, index) {
      const key = (kind || "").toLowerCase();
      const color = LAYER_COLORS[index % LAYER_COLORS.length];
      const glyph = ICON_PATHS[key] || ICON_ORDER[index % ICON_ORDER.length];

      return `<svg class="layer-plate" viewBox="0 0 200 104" aria-hidden="true">
        <path class="plate-left" d="M4 46L100 88V102L4 60Z"/>
        <path class="plate-right" d="M100 88L196 46V60L100 102Z"/>
        <path class="plate-top" d="M100 4L196 46L100 88L4 46Z"/>
        <g style="color:${color};fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:0.95;filter:drop-shadow(0 0 4px currentColor)">
          ${glyph}
        </g>
      </svg>`;
    }

    const el = (tag, cls, text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      return node;
    };

    const root = el("div", "layers");
    const tablist = el("div", "layers-stack");
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "Capas tecnológicas");
    tablist.setAttribute("aria-orientation", "vertical");
    const panels = el("div", "layers-panels");
    const toggle = el("button", "layers-toggle");
    toggle.type = "button";

    const canCube = !prefersReducedMotion && "IntersectionObserver" in window;
    let intro = canCube;
    tablist.classList.toggle("is-cube", canCube);
    tablist.style.setProperty("--mid", (blocks.length - 1) / 2);

    const layers = blocks.map((block, i) => {
      const tab = el("button", "layer");
      tab.type = "button";
      tab.id = "layer-tab-" + i;
      tab.dataset.kind = block.dataset.kind;
      tab.style.zIndex = blocks.length - i;
      tab.style.setProperty("--i", i);
      tab.style.setProperty("--c", LAYER_VARS[i % LAYER_VARS.length]);
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "layer-panel-" + i);
      tab.innerHTML = renderPlate(block.dataset.kind, i);
      const label = el("span", "layer-label", block.dataset.short);
      const fill = el("span", "layer-fill");
      label.append(fill);
      tab.append(label);
      tablist.append(tab);

      const panel = block.cloneNode(true);
      panel.className = "layer-panel";
      panel.id = "layer-panel-" + i;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      panels.append(panel);
      return { tab, panel, fill };
    });

    root.append(tablist, panels, toggle);
    list.after(root);
    section.classList.add("layers-ready");

    function openCube() {
      if (!intro || tablist.classList.contains("is-opening")) return;
      tablist.classList.add("is-opening");
      setTimeout(() => tablist.classList.remove("is-cube"), 400);
      setTimeout(() => {
        tablist.classList.remove("is-opening");
        intro = false;
        sync();
      }, 1600);
    }

    const foundIndex = layers.findIndex(({ tab }) => tab.dataset.kind === "puesto");
    let current = foundIndex >= 0 ? foundIndex : 0;
    let anim = null;
    let userPaused = typeof prefersReducedMotion !== "undefined" && prefersReducedMotion;
    let hovering = false;
    let focused = false;
    let visible = !("IntersectionObserver" in window);


    function sync() {
      const run = !intro && !userPaused && !hovering && !focused && visible && !document.hidden;
      if (anim && anim.playState !== "finished") {
        if (run) anim.play();
        else anim.pause();
      }
      toggle.textContent = userPaused ? "Reanudar rotación" : "Pausar rotación";
    }

    function go(i) {
      if (anim) anim.cancel();
      current = (i + layers.length) % layers.length;
      layers.forEach(({ tab, panel }, n) => {
        const on = n === current;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        tab.classList.toggle("is-above", n < current);
        tab.classList.toggle("is-below", n > current);
        panel.classList.toggle("is-active", on);
      });
      anim = layers[current].fill.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration: DURATION, easing: "linear", fill: "forwards" }
      );
      anim.onfinish = () => go(current + 1);
      sync();
    }

    layers.forEach(({ tab }, n) => {
      tab.addEventListener("click", () => {
        go(n);
        if (isCompact && root.getBoundingClientRect().top < 0) {
          root.scrollIntoView({ block: "start", behavior: prefersReducedMotion ? "auto" : "smooth" });
        }
      });
      tab.addEventListener("keydown", (e) => {
        const target = { ArrowDown: n + 1, ArrowUp: n - 1, ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: layers.length - 1 }[e.key];
        if (target === undefined) return;
        e.preventDefault();
        go(target);
        layers[current].tab.focus();
      });
    });

    toggle.addEventListener("click", () => {
      userPaused = !userPaused;
      sync();
    });

    let startX = 0;
    let startY = 0;
    panels.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
    });
    panels.addEventListener("pointerup", (e) => {
      if (!isCompact || e.pointerType === "mouse") return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
    });
    [tablist, panels].forEach((zone) => {
      zone.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; sync(); } });
      zone.addEventListener("pointerleave", () => { hovering = false; sync(); });
      zone.addEventListener("focusin", (e) => { focused = e.target.matches(":focus-visible"); sync(); });
      zone.addEventListener("focusout", () => { focused = false; sync(); });
    });
    document.addEventListener("visibilitychange", sync);

    go(current);
    tablist.addEventListener("focusin", openCube);
    tablist.addEventListener("pointerdown", openCube);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }, { threshold: 0.25 }).observe(root);
    }

    if (canCube) {
      new IntersectionObserver(([entry], obs) => {
        if (entry.intersectionRatio < 0.6) return;
        obs.disconnect();
        openCube();
      }, { threshold: 0.6 }).observe(tablist);
    }

  })();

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

  document.querySelectorAll("[data-open-case]").forEach((link) => {
    link.addEventListener("click", () => {
      const caso = document.querySelector(link.getAttribute("href"));
      if (caso && caso.dataset.open !== "true") caso.querySelector(".case-summary").click();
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

/* ============ BARRA: PÍLDORA ACTIVA ============ */
(function initBarra() {
  const menu = document.getElementById("mainNav");
  if (!menu) return;

  function movePill() {
    const link = menu.querySelector('.nav-link[aria-current="true"]');
    menu.classList.toggle("has-active", Boolean(link));
    if (!link) return;
    menu.style.setProperty("--x", link.offsetLeft + "px");
    menu.style.setProperty("--w", link.offsetWidth + "px");
  }

  /* arriba del todo no hay sección activa */
  function clearAtTop() {
    if (!document.getElementById("backLink") && window.scrollY < 100) menu.querySelectorAll("[aria-current]").forEach((a) => a.removeAttribute("aria-current"));
  }

  new MutationObserver(movePill).observe(menu, { subtree: true, attributeFilter: ["aria-current"] });
  window.addEventListener("scroll", clearAtTop, { passive: true });
  window.addEventListener("resize", movePill);
  if (document.fonts) document.fonts.ready.then(movePill);
  clearAtTop();
  movePill();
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
      .catch((err) => {
        console.error("Títulos:", err);
        renderPlaceholder(grid);
      });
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