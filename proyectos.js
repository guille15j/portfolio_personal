console.log("proyectos.js cargado");

document.querySelector('.nav-link[href$="#casos"]')?.setAttribute("aria-current", "true");
window.addEventListener("pageshow", () => document.body.classList.remove("page-out"));

const historia = document.getElementById("historia");
const lista = document.getElementById("casos");
let listaY = 0;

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
  }
  lista.hidden = hay;
  historia.hidden = !hay;
  window.scrollTo({ top: hay ? 0 : listaY, behavior: "instant" });
}
window.addEventListener("hashchange", mostrarHistoria);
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