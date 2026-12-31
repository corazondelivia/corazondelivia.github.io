/* No hace falta tocar este archivo. Lee js/datos.js y completa la página. */
const buscar = (s) => document.querySelectorAll(s);

// Escribe alias, CVU y titular
buscar("[data-dato]").forEach((e) => { e.textContent = DATOS[e.dataset.dato]; });

// Arma los links
const pagina = DATOS.pagina || location.href.split("#")[0];
const links = {
  mercadoPago: DATOS.mercadoPago,
  contacto: "mailto:" + DATOS.mail + "?subject=" + encodeURIComponent("Consulta por la página de Livia"),
  compartir: "https://wa.me/?text=" + encodeURIComponent(DATOS.mensajeCompartir + " " + pagina),
};
buscar("[data-link]").forEach((e) => { e.href = links[e.dataset.link]; });

// Listas: lo que dice [COMPLETAR] se marca en rojo
function llenar(lista, renglones) {
  renglones.forEach((texto) => {
    const li = document.createElement("li");
    const dentro = texto.startsWith("[") ? document.createElement("mark") : document.createElement("span");
    dentro.textContent = texto;
    li.append(dentro);
    lista.append(li);
  });
}
llenar(document.getElementById("gastos"), DATOS.gastos);
llenar(document.getElementById("pagados"), DATOS.pagados.length ? DATOS.pagados
  : ["Acá vamos a mostrar cada gasto que podamos pagar gracias a ustedes, con su comprobante."]);
llenar(document.getElementById("lista-novedades"), DATOS.novedades.length ? DATOS.novedades
  : ["Acá vamos a ir cargando las novedades: cómo sigue Livia, sus estudios y todo lo que logremos con tu ayuda. ¡Volvé a visitarnos!"]);

// "Compartí mi historia": en el celular abre el menú para compartir; si no hay, va a WhatsApp
buscar("[data-link=compartir]").forEach((e) => e.addEventListener("click", (ev) => {
  if (!navigator.share || window.top !== window) return;
  ev.preventDefault();
  navigator.share({ title: document.title, text: DATOS.mensajeCompartir, url: pagina })
    .catch((err) => { if (err.name !== "AbortError") location.href = e.href; });
}));

// Botones de copiar, con plan B para navegadores viejos
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch (e) { /* sigue abajo */ }
  const t = document.createElement("textarea");
  t.value = texto; t.style.position = "fixed"; t.style.opacity = "0";
  document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  t.remove();
  return ok;
}
buscar("[data-copiar]").forEach((boton) => {
  boton.addEventListener("click", async () => {
    const ok = await copiar(DATOS[boton.dataset.copiar]);
    const aviso = boton.closest(".tarjeta").querySelector(".aviso");
    boton.textContent = ok ? "¡Copiado!" : "Copialo a mano";
    if (aviso) aviso.textContent = ok ? "Listo, ya podés pegarlo en tu app." : "No se pudo copiar solo. Mantené apretado el dato para copiarlo.";
    if (ok) corazoncitos(boton);
    setTimeout(() => { boton.textContent = "Copiar"; }, 2500);
  });
});

// Video de YouTube
const id = (DATOS.video.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
if (id) {
  const v = document.createElement("iframe");
  v.src = "https://www.youtube-nocookie.com/embed/" + id;
  v.title = "Video de Livia";
  v.allow = "encrypted-media; picture-in-picture; fullscreen";
  v.referrerPolicy = "strict-origin-when-cross-origin";
  document.getElementById("video").classList.remove("con-fotos");
  document.getElementById("video").replaceChildren(v);
}

// El botón flotante se esconde cuando ya estás en "Cómo ayudar" o en la portada
const flotante = document.querySelector(".flotante");
const visibles = new Set();
const ojo = new IntersectionObserver((cambios) => {
  cambios.forEach((c) => (c.isIntersecting ? visibles.add(c.target) : visibles.delete(c.target)));
  flotante.classList.toggle("escondido", visibles.size > 0);
});
buscar(".portada, #ayudar, #gracias").forEach((e) => ojo.observe(e));

// ----- Animaciones (no se usan si la persona pidió menos movimiento) -----
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Corazoncitos que salen del botón al copiar
function corazoncitos(boton) {
  if (quieto) return;
  const r = boton.getBoundingClientRect();
  [-34, 0, 34].forEach((x, i) => {
    const c = new Image();
    c.src = "img/dibujos/corazon.svg"; c.alt = ""; c.className = "volando";
    c.style.left = r.left + r.width / 2 + "px"; c.style.top = r.top + "px";
    c.style.setProperty("--x", x + "px"); c.style.animationDelay = i * 0.1 + "s";
    c.addEventListener("animationend", () => c.remove());
    document.body.append(c);
  });
}

// Las fotos que todavía no se ven esperan y aparecen al llegar
if (!quieto) {
  const mostrar = new IntersectionObserver((cambios) => cambios.forEach((c) => {
    if (c.isIntersecting) { c.target.classList.remove("espera"); mostrar.unobserve(c.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  buscar(".marco").forEach((m) => {
    if (m.getBoundingClientRect().top > innerHeight) { m.classList.add("espera"); mostrar.observe(m); }
  });
}
