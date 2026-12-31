console.log("proyectos.js cargado");

document.querySelector('.nav-link[href$="#casos"]')?.setAttribute("aria-current", "true");
window.addEventListener("pageshow", () => document.body.classList.remove("page-out"));

const historia = document.getElementById("historia");
const lista = document.getElementById("casos");
let listaY = 0;

let indiceControl;

function crearIndice(contenedor) {
  indiceControl?.abort(); // quita los eventos del índice anterior
  indiceControl = new AbortController();
  contenedor.querySelector(".indice")?.remove();

  const secciones = [...contenedor.querySelectorAll("[data-indice], .fbx-title")];
  if (secciones.length < 2) return;

  const nav = document.createElement("nav");
  nav.className = "indice";
  nav.setAttribute("aria-label", "Secciones del proyecto");

  const botones = secciones.map((seccion) => {
    const boton = document.createElement("button");
    boton.type = "button";
    const texto = document.createElement("span");
    texto.textContent = seccion.dataset.indice || seccion.textContent.trim();
    boton.append(texto);
    boton.addEventListener("click", () => {
      const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      seccion.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    });
    nav.append(boton);
    return boton;
  });

  const marcar = () => {
    if (contenedor.hidden) return;
    let actual = 0;
    secciones.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) actual = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) actual = secciones.length - 1;
    botones.forEach((b, i) => b.toggleAttribute("data-activo", i === actual));
  };

  contenedor.append(nav);
  window.addEventListener("scroll", marcar, { passive: true, signal: indiceControl.signal });
  marcar();
}

function montarVideo(contenedor) {
  const seccion = contenedor.querySelector(".fbx-video");
  if (!seccion) return;
  const video = seccion.querySelector("video");
  const rutas = ["public/resources/videos/focusbot.mp4", "resources/videos/focusbot.mp4"];

  video.addEventListener("loadedmetadata", () => {
    seccion.hidden = false;
    seccion.dataset.indice = "Demo";
    crearIndice(contenedor);
  }, { once: true });

  video.addEventListener("error", () => {
    if (rutas.length) video.src = rutas.shift();
    else seccion.remove();
  });

  video.src = rutas.shift();
}

async function mostrarHistoria() {
  const hay = location.hash === "#focusbot";
  if (!lista || !historia) {
    console.error("Historia: falta en proyectos.html", { lista, historia });
    return;
  }
  if (hay && !lista.hidden) listaY = window.scrollY;
  if (hay) {
    let res = await fetch("fragments/focusbot.html");
    if (!res.ok) res = await fetch("public/fragments/focusbot.html");
    if (!res.ok) {
      console.error("Historia: no se encuentra", res.url, res.status);
      return;
    }
    historia.innerHTML = await res.text();
    const placa = `<svg viewBox="0 0 200 104" aria-hidden="true">
      <path style="fill:var(--left)" d="M4 46L100 88V102L4 60Z"/>
      <path style="fill:var(--right)" d="M100 88L196 46V60L100 102Z"/>
      <path style="fill:var(--top)" d="M100 4L196 46L100 88L4 46Z"/>
    </svg>`;
    historia.querySelectorAll(".fbx-layer input").forEach((input) => input.insertAdjacentHTML("afterend", placa));

    const capas = ["far", "mid", "near"].map((n) =>
      `<div class="hero-layer hero-layer-${n}"><div><svg viewBox="0 0 1600 1600" preserveAspectRatio="xMaxYMid slice" data-contour="${n}"></svg></div></div>`).join("");
    historia.querySelector(".fbx").insertAdjacentHTML("afterbegin",
      `<div class="fbx-bg" aria-hidden="true"><div class="hero-bg"><div class="hero-layers">${capas}</div></div></div>`);
    window.pintarCurvas?.(historia);
    crearIndice(historia);

    const bloque = historia.querySelector(".fbx-video");
    if (bloque) {
      const video = bloque.querySelector("video");
      const rutas = ["resources/videos/focusbot.mp4", "public/resources/videos/focusbot.mp4"];
      video.addEventListener("loadedmetadata", () => {
        bloque.hidden = false;
        bloque.dataset.indice = "Demo";
        crearIndice(historia);

    montarVideo(historia);
      }, { once: true });
      video.addEventListener("error", () => {
        const url = video.src;
        fetch(url, { method: "HEAD" }).then((r) =>
          console.warn("Vídeo no cargado:", url, "estado", r.status, r.headers.get("content-type"), "error", video.error?.code));
        if (rutas.length) video.src = rutas.shift();
        else bloque.remove();
      });
      video.src = rutas.shift();
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const cuerpo = historia.querySelector(".fbx-body");
      const radios = [...cuerpo.querySelectorAll(".fbx-layer input")];
      let visible = false;

      new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.3 }).observe(cuerpo);

      let ticks = 0;
      const reloj = setInterval(() => {
        // al recargar la historia, este reloj sobra
        if (!cuerpo.isConnected) return clearInterval(reloj);
        if (!visible || document.hidden || cuerpo.matches(":hover") || cuerpo.querySelector(":focus-visible")) return;
        if (++ticks <= 10) return cuerpo.style.setProperty("--t", ticks / 10);
        ticks = 0;
        cuerpo.style.setProperty("--t", 0);
        const actual = radios.findIndex((r) => r.checked);
        radios[(actual + 1) % radios.length].checked = true;
      }, 500);

      cuerpo.addEventListener("change", () => { ticks = 0; cuerpo.style.setProperty("--t", 0); });
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const inicio = performance.now();
      const io = new IntersectionObserver((entradas) => {
        entradas.filter((en) => en.isIntersecting).forEach((en, i) => {
          // lo visible al entrar espera a que termine la mirada
          const espera = Math.max(0, 800 - (performance.now() - inicio));
          en.target.style.transitionDelay = `${espera + i * 90}ms`;
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        });
      }, { rootMargin: "0px 0px -10% 0px" });

      historia.querySelectorAll(".fbx > :is(.fbx-ficha, .fbx-video, .fbx-title, .fbx-flow, .fbx-arq, .fbx-nota, .fbx-body, .fbx-learn, .fbx-banner, .fbx-end)").forEach((el) => {
        io.observe(el);
      });
    }
  }
  lista.hidden = hay;
  historia.hidden = !hay;
  window.scrollTo({ top: hay ? 0 : listaY, behavior: "instant" });
}
window.addEventListener("hashchange", mostrarHistoria);
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.addEventListener("scroll", () => historia?.style.setProperty("--sy", Math.min(window.scrollY, window.innerHeight)), { passive: true });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    historia?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5) * 2);
    historia?.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5) * 2);
  }, { passive: true })
}
if (location.hash === "#focusbot") mostrarHistoria();

const vieneDelIndex =
  sessionStorage.getItem("indexY") !== null &&
  document.referrer.startsWith(location.origin) &&
  history.length > 1;

document.querySelectorAll('a[href^="index.html"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    if (!vieneDelIndex || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();

    const destino = link.classList.contains("nav-mark") ? "top" : link.hash.slice(1);
    if (link.id !== "backLink" && destino) sessionStorage.setItem("destino", destino);
    else sessionStorage.removeItem("destino");
    document.body.classList.add("page-out");
    sessionStorage.setItem("volver", "1");
    setTimeout(() => location.assign("index.html"), 200);
  });
});