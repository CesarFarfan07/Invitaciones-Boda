/* ============================================================================
   INVITACIÓN DIGITAL DE BODA · LÓGICA PRINCIPAL
   ----------------------------------------------------------------------------
   · Todo el contenido se lee de window.INVITACION (js/config.js).
   · Los cambios del "modo edición" (?editar=1) se guardan en localStorage
     y se pueden descargar como un nuevo js/config.js.
============================================================================ */
(function () {
  "use strict";

  /* ══════════════════════════════ UTILIDADES ══════════════════════════════ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const CLAVE_LOCAL = "invitacion-boda-edicion-v1";
  const CLAVE_SESION = "invitacion-boda-bienvenida-v1";
  const PARAMS = new URLSearchParams(location.search);
  const MODO_EDICION = PARAMS.has("editar") || location.hash === "#editar";
  const MOVIMIENTO_REDUCIDO = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CIRCUNFERENCIA_RELOJ = 2 * Math.PI * 44;

  const esc = (valor) => String(valor ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clonar = (obj) => JSON.parse(JSON.stringify(obj));
  const pad2 = (n) => String(n).padStart(2, "0");
  const inicial = (texto) => { const t = String(texto || "").trim(); return t ? t.charAt(0).toUpperCase() : "·"; };

  /* ────────────────── Fechas y rutas de imágenes (utilidades) ───────────── */
  const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MESES_ES_CAP = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const DIAS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  // Convierte "assets\img\foto.jpg", ".\assets/img/foto.jpg" o "C:\...\assets\img\foto.jpg" → "assets/img/foto.jpg"
  // Las URLs http(s), data: y blob: se dejan intactas.
  function normalizarRutaImagen(valor) {
    let s = String(valor == null ? "" : valor).trim().replace(/\\/g, "/");
    if (!s) return s;
    if (/^(https?:|data:|blob:)/i.test(s)) return s;
    const i = s.toLowerCase().lastIndexOf("assets/img/");
    if (i >= 0) s = s.slice(i);
    return s.replace(/^\.?\//, "");
  }
  function normalizarEstado(e) {
    try {
      if (e.portada && e.portada.foto) e.portada.foto = normalizarRutaImagen(e.portada.foto);
      if (e.galeria && Array.isArray(e.galeria.fotos)) e.galeria.fotos.forEach((f) => { if (f && typeof f === "object" && f.src) f.src = normalizarRutaImagen(f.src); });
      if (e.dressCode && e.dressCode.ilustracion) e.dressCode.ilustracion = normalizarRutaImagen(e.dressCode.ilustracion);
    } catch (err) { /* nada */ }
    return e;
  }
  function normalizarTexto(v) {
    return String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }
  function numeroMes(texto) {
    const t = normalizarTexto(texto);
    if (/^\d{1,2}$/.test(t)) { const n = parseInt(t, 10); return n >= 1 && n <= 12 ? n : 0; }
    if (t === "setiembre") return 9;
    const i = MESES_ES.indexOf(t);
    return i >= 0 ? i + 1 : 0;
  }
  function fechaValida(anio, mes, dia) {
    if (!(anio >= 2000 && anio <= 2100 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31)) return false;
    const d = new Date(Date.UTC(anio, mes - 1, dia));
    return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
  }
  function desglosarFechaISO(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})(T.*)?$/);
    if (!m) return null;
    return { anio: parseInt(m[1], 10), mes: parseInt(m[2], 10), dia: parseInt(m[3], 10), resto: m[4] || "T14:30:00-05:00" };
  }
  // Actualiza todos los textos visibles de la fecha a partir de un día/mes/año dados.
  // `protegidas` permite saltar campos que el usuario acaba de editar a mano.
  function aplicarTextosDeFecha(anio, mes, dia, protegidas, st) {
    const E = st || estado;
    const P = protegidas instanceof Set ? protegidas : new Set();
    const poner = (ruta, valor) => { if (!P.has(ruta)) asignar(E, ruta, valor); };
    const diaSemana = DIAS_ES[new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay()];
    const mesCap = MESES_ES_CAP[mes - 1];
    poner("fecha.dia", String(dia)); poner("fecha.mes", mesCap); poner("fecha.anio", String(anio));
    poner("ajustes.fechaTexto", `${diaSemana.toUpperCase()} ${dia} DE ${mesCap.toUpperCase()} DE ${anio}`);
    ["ceremonia", "celebracion"].forEach((k) => {
      if (E[k]) {
        if ("diaSemana" in E[k]) poner(`${k}.diaSemana`, diaSemana);
        if ("dia" in E[k]) poner(`${k}.dia`, String(dia));
        if ("mes" in E[k]) poner(`${k}.mes`, mesCap);
        if ("anio" in E[k]) poner(`${k}.anio`, String(anio));
      }
    });
    if (E.cierre) poner("cierre.fecha", `${pad2(dia)} · ${pad2(mes)} · ${anio}`);
  }
  // Si el día/mes/año visibles (rasca y gana) no coinciden con la fecha interna de la
  // cuenta regresiva, sincroniza esta última conservando la hora y la zona horaria.
  // Con `propagar = true` también actualiza el resto de textos visibles de la fecha.
  function sincronizarFechaDesdeTextos(propagar, protegidas, st) {
    const E = st || estado;
    const f = E.fecha || {};
    const dia = parseInt(String(f.dia || "").replace(/\D/g, ""), 10);
    const mes = numeroMes(f.mes);
    const anio = parseInt(String(f.anio || "").replace(/\D/g, ""), 10);
    if (!fechaValida(anio, mes, dia)) return false;
    if (!E.ajustes) E.ajustes = {};
    const partes = desglosarFechaISO(E.ajustes.fechaISO);
    const nuevaFecha = `${anio}-${pad2(mes)}-${pad2(dia)}`;
    let cambio = false;
    if (partes) {
      const actual = `${partes.anio}-${pad2(partes.mes)}-${pad2(partes.dia)}`;
      if (actual !== nuevaFecha) { E.ajustes.fechaISO = nuevaFecha + partes.resto; cambio = true; }
    } else {
      E.ajustes.fechaISO = nuevaFecha + "T14:30:00-05:00"; cambio = true;
    }
    if (cambio && propagar) aplicarTextosDeFecha(anio, mes, dia, protegidas, E);
    return cambio;
  }

  function obtener(obj, ruta) {
    return ruta.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }
  function asignar(obj, ruta, valor) {
    const partes = ruta.split(".");
    const ultima = partes.pop();
    let o = obj;
    for (const p of partes) { if (o[p] == null || typeof o[p] !== "object") o[p] = {}; o = o[p]; }
    o[ultima] = valor;
  }
  function fusionar(base, guardado) {
    if (Array.isArray(guardado)) return clonar(guardado);
    if (guardado === null || typeof guardado !== "object") return guardado;
    const salida = (base && typeof base === "object" && !Array.isArray(base)) ? base : {};
    for (const k of Object.keys(guardado)) {
      salida[k] = (k in salida) ? fusionar(salida[k], guardado[k]) : clonar(guardado[k]);
    }
    return salida;
  }
  function cargarEstado() {
    const base = clonar(window.INVITACION || {});
    let resultado = base;
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_LOCAL) || "null");
      if (guardado && typeof guardado === "object") resultado = fusionar(base, guardado);
    } catch (err) { /* sin cambios guardados */ }
    normalizarEstado(resultado);
    sincronizarFechaDesdeTextos(false, null, resultado);
    return resultado;
  }
  function guardarLocal() {
    try { localStorage.setItem(CLAVE_LOCAL, JSON.stringify(estado)); } catch (err) { /* almacenamiento no disponible */ }
  }

  let estado = cargarEstado();
  let modalAbierto = null;
  let focoPrevio = null;
  let promptCtx = null;
  let intervaloReloj = null;
  let observadorRevelado = null;
  let audioEl = null;
  let btnMusica = null;
  let musicaDisponible = true;
  let toastTimer = null;
  let raspadores = [];
  let rafGaleria = 0;
  let indiceGaleria = 0;   // última foto vista/editada en el carrusel (se conserva al redibujar)

  /* ══════════════════════════════ ICONOS SVG ══════════════════════════════ */
  const svg = (contenido) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${contenido}</svg>`;
  const ICONOS = {
    anillos: svg(`<circle cx="18.5" cy="30.5" r="10.5"/><circle cx="29.5" cy="30.5" r="10.5"/><path d="M24 7.2l4.5 4.5L24 16.2l-4.5-4.5z"/><path d="M9.2 11.6l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" fill="currentColor" stroke="none"/><circle cx="39" cy="10.5" r="1.1" fill="currentColor" stroke="none"/>`),
    copa: svg(`<path d="M13 10h22c0 8.5-4.6 13.6-11 13.6S13 18.5 13 10z"/><path d="M24 23.6v13.4"/><path d="M16.5 37h15"/><path d="M34.5 6.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="currentColor" stroke="none"/><circle cx="39.5" cy="16" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="22" r="1" fill="currentColor" stroke="none"/><path d="M30.5 37l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor" stroke="none"/>`),
    camara: svg(`<path d="M8 16.5A4.5 4.5 0 0 1 12.5 12h4l2.2-3.6h10.6L31.5 12h4A4.5 4.5 0 0 1 40 16.5v17A4.5 4.5 0 0 1 35.5 38h-23A4.5 4.5 0 0 1 8 33.5z"/><circle cx="24" cy="25" r="7"/><circle cx="35" cy="19.5" r="1.3" fill="currentColor" stroke="none"/>`),
    musica: svg(`<path d="M18.5 33V12.5l18-4V28"/><ellipse cx="14" cy="33.5" rx="4.7" ry="3.7" transform="rotate(-14 14 33.5)"/><ellipse cx="32" cy="28.5" rx="4.7" ry="3.7" transform="rotate(-14 32 28.5)"/>`),
    colgador: svg(`<path d="M24 12.5a3.4 3.4 0 1 1 3.4-3.4c0 2-3.4 2.3-3.4 5.4"/><path d="M24 14.5L7.6 29.2c-1.4 1.2-.5 3.3 1.3 3.3h30.2c1.8 0 2.7-2.1 1.3-3.3z"/><path d="M15 37.5h18" opacity=".55"/>`),
    notas: svg(`<rect x="11" y="8.5" width="26" height="33" rx="4.5"/><rect x="18" y="5.5" width="12" height="6.5" rx="2.5"/><path d="M17 20.5h14M17 26.5h14M17 32.5h9"/>`),
    regalo: svg(`<rect x="8" y="19" width="32" height="21" rx="3.5"/><path d="M24 19v21M8 27.5h32"/><path d="M24 19c-2.2-6.2-6.4-8.4-9.4-6.2-2.8 2.1.1 6.2 4.4 6.2zM24 19c2.2-6.2 6.4-8.4 9.4-6.2 2.8 2.1-.1 6.2-4.4 6.2z"/>`),
    sobre: svg(`<rect x="7.5" y="12" width="33" height="24" rx="4.5"/><path d="M9 14.5l15 11.5 15-11.5"/>`),
    pin: svg(`<path d="M24 41.5s12.5-11.2 12.5-20.3A12.5 12.5 0 1 0 11.5 21.2C11.5 30.3 24 41.5 24 41.5z"/><circle cx="24" cy="21" r="4.3"/>`),
    copiar: svg(`<rect x="16.5" y="16.5" width="22" height="25" rx="4.5"/><path d="M12 31V12.5A4.5 4.5 0 0 1 16.5 8H30"/>`),
    flechaIzq: svg(`<path d="M29.5 9.5L15 24l14.5 14.5"/>`),
    flechaDer: svg(`<path d="M18.5 9.5L33 24 18.5 38.5"/>`),
    cerrar: svg(`<path d="M13 13l22 22M35 13L13 35"/>`),
    chevronAbajo: svg(`<path d="M10.5 17L24 30.5 37.5 17"/>`),
    check: svg(`<path d="M9.5 25l9.5 9.5L38.5 13"/>`),
    calendario: svg(`<rect x="8" y="11" width="32" height="29.5" rx="5"/><path d="M8 20h32M16.5 7v8M31.5 7v8"/>`),
    ojo: svg(`<path d="M6 24s7-12 18-12 18 12 18 12-7 12-18 12S6 24 6 24z"/><circle cx="24" cy="24" r="5"/>`),
    pluma: svg(`<path d="M9.5 38.5l2.2-9.2L31 10a3.6 3.6 0 0 1 5.1 0l1.8 1.8a3.6 3.6 0 0 1 0 5.1L18.8 36.3z"/><path d="M28.5 12.5l7 7"/>`)
  };
  function icono(nombre) { return ICONOS[nombre] || ""; }
  function coronaIcono(nombre) {
    return `<img class="corona-fondo" src="assets/img/flor-ring.svg" alt="" aria-hidden="true"><span class="corona-icono">${icono(nombre)}</span>`;
  }

  /* ═══════════════════════════ RENDER · PORTADA ═══════════════════════════ */
  function renderPortada(e) {
    const [n1, n2] = e.pareja.nombres;
    const p = e.portada;
    const media = p.video
      ? `<video class="portada-video" autoplay muted loop playsinline preload="metadata" poster="${esc(p.foto)}"><source src="${esc(p.video)}" type="video/mp4"></video>`
      : `<img class="portada-foto" src="${esc(p.foto)}" alt="Foto de ${esc(n1)} y ${esc(n2)}" data-foto="portada.foto" draggable="false">`;
    return `
    <section class="portada" id="portada" aria-label="Portada">
      <div class="portada-media">${media}</div>
      <div class="portada-velo" aria-hidden="true"></div>
      <img class="guirnalda guirnalda-arriba" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <div class="portada-contenido">
        <h1 class="portada-nombres">
          <span class="nombre" data-campo="pareja.nombres.0">${esc(n1)}</span>
          <span class="ampersand" aria-hidden="true">&amp;</span>
          <span class="nombre" data-campo="pareja.nombres.1">${esc(n2)}</span>
        </h1>
        <p class="portada-subtitulo"><span class="linea" aria-hidden="true"></span><span data-campo="portada.subtitulo">${esc(p.subtitulo)}</span><span class="linea" aria-hidden="true"></span></p>
        <p class="portada-frase" data-campo="portada.frase">${esc(p.frase)}</p>
        <p class="portada-hashtag" data-campo="portada.hashtag">${esc(p.hashtag)}</p>
        <a class="portada-scroll" href="#fecha" aria-label="Desliza para descubrir la invitación">${icono("chevronAbajo")}<span>Desliza</span></a>
      </div>
    </section>`;
  }

  /* ═══════════════════════ RENDER · GUARDA LA FECHA ═══════════════════════ */
  function renderFecha(e) {
    const f = e.fecha;
    const celdas = [["dia", "diaEtiqueta", "DÍA"], ["mes", "mesEtiqueta", "MES"], ["anio", "anioEtiqueta", "AÑO"]];
    return `
    <section class="seccion seccion-crema seccion-fecha" id="fecha" aria-label="Guarda la fecha">
      <img class="guirnalda guirnalda-arriba" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <div class="contenido-seccion revelar">
        <p class="etiqueta" data-campo="fecha.etiqueta">${esc(f.etiqueta)}</p>
        <h2 class="titulo-seccion" data-campo="fecha.titulo">${esc(f.titulo)}</h2>
        <p class="instruccion" data-campo="fecha.instruccion">${esc(f.instruccion)}</p>
        <div class="raspadora" role="group" aria-label="Rasca los círculos para revelar la fecha">
          ${celdas.map(([clave, claveEtq, etqAlt]) => `
          <div class="rasp" data-rasp="${clave}" role="button" tabindex="0" aria-label="Rascar para revelar ${etqAlt.toLowerCase()}">
            <span class="rasp-revelado">
              <span class="rasp-valor" data-campo="fecha.${clave}">${esc(f[clave])}</span>
              <span class="rasp-etiqueta" data-campo="fecha.${claveEtq}">${esc(f[claveEtq])}</span>
            </span>
            <canvas class="rasp-lienzo" aria-hidden="true"></canvas>
          </div>`).join("")}
        </div>
        <p class="fecha-final" id="fecha-final"><span class="linea" aria-hidden="true"></span><span data-campo="ajustes.fechaTexto">${esc(e.ajustes.fechaTexto)}</span><span class="linea" aria-hidden="true"></span></p>
        <p class="fecha-frase" data-campo="fecha.textoFinal">${esc(f.textoFinal)}</p>
        <div class="fecha-botones">
          <button type="button" class="enlace-sutil" data-accion="calendario">${icono("calendario")}<span>Agregar al calendario</span></button>
          <button type="button" class="enlace-sutil btn-sin-raspar" data-accion="revelar-todo">${icono("ojo")}<span>Ver la fecha sin rascar</span></button>
        </div>
      </div>
    </section>`;
  }

  /* ══════════════════════ RENDER · TARJETAS (EVENTOS) ═════════════════════ */
  function tarjetaEvento(ev, campo, iconoNombre) {
    return `
    <article class="tarjeta tarjeta-evento revelar">
      <div class="icono-corona">${coronaIcono(iconoNombre)}</div>
      <h3 class="tarjeta-titulo" data-campo="${campo}.titulo">${esc(ev.titulo)}</h3>
      <p class="tarjeta-mes"><span class="linea-corta" aria-hidden="true"></span><span class="etiqueta" data-campo="${campo}.mes">${esc(ev.mes)}</span><span class="linea-corta" aria-hidden="true"></span></p>
      <div class="fecha-caja">
        <span class="fecha-lado fecha-izq" data-campo="${campo}.diaSemana">${esc(ev.diaSemana)}</span>
        <span class="fecha-centro">
          <span class="fecha-dia" data-campo="${campo}.dia">${esc(ev.dia)}</span>
          <span class="fecha-anio" data-campo="${campo}.anio">${esc(ev.anio)}</span>
        </span>
        <span class="fecha-lado fecha-der"><span data-campo="${campo}.hora">${esc(ev.hora)}</span></span>
      </div>
      <p class="tarjeta-lugar" data-campo="${campo}.lugar">${esc(ev.lugar)}</p>
      <p class="tarjeta-dir" data-campo="${campo}.direccion">${esc(ev.direccion)}</p>
      <a class="btn btn-oro" href="${esc(ev.mapa || "#")}" target="_blank" rel="noopener" data-enlace="${campo}.mapa">${icono("pin")}<span data-campo="${campo}.boton">${esc(ev.boton)}</span></a>
    </article>`;
  }

  function tarjetaDetalle(campo, iconoNombre, datos, modalId) {
    return `
    <article class="tarjeta tarjeta-detalle revelar">
      <div class="icono-corona">${coronaIcono(iconoNombre)}</div>
      <h3 class="tarjeta-titulo tarjeta-titulo--serif" data-campo="${campo}.titulo">${esc(datos.titulo)}</h3>
      <p class="tarjeta-texto" data-campo="${campo}.texto">${esc(datos.texto)}</p>
      <span class="btn btn-oro" role="button" tabindex="0" data-accion="abrir-modal" data-modal="${modalId}"><span data-campo="${campo}.boton">${esc(datos.boton)}</span></span>
    </article>`;
  }

  function renderTarjetas(e) {
    return `
    <section class="seccion seccion-oscura seccion-tarjetas" id="eventos" aria-label="Ceremonia, celebración y detalles">
      <div class="tarjetas">
        ${tarjetaEvento(e.ceremonia, "ceremonia", "anillos")}
        ${tarjetaEvento(e.celebracion, "celebracion", "copa")}
        <div class="separador-ornamental revelar" aria-hidden="true">
          <span class="linea"></span><img src="assets/img/flor-corner.svg" alt=""><span class="linea linea--der"></span>
        </div>
        ${tarjetaDetalle("musica", "musica", e.musica, "modal-musica")}
        ${tarjetaDetalle("dressCode", "colgador", e.dressCode, "modal-dress")}
        ${tarjetaDetalle("tips", "notas", e.tips, "modal-tips")}
        ${tarjetaDetalle("regalos", "regalo", e.regalos, "modal-regalos")}
      </div>
    </section>`;
  }

  /* ═══════════════════════════ RENDER · GALERÍA ═══════════════════════════ */
  function renderGaleria(e) {
    const g = e.galeria;
    return `
    <section class="seccion seccion-crema seccion-galeria" id="galeria" aria-label="Galería de recuerdos">
      <img class="guirnalda guirnalda-arriba" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <div class="contenido-seccion revelar">
        <h2 class="titulo-seccion"><span data-campo="galeria.titulo">${esc(g.titulo)}</span><br><span class="titulo-script" data-campo="galeria.tituloScript">${esc(g.tituloScript)}</span></h2>
        <p class="subtitulo" data-campo="galeria.subtitulo">${esc(g.subtitulo)}</p>
        <div class="icono-corona icono-corona--pequena">${coronaIcono("camara")}</div>
      </div>
      <div class="galeria-carrusel">
        <div class="galeria-pista" id="galeria-pista" tabindex="0" aria-label="Fotos de la pareja, desliza para ver más">
          ${(g.fotos || []).map((foto, i) => `
          <figure class="polaroid" data-item-lista="galeria.fotos" data-item-indice="${i}">
            <img src="${esc(foto.src)}" alt="${esc(foto.pie || "Foto de la pareja " + (i + 1))}" data-foto="galeria.fotos.${i}.src" draggable="false">
            <figcaption data-campo="galeria.fotos.${i}.pie">${esc(foto.pie)}</figcaption>
          </figure>`).join("")}
        </div>
        <div class="galeria-controles">
          <button type="button" class="control-redondo" data-accion="galeria-anterior" aria-label="Foto anterior">${icono("flechaIzq")}</button>
          <div class="galeria-puntos" id="galeria-puntos" role="tablist" aria-label="Seleccionar foto"></div>
          <button type="button" class="control-redondo" data-accion="galeria-siguiente" aria-label="Foto siguiente">${icono("flechaDer")}</button>
        </div>
        <div class="editor-slot" data-lista="galeria.fotos"></div>
      </div>
    </section>`;
  }

  /* ══════════════════════════ RENDER · ÁLBUM / QR ═════════════════════════ */
  function renderAlbum(e) {
    const a = e.album;
    return `
    <section class="seccion seccion-oscura seccion-album" id="album" aria-label="Álbum compartido">
      <div class="contenido-seccion revelar">
        <h2 class="titulo-seccion titulo-claro" data-campo="album.titulo">${esc(a.titulo)}</h2>
        <p class="texto-claro" data-campo="album.texto">${esc(a.texto)}</p>
        <a class="qr-marco" href="${esc(a.url || "#")}" target="_blank" rel="noopener" data-enlace="album.url" aria-label="Abrir nuestro álbum compartido">
          <img class="qr-flor" src="assets/img/flor-corner.svg" alt="" aria-hidden="true">
          <span class="qr-caja" id="qr-caja"></span>
          <span class="qr-pie" data-campo="album.pieQr">${esc(a.pieQr)}</span>
        </a>
        <p class="album-instruccion" data-campo="album.instruccionQr">${esc(a.instruccionQr)}</p>
        <a class="btn btn-blanco" href="${esc(a.url || "#")}" target="_blank" rel="noopener" data-enlace="album.url"><span data-campo="album.boton">${esc(a.boton)}</span></a>
        <button type="button" class="enlace-claro" data-accion="abrir-modal" data-modal="modal-album" data-campo="album.boton2">${esc(a.boton2)}</button>
      </div>
    </section>`;
  }

  /* ═══════════════════════════ RENDER · CONFIRMACIÓN ══════════════════════ */
  function renderConfirmacion(e) {
    const c = e.confirmacion;
    return `
    <section class="seccion seccion-crema seccion-confirmacion" id="confirmacion" aria-label="Confirmación de asistencia">
      <img class="guirnalda guirnalda-arriba" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <div class="contenido-seccion revelar">
        <div class="icono-corona">${coronaIcono("sobre")}</div>
        <h2 class="titulo-seccion" data-campo="confirmacion.titulo">${esc(c.titulo)}</h2>
        <p class="subtitulo-grande" data-campo="confirmacion.texto">${esc(c.texto)}</p>
        <span class="btn btn-oro btn-grande" role="button" tabindex="0" data-accion="abrir-modal" data-modal="modal-rsvp"><span data-campo="confirmacion.boton">${esc(c.boton)}</span></span>
        <p class="confirmacion-limite" data-campo="confirmacion.limite">${esc(c.limite)}</p>
      </div>
    </section>`;
  }

  /* ═══════════════════════ RENDER · CIERRE / RELOJ ════════════════════════ */
  function renderReloj(e) {
    const unidades = [["dias", "diasEtiqueta"], ["horas", "horasEtiqueta"], ["minutos", "minutosEtiqueta"], ["segundos", "segundosEtiqueta"]];
    return unidades.map(([clave, etq]) => `
      <div class="reloj-item">
        <div class="reloj-circulo">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle class="reloj-pista" cx="50" cy="50" r="44"/>
            <circle class="reloj-progreso" cx="50" cy="50" r="44" stroke-dasharray="${CIRCUNFERENCIA_RELOJ.toFixed(2)}" stroke-dashoffset="${CIRCUNFERENCIA_RELOJ.toFixed(2)}"/>
          </svg>
          <span class="reloj-numero" data-unidad="${clave}">00</span>
        </div>
        <span class="reloj-etiqueta" data-campo="cierre.${etq}">${esc(e.cierre[etq])}</span>
      </div>`).join("");
  }

  function renderCierre(e) {
    const c = e.cierre;
    const [n1, n2] = e.pareja.nombres;
    return `
    <section class="seccion seccion-crema seccion-cierre" id="cierre" aria-label="Cuenta regresiva">
      <div class="contenido-seccion revelar">
        <p class="etiqueta" data-campo="cierre.etiqueta">${esc(c.etiqueta)}</p>
        <div class="cierre-corona">
          <img src="assets/img/flor-wreath.svg" alt="" aria-hidden="true">
          <div class="cierre-nombres">
            <span class="nombre" data-campo="pareja.nombres.0">${esc(n1)}</span>
            <span class="amp" aria-hidden="true">&amp;</span>
            <span class="nombre" data-campo="pareja.nombres.1">${esc(n2)}</span>
            <span class="cierre-fecha" data-campo="cierre.fecha">${esc(c.fecha)}</span>
          </div>
        </div>
        <div class="cierre-faltan"><span class="linea" aria-hidden="true"></span><span data-campo="cierre.faltan">${esc(c.faltan)}</span><span class="linea" aria-hidden="true"></span></div>
        <div class="reloj" id="reloj" aria-label="Tiempo restante para la boda">${renderReloj(e)}</div>
        <div class="reloj-mensaje" id="reloj-mensaje" hidden><span class="script" data-campo="cierre.mensajeFinal">${esc(c.mensajeFinal)}</span></div>
        <p class="cierre-frase" data-campo="cierre.frase">${esc(c.frase)}</p>
        <div class="pie">
          <span class="pie-monograma">${esc(inicial(n1))} &amp; ${esc(inicial(n2))}</span>
          <span class="pie-linea" aria-hidden="true"></span>
          <span class="pie-texto" data-campo="cierre.pie">${esc(c.pie)}</span>
        </div>
      </div>
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
    </section>`;
  }

  function renderInvitacion(e) {
    return renderPortada(e) + renderFecha(e) + renderTarjetas(e) + renderGaleria(e) + renderAlbum(e) + renderConfirmacion(e) + renderCierre(e);
  }

  /* ══════════════════════════════ MODALES ═════════════════════════════════ */
  function envolturaModal(id, tituloId, contenido, etiquetaExtra = "") {
    return `
    <div class="modal" id="${id}" role="dialog" aria-modal="true" aria-labelledby="${tituloId}" ${etiquetaExtra} hidden>
      <div class="modal-fondo" data-accion="cerrar-modal"></div>
      <div class="modal-panel" role="document">
        <button type="button" class="modal-cerrar" data-accion="cerrar-modal" aria-label="Cerrar">${icono("cerrar")}</button>
        <div class="modal-contenido">${contenido}</div>
      </div>
    </div>`;
  }

  function esColorClaro(color) {
    const hex = String(color || "").replace("#", "");
    const completo = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    if (!/^[0-9a-fA-F]{6}$/.test(completo)) return false;
    const r = parseInt(completo.slice(0, 2), 16), g = parseInt(completo.slice(2, 4), 16), b = parseInt(completo.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.84;
  }

  function renderModales(e) {
    return modalMusica(e) + modalDress(e) + modalTips(e) + modalRegalos(e) + modalAlbum(e) + modalRSVP(e) + modalPrompt() + modalFechaEditor();
  }

  function modalMusica(e) {
    const m = e.musica;
    return envolturaModal("modal-musica", "titulo-modal-musica", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("musica")}</div>
        <h3 class="modal-titulo" id="titulo-modal-musica" data-campo="musica.modalTitulo">${esc(m.modalTitulo)}</h3>
        <p class="modal-texto" data-campo="musica.modalTexto">${esc(m.modalTexto)}</p>
      </div>
      <form class="formulario" data-formulario="musica" novalidate>
        <label class="campo">
          <span class="campo-etiqueta" data-campo="musica.nombreLabel">${esc(m.nombreLabel)}</span>
          <input type="text" name="nombre" maxlength="60" placeholder="${esc(m.nombrePlaceholder)}" autocomplete="name">
        </label>
        <label class="campo">
          <span class="campo-etiqueta" data-campo="musica.cancionLabel">${esc(m.cancionLabel)}</span>
          <input type="text" name="cancion" maxlength="120" placeholder="${esc(m.cancionPlaceholder)}" autocomplete="off" required>
        </label>
        <p class="form-error" role="alert" hidden></p>
        <button type="submit" class="btn btn-oro btn-ancho">${esc(m.botonEnviar)}</button>
      </form>
      <div class="form-exito form-exito-sugerencia" hidden>
        <span class="icono-ok">${icono("check")}</span>
        <p class="script">¡Gracias!</p>
        <p class="exito-texto"></p>
      </div>`);
  }

  function modalDress(e) {
    const dc = e.dressCode;
    const listaTonos = (arreglo, lista) => (arreglo || []).map((t, i) => `
      <li data-item-lista="${lista}" data-item-indice="${i}">
        <span class="tono ${esColorClaro(t.color) ? "tono--claro" : ""}" style="background-color:${esc(t.color)}" data-color="${lista}.${i}.color" title="${esc(t.nombre)}"></span>
        <span class="tono-nombre" data-campo="${lista}.${i}.nombre">${esc(t.nombre)}</span>
      </li>`).join("");
    return envolturaModal("modal-dress", "titulo-modal-dress", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("colgador")}</div>
        <h3 class="modal-titulo" id="titulo-modal-dress" data-campo="dressCode.titulo">${esc(dc.titulo)}</h3>
        <p class="pildora" data-campo="dressCode.etiqueta">${esc(dc.etiqueta)}</p>
      </div>
      <p class="modal-texto" data-campo="dressCode.texto">${esc(dc.texto)}</p>
      ${dc.ilustracion ? `<div class="dress-ilustracion"><img src="${esc(dc.ilustracion)}" alt="Ilustración de vestuario: vestido largo verde salvia y traje beige" data-foto="dressCode.ilustracion" draggable="false"></div>` : ""}
      <div class="dress-columnas">
        <div><h4 data-campo="dressCode.ellosTitulo">${esc(dc.ellosTitulo)}</h4><p data-campo="dressCode.ellosTexto">${esc(dc.ellosTexto)}</p></div>
        <div><h4 data-campo="dressCode.ellasTitulo">${esc(dc.ellasTitulo)}</h4><p data-campo="dressCode.ellasTexto">${esc(dc.ellasTexto)}</p></div>
      </div>
      <hr class="separador">
      <p class="etiqueta etiqueta--centro" data-campo="dressCode.tonosTitulo">${esc(dc.tonosTitulo)}</p>
      <ul class="tonos">${listaTonos(dc.tonos, "dressCode.tonos")}</ul>
      <p class="etiqueta etiqueta--centro" data-campo="dressCode.reservadosTitulo">${esc(dc.reservadosTitulo)}</p>
      <ul class="tonos tonos--reservados">${listaTonos(dc.reservados, "dressCode.reservados")}</ul>
      <p class="modal-nota" data-campo="dressCode.nota">${esc(dc.nota)}</p>
      ${dc.enlace ? `<div class="centrado"><a class="enlace-oro" href="${esc(dc.enlace)}" target="_blank" rel="noopener" data-enlace="dressCode.enlace"><span data-campo="dressCode.enlaceTexto">${esc(dc.enlaceTexto)}</span></a></div>` : ""}`);
  }

  function modalTips(e) {
    const t = e.tips;
    return envolturaModal("modal-tips", "titulo-modal-tips", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("notas")}</div>
        <h3 class="modal-titulo" id="titulo-modal-tips" data-campo="tips.modalTitulo">${esc(t.modalTitulo)}</h3>
      </div>
      <ul class="tips-lista">
        ${(t.items || []).map((it, i) => `
        <li data-item-lista="tips.items" data-item-indice="${i}">
          <span class="tips-num">${pad2(i + 1)}</span>
          <div class="tips-cuerpo">
            <h4 data-campo="tips.items.${i}.titulo">${esc(it.titulo)}</h4>
            <p data-campo="tips.items.${i}.texto">${esc(it.texto)}</p>
          </div>
        </li>`).join("")}
      </ul>
      <div class="editor-slot" data-lista="tips.items"></div>`);
  }

  function modalRegalos(e) {
    const r = e.regalos;
    const campos = [["banco", "Banco", false], ["beneficiario", "Beneficiario", false], ["clabe", "CLABE", true], ["cuenta", "Cuenta", true], ["concepto", "Concepto", false]];
    // La opción de transferencia solo se muestra si hay al menos un dato bancario real
    // (banco, beneficiario, CLABE/CCI o cuenta). El "concepto" por sí solo no la activa.
    const hayTransferencia = ["banco", "beneficiario", "clabe", "cuenta"].some((k) => String(r[k] || "").trim() !== "");
    const filas = hayTransferencia ? campos.filter(([clave]) => String(r[clave] || "").trim() !== "") : [];
    return envolturaModal("modal-regalos", "titulo-modal-regalos", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("regalo")}</div>
        <h3 class="modal-titulo" id="titulo-modal-regalos" data-campo="regalos.modalTitulo">${esc(r.modalTitulo)}</h3>
        <p class="modal-texto" data-campo="regalos.intro">${esc(r.intro)}</p>
      </div>
      <div class="regalo-opcion">
        <h4><span class="mini-icono">${icono("sobre")}</span><span data-campo="regalos.sobreTitulo">${esc(r.sobreTitulo)}</span></h4>
        <p data-campo="regalos.sobreTexto">${esc(r.sobreTexto)}</p>
      </div>
      ${filas.length ? `
      <div class="regalo-opcion">
        <h4><span class="mini-icono">${icono("copiar")}</span><span data-campo="regalos.transferenciaTitulo">${esc(r.transferenciaTitulo)}</span></h4>
        <div class="datos-bancarios">
          ${filas.map(([clave, etiqueta, codigo]) => `
          <div class="dato">
            <div class="dato-info">
              <span class="dato-etiqueta">${etiqueta}</span>
              <span class="dato-valor ${codigo ? "dato-valor--codigo" : ""}" data-campo="regalos.${clave}">${esc(r[clave])}</span>
            </div>
            <button type="button" class="btn-copiar" data-accion="copiar" data-copiar="regalos.${clave}" aria-label="Copiar ${etiqueta}">${icono("copiar")}<span>Copiar</span></button>
          </div>`).join("")}
        </div>
      </div>` : ""}
      <p class="regalos-gracias" data-campo="regalos.gracias">${esc(r.gracias)}</p>`);
  }

  function modalAlbum(e) {
    const a = e.album;
    return envolturaModal("modal-album", "titulo-modal-album", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("camara")}</div>
        <h3 class="modal-titulo" id="titulo-modal-album" data-campo="album.modalTitulo">${esc(a.modalTitulo)}</h3>
      </div>
      <ol class="pasos">
        ${(a.pasos || []).map((paso, i) => `
        <li data-item-lista="album.pasos" data-item-indice="${i}">
          <span class="paso-num">${i + 1}</span>
          <p data-campo="album.pasos.${i}">${esc(paso)}</p>
        </li>`).join("")}
      </ol>
      <div class="editor-slot" data-lista="album.pasos"></div>
      <div class="centrado" style="margin-top:18px">
        <a class="btn btn-oro" href="${esc(a.url || "#")}" target="_blank" rel="noopener" data-enlace="album.url">${icono("camara")}<span data-campo="album.boton">${esc(a.boton)}</span></a>
      </div>`);
  }

  function modalRSVP(e) {
    const c = e.confirmacion;
    return envolturaModal("modal-rsvp", "titulo-modal-rsvp", `
      <div class="modal-cabecera">
        <div class="icono-corona">${coronaIcono("sobre")}</div>
        <h3 class="modal-titulo" id="titulo-modal-rsvp" data-campo="confirmacion.modalTitulo">${esc(c.modalTitulo)}</h3>
      </div>
      <form class="formulario" data-formulario="rsvp" novalidate>
        <label class="campo">
          <span class="campo-etiqueta" data-campo="confirmacion.nombreLabel">${esc(c.nombreLabel)}</span>
          <input type="text" name="nombre" maxlength="80" placeholder="${esc(c.nombrePlaceholder)}" autocomplete="name" required>
        </label>
        <fieldset class="campo campo-fieldset">
          <legend class="campo-etiqueta" data-campo="confirmacion.asistenciaLabel">${esc(c.asistenciaLabel)}</legend>
          <div class="radios">
            <label class="radio-opcion"><input type="radio" name="asistencia" value="si"><span data-campo="confirmacion.si">${esc(c.si)}</span></label>
            <label class="radio-opcion"><input type="radio" name="asistencia" value="no"><span data-campo="confirmacion.no">${esc(c.no)}</span></label>
          </div>
        </fieldset>
        <label class="campo" data-campo-pases>
          <span class="campo-etiqueta" data-campo="confirmacion.pasesLabel">${esc(c.pasesLabel)}</span>
          <select name="pases">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === 2 ? "selected" : ""}>${n} ${n === 1 ? "pase" : "pases"}</option>`).join("")}</select>
        </label>
        <label class="campo">
          <span class="campo-etiqueta" data-campo="confirmacion.mensajeLabel">${esc(c.mensajeLabel)}</span>
          <textarea name="mensaje" rows="3" maxlength="400" placeholder="${esc(c.mensajePlaceholder)}"></textarea>
        </label>
        <p class="form-error" role="alert" hidden></p>
        <button type="submit" class="btn btn-oro btn-ancho">${esc(c.botonEnviar)}</button>
        <p class="form-nota">Se abrirá WhatsApp con tu respuesta lista para enviar.</p>
      </form>
      <div class="form-exito form-exito-rsvp" hidden>
        <span class="icono-ok">${icono("check")}</span>
        <p class="script" id="rsvp-exito-titulo">¡Gracias!</p>
        <p id="rsvp-exito-texto"></p>
        <button type="button" class="btn btn-oro" data-accion="cerrar-modal">Cerrar</button>
      </div>`);
  }

  function modalPrompt() {
    return envolturaModal("modal-prompt", "prompt-titulo", `
      <h3 class="modal-titulo" id="prompt-titulo" style="text-align:left;margin-bottom:6px">Editar</h3>
      <p class="modal-texto" id="prompt-ayuda"></p>
      <form id="form-prompt" class="formulario" novalidate>
        <label class="campo"><input type="text" id="prompt-input" autocomplete="off" spellcheck="false"></label>
        <div class="prompt-preview" id="prompt-preview" hidden>
          <div class="prompt-preview-marco"><img id="prompt-preview-img" alt="Vista previa de la imagen"></div>
          <span class="prompt-preview-estado" id="prompt-preview-estado"></span>
        </div>
        <div class="prompt-botones">
          <button type="submit" class="btn btn-oro btn-ancho">Guardar</button>
          <button type="button" class="btn btn-fantasma" data-accion="cerrar-modal">Cancelar</button>
        </div>
      </form>`);
  }

  function modalFechaEditor() {
    return envolturaModal("modal-fecha-editor", "titulo-fecha-editor", `
      <h3 class="modal-titulo" id="titulo-fecha-editor" style="text-align:left;margin-bottom:6px">Fecha y hora de la boda</h3>
      <p class="modal-texto" style="text-align:left;margin-bottom:4px">Esto controla la <strong>cuenta regresiva</strong>, el mensaje del día de la boda y el archivo de calendario. Si cambias la fecha aquí, se actualizan también los textos visibles (rasca y gana, Iglesia, Celebración y cierre).</p>
      <form id="form-fecha-editor" class="formulario" novalidate>
        <label class="campo">
          <span class="campo-etiqueta">Fecha de la boda</span>
          <input type="date" id="fecha-editor-dia" required>
        </label>
        <div class="fila-doble">
          <label class="campo">
            <span class="campo-etiqueta">Hora de inicio</span>
            <input type="time" id="fecha-editor-hora" required>
          </label>
          <label class="campo">
            <span class="campo-etiqueta">Zona horaria</span>
            <select id="fecha-editor-zona">
              <option value="-05:00">Perú / Colombia (–05:00)</option>
              <option value="-06:00">México Centro (–06:00)</option>
              <option value="-07:00">México Pacífico (–07:00)</option>
              <option value="-08:00">Baja California (–08:00)</option>
              <option value="-04:00">Bolivia / Chile (–04:00)</option>
              <option value="-03:00">Argentina / Brasil (–03:00)</option>
              <option value="+02:00">España verano (+02:00)</option>
              <option value="+01:00">España invierno (+01:00)</option>
            </select>
          </label>
        </div>
        <p class="form-nota" style="text-align:left;margin-top:-2px">Al aplicar se actualizan también los textos visibles de la fecha: los tres círculos (día, mes, año), la fecha del rasca y gana, las tarjetas de Iglesia y Celebración, y la fecha del cierre.</p>
        <p class="form-error" id="fecha-editor-error" role="alert" hidden></p>
        <div class="prompt-botones">
          <button type="submit" class="btn btn-oro btn-ancho">Aplicar fecha</button>
          <button type="button" class="btn btn-fantasma" data-accion="cerrar-modal">Cancelar</button>
        </div>
        <p class="form-nota">Las horas que se muestran en las tarjetas (ej. 2:30 PM y 4:30 PM) se cambian tocando ese texto directamente.</p>
      </form>`);
  }

  /* ══════════════════════════ RENDER · BIENVENIDA ═════════════════════════ */
  function renderBienvenidaHTML(e) {
    const [n1, n2] = e.pareja.nombres;
    return `
      <div class="bienvenida-fondo" aria-hidden="true"></div>
      <img class="guirnalda guirnalda-arriba" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <img class="guirnalda guirnalda-abajo" src="assets/img/flor-garland.svg" alt="" aria-hidden="true">
      <div class="bienvenida-contenido">
        <div class="bienvenida-corona" aria-hidden="true">
          <img src="assets/img/flor-wreath.svg" alt="">
          <span>${esc(inicial(n1))} &amp; ${esc(inicial(n2))}</span>
        </div>
        <p class="bienvenida-nombres">${esc(n1)} &amp; ${esc(n2)}</p>
        <p class="bienvenida-fecha">${esc(e.cierre.fecha)}</p>
        <button type="button" class="btn btn-oro" data-accion="abrir-bienvenida">${icono("sobre")}<span data-campo="portada.botonAbrir">${esc(e.portada.botonAbrir)}</span></button>
        <p class="bienvenida-nota">${icono("musica")}<span data-campo="portada.notaBienvenida">${esc(e.portada.notaBienvenida)}</span></p>
      </div>`;
  }

  /* ═════════════════════ RENDER GLOBAL + INICIALIZACIÓN ══════════════════ */
  function actualizarTituloYFondo() {
    const [n1, n2] = estado.pareja.nombres;
    document.title = `${n1} & ${n2} · Nuestra Boda`;
    const desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", `Invitación digital de la boda de ${n1} y ${n2}. ${estado.ajustes.fechaTexto}. ¡Te esperamos!`);
    const og = $('meta[property="og:title"]');
    if (og) og.setAttribute("content", `${n1} & ${n2} · Nuestra Boda`);
    let foto = String(estado.portada.foto || "");
    try { foto = new URL(foto, location.href).href; } catch (err) { /* dejamos la ruta tal cual */ }
    document.body.style.setProperty("--foto-portada", `url("${foto.replace(/"/g, "%22")}")`);
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) {
      const iniciales = encodeURIComponent(`${inicial(n1)}&amp;${inicial(n2)}`);
      favicon.setAttribute("href", `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='48' fill='%23f7f1e8' stroke='%23b8935a' stroke-width='4'/%3E%3Ctext x='50' y='66' text-anchor='middle' font-family='Georgia,serif' font-size='44' fill='%23866538'%3E${iniciales}%3C/text%3E%3C/svg%3E`);
    }
  }

  function renderBienvenida() {
    const cont = $("#bienvenida");
    let yaVista = false;
    try { yaVista = sessionStorage.getItem(CLAVE_SESION) === "1"; } catch (err) { yaVista = false; }
    const mostrar = !MODO_EDICION && estado.ajustes.mostrarBienvenida !== false && !yaVista;
    cont.innerHTML = renderBienvenidaHTML(estado);
    cont.hidden = !mostrar;
    cont.classList.remove("saliendo");
    document.body.classList.toggle("bienvenida-abierta", mostrar);
    if (mostrar) window.scrollTo(0, 0);
  }

  function renderTodo(opciones = {}) {
    const modalPrevio = modalAbierto;
    cerrarModalesSinFoco();
    $("#invitacion").innerHTML = renderInvitacion(estado);
    $("#modal-raiz").innerHTML = renderModales(estado);
    renderBienvenida();
    actualizarTituloYFondo();
    aplicarMusica();
    inicializarRaspar();
    inicializarGaleria();
    inicializarQR();
    inicializarReloj();
    inicializarRevelado();
    if (MODO_EDICION) activarEdicion();
    const reabrir = opciones.reabrirModal === true ? modalPrevio : opciones.reabrirModal;
    if (reabrir && document.getElementById(reabrir)) abrirModal(reabrir, true);
  }

  /* ══════════════════════════════ MÚSICA ══════════════════════════════════ */
  function aplicarMusica() {
    if (!audioEl) return;
    const ruta = String(estado.ajustes.musica || "").trim();
    if (!ruta) {
      try { audioEl.pause(); } catch (err) { /* nada */ }
      audioEl.removeAttribute("src");
      musicaDisponible = false;
      if (btnMusica) btnMusica.hidden = true;
      return;
    }
    if (audioEl.getAttribute("src") !== ruta) {
      audioEl.setAttribute("src", ruta);
      try { audioEl.load(); } catch (err) { /* nada */ }
      musicaDisponible = true;
    }
    audioEl.volume = Math.min(1, Math.max(0, Number(estado.ajustes.volumen) || 0.55));
    if (btnMusica) btnMusica.hidden = !musicaDisponible;
  }
  function actualizarBotonMusica() {
    if (!btnMusica || !audioEl) return;
    const sonando = !audioEl.paused && !audioEl.ended;
    btnMusica.classList.toggle("sonando", sonando);
    btnMusica.setAttribute("aria-pressed", sonando ? "true" : "false");
    btnMusica.setAttribute("aria-label", sonando ? "Pausar música" : "Reproducir música");
  }
  function iniciarMusica() {
    if (!audioEl || !musicaDisponible || !audioEl.getAttribute("src")) return;
    const promesa = audioEl.play();
    if (promesa && typeof promesa.then === "function") {
      promesa.then(actualizarBotonMusica).catch(() => actualizarBotonMusica());
    } else {
      actualizarBotonMusica();
    }
  }
  function alternarMusica() {
    if (!audioEl || !musicaDisponible) return;
    if (audioEl.paused) iniciarMusica(); else audioEl.pause();
    actualizarBotonMusica();
  }

  /* ════════════════════════════ RASCA Y GANA ══════════════════════════════ */
  function revelarTodas() {
    const seccion = $(".seccion-fecha");
    if (!seccion) return;
    const botones = $$(".rasp", seccion);
    let nuevas = 0;
    botones.forEach((el) => { if (el.dataset.revelado !== "1") { el.dataset.revelado = "1"; el.classList.add("revelada"); nuevas++; } });
    seccion.classList.add("revelada");
    if (nuevas > 0) { Petalos.rafaga(26); }
  }

  function crearRaspar(elemento, alRevelar) {
    const lienzo = $(".rasp-lienzo", elemento);
    if (!lienzo) return null;
    const ctx = lienzo.getContext("2d", { willReadFrequently: true });
    let punteroActivo = false;
    let ultimo = null;
    let movido = 0;
    const pintar = () => {
      const rect = elemento.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
      lienzo.width = w; lienzo.height = h;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);

      // Foil dorado
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#e8d5ac");
      grad.addColorStop(0.3, "#d3b37e");
      grad.addColorStop(0.55, "#c19a62");
      grad.addColorStop(0.78, "#d7ba88");
      grad.addColorStop(1, "#b48f57");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Brillo
      const rad = ctx.createRadialGradient(w * 0.33, h * 0.27, w * 0.04, w * 0.33, h * 0.27, w * 0.82);
      rad.addColorStop(0, "rgba(255,255,255,.45)");
      rad.addColorStop(0.45, "rgba(255,255,255,0)");
      rad.addColorStop(1, "rgba(95,62,26,.22)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Textura de foil
      let semilla = 7;
      const rnd = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
      const puntos = Math.round(w * 0.9);
      for (let i = 0; i < puntos; i++) {
        const x = rnd() * w, y = rnd() * h, rr = 0.5 + rnd() * 1.3;
        ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${(0.05 + rnd() * 0.1).toFixed(2)})` : `rgba(110,75,35,${(0.04 + rnd() * 0.08).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
      }

      // Aros interiores
      ctx.lineWidth = Math.max(1, 1.6 * dpr);
      ctx.strokeStyle = "rgba(255,255,255,.5)";
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 7 * dpr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(110,75,35,.28)";
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 10 * dpr, 0, Math.PI * 2); ctx.stroke();

      // Estrella
      const estrella = (cx, cy, r) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
        ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
        ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
        ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
        ctx.fill();
      };
      ctx.fillStyle = "rgba(255,255,255,.92)";
      estrella(w / 2, h * 0.33, w * 0.07);

      // Texto "RASCA"
      const pista = String(estado.fecha.pista || "RASCA").toUpperCase();
      ctx.fillStyle = "rgba(255,255,255,.96)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${Math.max(9, w * 0.098)}px Jost, "Segoe UI", Arial, sans-serif`;
      try { ctx.letterSpacing = `${(w * 0.022).toFixed(1)}px`; } catch (err) { /* no soportado */ }
      ctx.shadowColor = "rgba(90,60,25,.4)";
      ctx.shadowBlur = 3 * dpr;
      ctx.shadowOffsetY = 1 * dpr;
      ctx.fillText(pista, w / 2 + (w * 0.011), h * 0.54);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      try { ctx.letterSpacing = "0px"; } catch (err) { /* no soportado */ }

      // Línea inferior
      ctx.strokeStyle = "rgba(255,255,255,.6)";
      ctx.lineWidth = Math.max(1, 1.3 * dpr);
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.66);
      ctx.lineTo(w * 0.64, h * 0.66);
      ctx.stroke();
    };

    const pos = (ev) => {
      const r = lienzo.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * (lienzo.width / r.width), y: (ev.clientY - r.top) * (lienzo.height / r.height) };
    };
    const raspar = (a, b) => {
      const radio = Math.max(13, lienzo.width * 0.135);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = radio * 1.9;
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x, b.y, radio, 0, Math.PI * 2); ctx.fillStyle = "rgba(0,0,0,1)"; ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    };
    const progreso = () => {
      const paso = 6;
      let total = 0, claros = 0;
      try {
        const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
        for (let y = 0; y < lienzo.height; y += paso) {
          for (let x = 0; x < lienzo.width; x += paso) {
            total++;
            if (datos[(y * lienzo.width + x) * 4 + 3] < 128) claros++;
          }
        }
      } catch (err) { return 1; }
      return total ? claros / total : 0;
    };
    const revelar = () => {
      if (elemento.dataset.revelado === "1") return;
      elemento.dataset.revelado = "1";
      elemento.classList.add("revelada");
      elemento.setAttribute("aria-label", "Fecha revelada");
      alRevelar();
    };

    lienzo.addEventListener("pointerdown", (ev) => {
      if (elemento.dataset.revelado === "1") return;
      ev.preventDefault();
      punteroActivo = true;
      ultimo = pos(ev);
      raspar(ultimo, ultimo);
      try { lienzo.setPointerCapture(ev.pointerId); } catch (err) { /* nada */ }
    });
    lienzo.addEventListener("pointermove", (ev) => {
      if (!punteroActivo || elemento.dataset.revelado === "1") return;
      const p = pos(ev);
      movido += Math.hypot(p.x - ultimo.x, p.y - ultimo.y);
      raspar(ultimo, p);
      ultimo = p;
      if (movido > 8 * (lienzo.width / 108) && progreso() > 0.34) revelar();
    });
    const soltar = () => { punteroActivo = false; };
    lienzo.addEventListener("pointerup", soltar);
    lienzo.addEventListener("pointercancel", soltar);
    lienzo.addEventListener("lostpointercapture", soltar);
    elemento.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); revelar(); }
    });
    elemento.addEventListener("dblclick", revelar);

    pintar();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!movido && elemento.dataset.revelado !== "1") pintar(); }).catch(() => {});
    }
    return { repintarSiLimpio: () => { if (!movido && elemento.dataset.revelado !== "1") pintar(); } };
  }

  function inicializarRaspar() {
    raspadores = [];
    if (MODO_EDICION) return;
    const seccion = $(".seccion-fecha");
    if (!seccion) return;
    $$(".rasp", seccion).forEach((el) => {
      const r = crearRaspar(el, () => {
        const todos = $$(".rasp", seccion);
        if (todos.every((x) => x.dataset.revelado === "1")) {
          seccion.classList.add("revelada");
          Petalos.rafaga(26);
        }
      });
      if (r) raspadores.push(r);
    });
    const btn = $(".btn-sin-raspar", seccion);
    if (btn) btn.addEventListener("click", revelarTodas);
  }

  /* ══════════════════════════════ GALERÍA ═════════════════════════════════ */
  function centrarFotoGaleria(pista, el, suave) {
    if (!pista || !el) return;
    const pr = pista.getBoundingClientRect(), er = el.getBoundingClientRect();
    const left = pista.scrollLeft + (er.left - pr.left) + er.width / 2 - pista.clientWidth / 2;
    if (suave) pista.scrollTo({ left, behavior: MOVIMIENTO_REDUCIDO ? "auto" : "smooth" });
    else pista.scrollLeft = left;
  }

  function moverGaleria(dir, indice) {
    const pista = $("#galeria-pista");
    if (!pista) return;
    const fotos = $$(".polaroid", pista);
    if (!fotos.length) return;
    let actual = fotos.findIndex((f) => f.classList.contains("actual"));
    if (actual < 0) actual = Math.max(0, Math.min(fotos.length - 1, indiceGaleria));
    const destino = typeof indice === "number" ? Math.max(0, Math.min(fotos.length - 1, indice)) : (actual + dir + fotos.length) % fotos.length;
    indiceGaleria = destino;
    centrarFotoGaleria(pista, fotos[destino], true);
  }

  function inicializarGaleria() {
    const pista = $("#galeria-pista");
    const puntos = $("#galeria-puntos");
    if (!pista || !puntos) return;
    const fotos = $$(".polaroid", pista);
    // Si la foto activa ya no existe (p. ej. se quitó), ajustamos el índice.
    if (indiceGaleria >= fotos.length) indiceGaleria = Math.max(0, fotos.length - 1);
    puntos.innerHTML = fotos.map((_, i) => `<button type="button" class="punto" role="tab" aria-label="Ir a la foto ${i + 1}" data-accion="ir-foto" data-indice="${i}"></button>`).join("");
    let actual = -1;
    const actualizar = () => {
      if (!fotos.length) return;
      const pr = pista.getBoundingClientRect();
      const centro = pr.left + pr.width / 2;
      let mejor = 0, menor = Infinity;
      fotos.forEach((f, i) => {
        const r = f.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - centro);
        if (d < menor) { menor = d; mejor = i; }
      });
      indiceGaleria = mejor;
      if (mejor !== actual) {
        actual = mejor;
        fotos.forEach((f, i) => f.classList.toggle("actual", i === actual));
        $$(".punto", puntos).forEach((p, i) => {
          p.classList.toggle("activo", i === actual);
          p.setAttribute("aria-selected", i === actual ? "true" : "false");
        });
      }
    };
    pista.addEventListener("scroll", () => {
      cancelAnimationFrame(rafGaleria);
      rafGaleria = requestAnimationFrame(actualizar);
    }, { passive: true });
    pista.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") { ev.preventDefault(); moverGaleria(1); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); moverGaleria(-1); }
    });
    // Conserva la foto que se estaba viendo/editando antes de redibujar (evita que el
    // carrusel "regrese" a la primera foto cada vez que se guarda un cambio).
    const posicionar = () => {
      const el = fotos[Math.max(0, Math.min(fotos.length - 1, indiceGaleria))];
      if (!el) return;
      centrarFotoGaleria(pista, el, false);
      actualizar();
    };
    posicionar();
    requestAnimationFrame(posicionar);
  }

  /* ════════════════════════════════ QR ════════════════════════════════════ */
  function inicializarQR() {
    const caja = $("#qr-caja");
    if (!caja) return;
    const url = String(estado.album.url || "").trim() || "https://ejemplo.com";
    try {
      if (typeof window.qrcode !== "function") throw new Error("Sin librería QR");
      const qr = window.qrcode(0, "M");
      qr.addData(url);
      qr.make();
      caja.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true, alt: "Código QR para abrir el álbum" });
    } catch (err) {
      caja.innerHTML = `<p class="qr-error">Abre el álbum en:<br><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>`;
    }
  }

  /* ═══════════════════════════════ RELOJ ══════════════════════════════════ */
  function actualizarReloj() {
    const reloj = document.getElementById("reloj");
    const msg = document.getElementById("reloj-mensaje");
    if (!reloj || !msg) return;
    const faltanEl = $(".cierre-faltan");
    const objetivo = new Date(estado.ajustes.fechaISO).getTime();
    const ahora = Date.now();
    const restante = (isNaN(objetivo) ? 0 : objetivo) - ahora;
    if (restante <= 0) {
      reloj.hidden = true;
      if (faltanEl) faltanEl.hidden = true;
      msg.hidden = false;
      const clave = !isNaN(objetivo) && (ahora - objetivo) < 36 * 3600 * 1000 ? "mensajeFinal" : "mensajePasado";
      const span = msg.querySelector("[data-campo]");
      if (span) { span.textContent = estado.cierre[clave]; span.dataset.campo = `cierre.${clave}`; }
      if (intervaloReloj) { clearInterval(intervaloReloj); intervaloReloj = null; }
      return;
    }
    reloj.hidden = false;
    if (faltanEl) faltanEl.hidden = false;
    msg.hidden = true;
    const seg = Math.floor(restante / 1000);
    const dias = Math.floor(seg / 86400), horas = Math.floor((seg % 86400) / 3600), minutos = Math.floor((seg % 3600) / 60), segundos = seg % 60;
    const datos = [
      ["dias", dias, Math.min(1, dias / 365)],
      ["horas", horas, horas / 24],
      ["minutos", minutos, minutos / 60],
      ["segundos", segundos, segundos / 60]
    ];
    datos.forEach(([clave, valor, fraccion]) => {
      const num = reloj.querySelector(`.reloj-numero[data-unidad="${clave}"]`);
      if (num) num.textContent = pad2(valor);
      const prog = reloj.querySelector(`.reloj-progreso[data-unidad="${clave}"]`);
      if (prog) prog.style.strokeDashoffset = String(CIRCUNFERENCIA_RELOJ * (1 - Math.max(0, Math.min(1, fraccion))));
    });
  }

  function inicializarReloj() {
    if (intervaloReloj) { clearInterval(intervaloReloj); intervaloReloj = null; }
    const reloj = document.getElementById("reloj");
    if (!reloj) return;
    $$(".reloj-progreso", reloj).forEach((c, i) => { c.dataset.unidad = ["dias", "horas", "minutos", "segundos"][i] || ""; });
    actualizarReloj();
    if (!reloj.hidden) intervaloReloj = setInterval(actualizarReloj, 1000);
  }

  /* ═══════════════════════ APARICIÓN AL DESPLAZAR ═════════════════════════ */
  function inicializarRevelado() {
    const elementos = $$(".revelar");
    if (observadorRevelado) { observadorRevelado.disconnect(); observadorRevelado = null; }
    if (MODO_EDICION || MOVIMIENTO_REDUCIDO || !("IntersectionObserver" in window)) {
      elementos.forEach((el) => el.classList.add("visible"));
      return;
    }
    observadorRevelado = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("visible"); observadorRevelado.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    elementos.forEach((el) => observadorRevelado.observe(el));
  }

  /* ══════════════════════════════ PÉTALOS ═════════════════════════════════ */
  const Petalos = {
    canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
    base: [], rafagaParticulas: [], iniciado: false, corriendo: false, ultimo: 0, tiempo: 0,
    tonos: [
      { c: "255,253,248", a: 0.88 },
      { c: "252,239,227", a: 0.82 },
      { c: "246,226,219", a: 0.74 }
    ],
    init() {
      this.canvas = document.getElementById("petalos");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.redimensionar();
      window.addEventListener("resize", () => this.redimensionar());
      if (MOVIMIENTO_REDUCIDO) return;
      this.crearBase();
      this.iniciado = true;
      requestAnimationFrame((t) => this.bucle(t));
    },
    limites() {
      const app = document.getElementById("invitacion");
      if (!app) return { x0: 0, x1: this.w };
      const r = app.getBoundingClientRect();
      return { x0: Math.max(0, r.left + 4), x1: Math.min(this.w, r.right - 4) };
    },
    escala() {
      return Math.max(0.72, Math.min(1.15, this.w / 480));
    },
    redimensionar() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth; this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      if (this.ctx) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },
    nuevoPetalo(desdeArriba) {
      const lim = this.limites();
      const esc = this.escala();
      const s = (4.8 + Math.random() * 5.2) * esc;
      return {
        x: lim.x0 + Math.random() * Math.max(10, lim.x1 - lim.x0),
        y: desdeArriba ? -20 - Math.random() * this.h * 0.35 : Math.random() * this.h,
        s, vy: (0.4 + Math.random() * 0.55) * esc, viento: (Math.random() - 0.5) * 0.16,
        sway: (0.3 + Math.random() * 0.65) * esc, fase: Math.random() * 6.28, vfase: 0.012 + Math.random() * 0.02,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
        flip: Math.random() * 6.28, vflip: (Math.random() - 0.5) * 0.03,
        tono: this.tonos[Math.floor(Math.random() * this.tonos.length)]
      };
    },
    crearBase() {
      const cantidad = this.w > 520 ? 15 : 11;
      this.base = [];
      for (let i = 0; i < cantidad; i++) {
        const p = this.nuevoPetalo(false);
        p.y = Math.random() * this.h;
        this.base.push(p);
      }
    },
    rafaga(n = 20) {
      if (MOVIMIENTO_REDUCIDO || !this.ctx) return;
      const lim = this.limites();
      const cx = (lim.x0 + lim.x1) / 2, cy = this.h * 0.4;
      const esc = this.escala();
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const vel = (2.2 + Math.random() * 4.4) * esc;
        this.rafagaParticulas.push({
          x: cx + (Math.random() - 0.5) * 80, y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 2.4 * esc,
          s: (5 + Math.random() * 5) * esc, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.14,
          flip: Math.random() * 6.28, vflip: (Math.random() - 0.5) * 0.12,
          vida: 150 + Math.random() * 80, tono: this.tonos[Math.floor(Math.random() * this.tonos.length)], a: 0.9
        });
      }
    },
    dibujar(p, alfa = 1) {
      const ctx = this.ctx, s = p.s;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const cos = Math.cos(p.flip);
      ctx.scale((cos < 0 ? -1 : 1) * Math.max(0.2, Math.abs(cos)), 1);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.82, -s * 0.58, s * 0.8, s * 0.42, 0, s);
      ctx.bezierCurveTo(-s * 0.8, s * 0.42, -s * 0.76, -s * 0.58, 0, -s);
      ctx.closePath();
      ctx.fillStyle = `rgba(${p.tono.c},${(Math.min(1, p.a || p.tono.a) * alfa).toFixed(3)})`;
      ctx.shadowColor = "rgba(70,45,25,.28)";
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.fill();
      ctx.restore();
    },
    bucle(t) {
      if (!this.ctx) return;
      const dt = Math.min(2.6, this.ultimo ? (t - this.ultimo) / 16.667 : 1);
      this.ultimo = t;
      this.tiempo += dt;
      const ctx = this.ctx, w = this.w, h = this.h;
      ctx.clearRect(0, 0, w, h);
      const lim = this.limites();
      // pétalos base
      for (const p of this.base) {
        p.fase += p.vfase * dt;
        p.x += (Math.sin(p.fase) * p.sway + p.viento + Math.sin(this.tiempo * 0.004) * 0.08) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += p.vflip * dt;
        if (p.y > h + 26) {
          Object.assign(p, this.nuevoPetalo(true));
        }
        if (p.x < lim.x0 - 10) p.x = lim.x1 + 6;
        if (p.x > lim.x1 + 10) p.x = lim.x0 - 6;
        this.dibujar(p);
      }
      // ráfaga
      for (let i = this.rafagaParticulas.length - 1; i >= 0; i--) {
        const p = this.rafagaParticulas[i];
        p.vy += 0.055 * dt;
        p.vx *= Math.pow(0.992, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += p.vflip * dt;
        p.vida -= dt;
        if (p.vida <= 0 || p.y > h + 30) { this.rafagaParticulas.splice(i, 1); continue; }
        this.dibujar(p, Math.min(1, p.vida / 45));
      }
      requestAnimationFrame((tt) => this.bucle(tt));
    }
  };

  /* ═════════════════════════ WELCOME / BIENVENIDA ═════════════════════════ */
  function abrirInvitacion() {
    const cont = $("#bienvenida");
    if (!cont || cont.hidden) return;
    cont.classList.add("saliendo");
    document.body.classList.remove("bienvenida-abierta");
    try { sessionStorage.setItem(CLAVE_SESION, "1"); } catch (err) { /* nada */ }
    window.setTimeout(() => { cont.hidden = true; }, MOVIMIENTO_REDUCIDO ? 60 : 900);
    iniciarMusica();
    Petalos.rafaga(22);
    window.scrollTo(0, 0);
  }

  /* ═══════════════════════════════ MODALES ════════════════════════════════ */
  function abrirModal(id, sinFoco) {
    const m = document.getElementById(id);
    if (!m) return;
    if (modalAbierto && modalAbierto !== id) {
      const otro = document.getElementById(modalAbierto);
      if (otro) otro.hidden = true;
    }
    const activo = document.activeElement;
    if (!sinFoco && activo && !m.contains(activo)) focoPrevio = activo;
    modalAbierto = id;
    m.hidden = false;
    document.body.classList.add("modal-abierto");
    if (!sinFoco) {
      window.setTimeout(() => {
        const cerrar = m.querySelector(".modal-cerrar");
        if (cerrar && modalAbierto === id) { try { cerrar.focus({ preventScroll: true }); } catch (err) { /* nada */ } }
      }, 40);
    }
  }
  function cerrarModal() {
    if (!modalAbierto) return;
    const eraPrompt = modalAbierto === "modal-prompt";
    const volver = eraPrompt && promptCtx && promptCtx.desdeModal ? promptCtx.desdeModal : null;
    const m = document.getElementById(modalAbierto);
    if (m) m.hidden = true;
    modalAbierto = null;
    promptCtx = null;
    document.body.classList.remove("modal-abierto");
    if (volver && document.getElementById(volver)) { abrirModal(volver, true); return; }
    if (focoPrevio && document.contains(focoPrevio)) { try { focoPrevio.focus({ preventScroll: true }); } catch (err) { /* nada */ } }
    focoPrevio = null;
  }
  function cerrarModalesSinFoco() {
    $$(".modal").forEach((m) => { m.hidden = true; });
    modalAbierto = null;
    promptCtx = null;
    document.body.classList.remove("modal-abierto");
  }

  /* ═══════════════════════════ UTILIDADES DE UI ═══════════════════════════ */
  function toast(mensaje, duracion = 2800) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = mensaje;
    el.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove("visible"); toastTimer = null; }, duracion);
  }

  async function copiarTexto(texto) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(texto); return true; }
    } catch (err) { /* probamos el método alternativo */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = texto; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, texto.length);
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (err) { return false; }
  }

  async function copiarDato(ruta, boton) {
    if (MODO_EDICION) recolectarCambiosTexto();
    const valor = String(obtener(estado, ruta) ?? "").trim();
    if (!valor) return;
    const ok = await copiarTexto(valor);
    const etiqueta = boton.querySelector("span");
    if (ok) {
      boton.classList.add("copiado");
      if (etiqueta) etiqueta.textContent = "¡Copiado!";
      toast("Copiado al portapapeles");
      setTimeout(() => { boton.classList.remove("copiado"); if (etiqueta) etiqueta.textContent = "Copiar"; }, 1900);
    } else {
      toast("No se pudo copiar. Mantén presionado el texto para copiarlo.");
    }
  }

  function abrirWhatsApp(texto) {
    const numero = String(estado.ajustes.whatsapp || "").replace(/\D/g, "");
    if (!numero) { toast("El envío por WhatsApp aún no está habilitado."); return false; }
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    const ventana = window.open(url, "_blank", "noopener");
    if (!ventana) { window.location.href = url; }
    return true;
  }

  function enviarSugerencia(form) {
    const nombre = (form.elements["nombre"].value || "").trim();
    const cancion = (form.elements["cancion"].value || "").trim();
    const error = form.querySelector(".form-error");
    if (!cancion) {
      if (error) { error.hidden = false; error.textContent = "Escribe el nombre de la canción y el artista."; }
      form.elements["cancion"].focus();
      return;
    }
    if (error) error.hidden = true;
    const [n1, n2] = estado.pareja.nombres;
    const texto = `Hola, soy ${nombre || "un invitado"}. Quiero sugerir esta canción para la boda de ${n1} y ${n2}: ${cancion} 🎶`;
    const abierto = abrirWhatsApp(texto);
    if (!abierto) {
      if (error) { error.hidden = false; error.textContent = "El envío por WhatsApp aún no está habilitado. Escríbenos directamente, ¡gracias!"; }
      return;
    }
    const exito = form.parentElement.querySelector(".form-exito-sugerencia");
    if (exito) {
      const t = exito.querySelector(".exito-texto");
      if (t) t.textContent = `¡Gracias${nombre ? ", " + nombre : ""}! Tu sugerencia está lista para enviarse por WhatsApp.`;
      exito.hidden = false;
      form.hidden = true;
    }
    Petalos.rafaga(10);
  }

  function enviarRSVP(form) {
    const c = estado.confirmacion;
    const nombre = (form.elements["nombre"].value || "").trim();
    const asistenciaInput = form.querySelector('input[name="asistencia"]:checked');
    const asistencia = asistenciaInput ? asistenciaInput.value : "";
    const pases = parseInt(form.elements["pases"].value, 10) || 1;
    const mensaje = (form.elements["mensaje"].value || "").trim();
    const error = form.querySelector(".form-error");
    const mostrarError = (texto) => { if (error) { error.hidden = false; error.textContent = texto; } };
    if (nombre.length < 2) { mostrarError("Escribe tu nombre para poder identificarte."); form.elements["nombre"].focus(); return; }
    if (!asistencia) { mostrarError("Selecciona si podrás acompañarnos."); return; }
    if (error) error.hidden = true;
    const [n1, n2] = estado.pareja.nombres;
    let texto;
    if (asistencia === "si") {
      texto = `Hola, soy ${nombre}. ¡Confirmo mi asistencia a la boda de ${n1} y ${n2}! 🥂 Seremos ${pases} ${pases === 1 ? "persona" : "personas"} en total.` + (mensaje ? ` Mensaje: ${mensaje}` : "");
    } else {
      texto = `Hola, soy ${nombre}. Lamento avisarte que no podré asistir a la boda de ${n1} y ${n2} 😢.` + (mensaje ? ` Mensaje: ${mensaje}` : "");
    }
    const abierto = abrirWhatsApp(texto);
    if (!abierto) {
      if (error) { error.hidden = false; error.textContent = "El envío por WhatsApp aún no está habilitado. Escríbenos directamente, ¡gracias!"; }
      return;
    }
    const panel = form.parentElement.querySelector(".form-exito-rsvp");
    if (panel) {
      const plantilla = asistencia === "si" ? c.graciasSi : c.graciasNo;
      const titulo = panel.querySelector("#rsvp-exito-titulo");
      const cuerpo = panel.querySelector("#rsvp-exito-texto");
      if (titulo) titulo.textContent = asistencia === "si" ? "¡Confirmado!" : "¡Gracias por avisarnos!";
      if (cuerpo) cuerpo.textContent = String(plantilla || "").replace(/\{nombre\}/g, nombre);
      form.hidden = true;
      panel.hidden = false;
    }
    Petalos.rafaga(asistencia === "si" ? 24 : 8);
  }

  function icalEsc(texto) {
    return String(texto || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }
  function descargarCalendario() {
    const inicio = new Date(estado.ajustes.fechaISO);
    if (isNaN(inicio.getTime())) { toast("Revisa la fecha y hora en ajustes.fechaISO"); return; }
    const fin = new Date(inicio.getTime() + 4 * 3600 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const [n1, n2] = estado.pareja.nombres;
    const lineas = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion Digital de Boda//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:boda-${inicio.getTime()}@invitacion`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(inicio)}`,
      `DTEND:${fmt(fin)}`,
      `SUMMARY:${icalEsc(`Boda de ${n1} y ${n2}`)}`,
      `LOCATION:${icalEsc(`${estado.ceremonia.lugar}, ${estado.ceremonia.direccion}`)}`,
      `DESCRIPTION:${icalEsc(`¡Te esperamos! Ceremonia a las ${estado.ceremonia.hora} en ${estado.ceremonia.lugar}. Celebración a las ${estado.celebracion.hora} en ${estado.celebracion.lugar}.`)}`,
      "END:VEVENT", "END:VCALENDAR"
    ];
    const blob = new Blob([lineas.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `boda-${String(n1).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    toast("Archivo de calendario descargado 📅");
  }

  /* ═════════════════════════ MODO EDICIÓN EN LÍNEA ════════════════════════ */
  const LISTAS_EDITOR = {
    // La foto nueva se agrega duplicando la primera existente (así nunca queda una imagen rota);
    // después se toca la foto para cambiar su archivo.
    "galeria.fotos": { texto: "＋ Agregar foto", nuevo: () => ({ src: (estado.galeria && estado.galeria.fotos[0] && estado.galeria.fotos[0].src) || "assets/img/portada.jpg", pie: "Nuevo recuerdo" }) },
    "tips.items": { texto: "＋ Agregar tip", nuevo: () => ({ titulo: "Nuevo tip", texto: "Escribe aquí tu recomendación." }) },
    "album.pasos": { texto: "＋ Agregar paso", nuevo: (i) => `Escribe aquí el paso ${i + 1}.` },
    "dressCode.tonos": { texto: null, nuevo: null },
    "dressCode.reservados": { texto: null, nuevo: null }
  };

  function edicionKeydown(ev) {
    if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); ev.currentTarget.blur(); }
    else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); ev.currentTarget.blur(); }
  }
  function edicionPaste(ev) {
    ev.preventDefault();
    const texto = ((ev.clipboardData || window.clipboardData).getData("text/plain") || "").replace(/\s+/g, " ");
    try { document.execCommand("insertText", false, texto); } catch (err) { /* nada */ }
  }

  function recolectarCambiosTexto() {
    // Primero detectamos todos los cambios comparando contra el estado actual
    // (un mismo campo puede aparecer en varios lugares, p. ej. los nombres).
    const cambios = [];
    $$("#invitacion [data-campo], #modal-raiz [data-campo], #bienvenida [data-campo]").forEach((el) => {
      const ruta = el.dataset.campo;
      if (!ruta) return;
      const anterior = String(obtener(estado, ruta) ?? "").replace(/\s+/g, " ").trim();
      // textContent (no innerText) para que text-transform: uppercase del CSS no altere lo leído.
      const nuevo = String(el.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      if (nuevo !== anterior) cambios.push({ ruta, nuevo });
    });
    const rutasEditadas = new Set(cambios.map((c) => c.ruta));
    cambios.forEach(({ ruta, nuevo }) => asignar(estado, ruta, nuevo));
    // Si se editó el día/mes/año visibles (rasca y gana), la cuenta regresiva y el
    // resto de textos de fecha se actualizan solos (respetando lo editado a mano aquí).
    const tocaFecha = rutasEditadas.has("fecha.dia") || rutasEditadas.has("fecha.mes") || rutasEditadas.has("fecha.anio");
    sincronizarFechaDesdeTextos(tocaFecha, rutasEditadas);
  }

  function activarEdicion() {
    $$("#invitacion [data-campo], #modal-raiz [data-campo], #bienvenida [data-campo]").forEach((el) => {
      el.setAttribute("contenteditable", "true");
      el.setAttribute("spellcheck", "false");
      el.dataset.placeholder = "Escribe aquí…";
      el.addEventListener("keydown", edicionKeydown);
      el.addEventListener("paste", edicionPaste);
    });
    $$(".editor-slot[data-lista]").forEach((slot) => {
      const cfg = LISTAS_EDITOR[slot.dataset.lista];
      if (!cfg || !cfg.nuevo) return;
      slot.innerHTML = `<button type="button" class="btn-lista" data-accion="agregar-item" data-lista="${slot.dataset.lista}">${esc(cfg.texto)}</button>`;
    });
    $$("[data-item-lista]").forEach((item) => {
      const lista = item.dataset.itemLista;
      const arreglo = obtener(estado, lista);
      if (!Array.isArray(arreglo) || arreglo.length <= 1) return;
      if (item.querySelector(":scope > .quitar-item")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quitar-item";
      b.dataset.accion = "quitar-item";
      b.dataset.lista = lista;
      b.dataset.indice = item.dataset.itemIndice;
      b.title = "Quitar";
      b.setAttribute("aria-label", "Quitar elemento");
      b.textContent = "✕";
      item.appendChild(b);
    });
  }

  function modalDeFondo() {
    return modalAbierto && modalAbierto !== "modal-prompt" ? modalAbierto : null;
  }
  function actualizarPreviewFoto(valor) {
    const caja = $("#prompt-preview");
    if (!caja || caja.hidden) return;
    const img = $("#prompt-preview-img");
    const estadoTxt = $("#prompt-preview-estado");
    const ruta = normalizarRutaImagen(valor);
    if (!ruta) {
      img.removeAttribute("src");
      caja.dataset.estado = "vacio";
      if (estadoTxt) estadoTxt.textContent = "Escribe la ruta de una imagen para verla aquí.";
      return;
    }
    caja.dataset.estado = "cargando";
    if (estadoTxt) estadoTxt.textContent = "Buscando imagen…";
    img.onload = () => {
      if (caja.dataset.estado === "vacio") return;
      caja.dataset.estado = "ok";
      if (estadoTxt) estadoTxt.textContent = `Vista previa ✓ (${img.naturalWidth} × ${img.naturalHeight} px)`;
    };
    img.onerror = () => {
      caja.dataset.estado = "error";
      if (estadoTxt) estadoTxt.textContent = "No se encontró la imagen en esa ruta. Revisa el nombre del archivo dentro de assets/img.";
    };
    img.src = ruta;
  }

  function prepararPrompt(titulo, ayuda, valor, placeholder) {
    $("#prompt-titulo").textContent = titulo;
    $("#prompt-ayuda").textContent = ayuda;
    const input = $("#prompt-input");
    input.value = valor || "";
    input.placeholder = placeholder;
    const previa = $("#prompt-preview");
    if (previa) previa.hidden = true;
    abrirModal("modal-prompt");
    setTimeout(() => { try { input.focus(); input.select(); } catch (err) { /* nada */ } }, 80);
  }

  function pedirFoto(ruta) {
    promptCtx = { ruta, tipo: "foto", desdeModal: modalDeFondo() };
    const mGal = /^galeria\.fotos\.(\d+)\.src$/.exec(ruta);
    let titulo = "Cambiar imagen";
    if (mGal) {
      const total = (estado.galeria && estado.galeria.fotos ? estado.galeria.fotos.length : 0);
      titulo = `Cambiar imagen · foto ${Number(mGal[1]) + 1} de ${total}`;
    } else if (ruta === "portada.foto") titulo = "Cambiar foto de portada";
    else if (ruta === "dressCode.ilustracion") titulo = "Cambiar ilustración de Dress Code";
    prepararPrompt(
      titulo,
      "Escribe la ruta de una imagen dentro de assets/img (ej. assets/img/mi-foto.jpg) o una URL que empiece con https://. También puedes pegar la ruta completa de tu PC: se tomará automáticamente la parte assets/img/…",
      normalizarRutaImagen(obtener(estado, ruta) || ""),
      "assets/img/mi-foto.jpg"
    );
    const previa = $("#prompt-preview");
    if (previa) { previa.hidden = false; actualizarPreviewFoto($("#prompt-input").value); }
  }
  function pedirEnlace(ruta) {
    promptCtx = { ruta, tipo: "enlace", desdeModal: modalDeFondo() };
    prepararPrompt(
      "Editar enlace",
      "Pega aquí la dirección completa (ej. https://maps.google.com/...). Si lo dejas vacío, el botón no llevará a ningún lado.",
      obtener(estado, ruta) || "",
      "https://…"
    );
  }
  function pedirColor(ruta) {
    promptCtx = { ruta, tipo: "color", desdeModal: modalDeFondo() };
    prepararPrompt("Editar color", "Escribe el color en formato hexadecimal (ej. #A7B59B).", obtener(estado, ruta) || "", "#A7B59B");
  }

  function guardarPrompt() {
    if (!promptCtx) { cerrarModal(); return; }
    const input = $("#prompt-input");
    let valor = String(input.value || "").trim();
    const tipo = promptCtx.tipo;
    const ruta = promptCtx.ruta;
    if (tipo === "color") {
      if (valor && !valor.startsWith("#")) valor = "#" + valor;
      if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(valor)) { toast("Color no válido. Usa formato hexadecimal, ej. #A7B59B"); input.focus(); return; }
    }
    if (tipo === "foto") {
      valor = normalizarRutaImagen(valor);
      // Si es una foto de la galería, dejamos el carrusel en esa misma foto tras guardar.
      const mGal = /^galeria\.fotos\.(\d+)\.src$/.exec(ruta);
      if (mGal) indiceGaleria = Number(mGal[1]);
    }
    recolectarCambiosTexto();
    asignar(estado, ruta, valor);
    guardarLocal();
    const reabrir = promptCtx.desdeModal || null;
    promptCtx = null;
    renderTodo({ reabrirModal: reabrir });
    if (tipo === "foto") {
      const mGal = /^galeria\.fotos\.(\d+)\.src$/.exec(ruta);
      if (mGal) {
        const total = estado.galeria.fotos.length;
        toast(`Foto ${Number(mGal[1]) + 1} de ${total} actualizada ✓`);
      } else {
        toast("Imagen actualizada ✓");
      }
    }
    else if (tipo === "enlace") toast("Enlace actualizado ✓");
    else toast("Color actualizado ✓");
  }

  /* ─────────────── Fecha y hora de la boda (control del editor) ─────────── */
  function abrirModalFecha() {
    const f = desglosarFechaISO(estado.ajustes && estado.ajustes.fechaISO) || { anio: new Date().getFullYear(), mes: 1, dia: 1, resto: "T14:30:00-05:00" };
    const mHora = f.resto.match(/T(\d{2}):(\d{2})/);
    const mOff = f.resto.match(/([+-]\d{2}:\d{2}|Z)$/);
    $("#fecha-editor-dia").value = `${f.anio}-${pad2(f.mes)}-${pad2(f.dia)}`;
    $("#fecha-editor-hora").value = mHora ? `${mHora[1]}:${mHora[2]}` : "14:30";
    const sel = $("#fecha-editor-zona");
    const off = mOff ? (mOff[1] === "Z" ? "+00:00" : mOff[1]) : "-05:00";
    if (!Array.from(sel.options).some((o) => o.value === off)) {
      const o = document.createElement("option"); o.value = off; o.textContent = `Zona actual (${off})`; sel.appendChild(o);
    }
    sel.value = off;
    const err = $("#fecha-editor-error");
    if (err) err.hidden = true;
    abrirModal("modal-fecha-editor");
  }
  function guardarFechaEditor() {
    const fecha = $("#fecha-editor-dia").value;
    const hora = $("#fecha-editor-hora").value || "14:30";
    const zona = $("#fecha-editor-zona").value || "-05:00";
    const err = $("#fecha-editor-error");
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    const h = /^(\d{2}):(\d{2})/.exec(hora);
    if (!m || !fechaValida(Number(m[1]), Number(m[2]), Number(m[3]))) {
      if (err) { err.hidden = false; err.textContent = "Elige una fecha válida."; }
      return;
    }
    if (!h) { if (err) { err.hidden = false; err.textContent = "Elige una hora válida."; } return; }
    recolectarCambiosTexto();
    estado.ajustes.fechaISO = `${m[1]}-${m[2]}-${m[3]}T${h[1]}:${h[2]}:00${zona}`;
    aplicarTextosDeFecha(Number(m[1]), Number(m[2]), Number(m[3]));
    guardarLocal();
    renderTodo();
    toast("Fecha y cuenta regresiva actualizadas ✓");
  }

  function descargarTexto(contenido, nombreArchivo) {
    const blob = new Blob([contenido], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nombreArchivo;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  function exportarConfig() {
    const fecha = new Date().toLocaleString("es-MX");
    const [n1, n2] = estado.pareja.nombres;
    const contenido = `/* ============================================================================
   INVITACIÓN DIGITAL DE BODA · ${n1} & ${n2} · CONFIGURACIÓN
   Generada desde el modo edición el ${fecha}.
   Reemplaza el archivo js/config.js por este y recarga index.html (Ctrl + F5).
   Nota: si antes guardaste cambios en el navegador, entra a editar.html
   y pulsa "Restablecer" para que se vea exactamente lo que hay en este archivo.
============================================================================ */

window.INVITACION = ${JSON.stringify(estado, null, 2)};
`;
    descargarTexto(contenido, "config.js");
  }

  /* ══════════════════════════ ACCIONES (CLICKS) ═══════════════════════════ */
  function ejecutarAccion(accion, el, ev) {
    switch (accion) {
      case "abrir-bienvenida": abrirInvitacion(); break;
      case "abrir-modal": abrirModal(el.dataset.modal); break;
      case "cerrar-modal": cerrarModal(); break;
      case "revelar-todo": revelarTodas(); break;
      case "calendario": descargarCalendario(); break;
      case "galeria-anterior": moverGaleria(-1); break;
      case "galeria-siguiente": moverGaleria(1); break;
      case "ir-foto": moverGaleria(0, Number(el.dataset.indice)); break;
      case "copiar": copiarDato(el.dataset.copiar, el); break;
      case "abrir-fecha-editor": abrirModalFecha(); break;
      case "guardar-edicion":
        recolectarCambiosTexto(); guardarLocal(); renderTodo(); toast("Cambios guardados en este navegador ✓");
        break;
      case "descargar-config":
        recolectarCambiosTexto(); guardarLocal(); exportarConfig(); renderTodo();
        toast("Descargado config.js → reemplaza js/config.js por este archivo");
        break;
      case "restablecer-edicion":
        if (window.confirm("¿Quitar todos los cambios guardados en este navegador y volver a la configuración original?")) {
          try { localStorage.removeItem(CLAVE_LOCAL); } catch (err) { /* nada */ }
          location.href = location.pathname + "?editar=1";
        }
        break;
      case "salir-edicion":
        recolectarCambiosTexto(); guardarLocal(); location.href = location.pathname;
        break;
      case "agregar-item": {
        recolectarCambiosTexto();
        const lista = el.dataset.lista;
        const cfg = LISTAS_EDITOR[lista];
        const arreglo = obtener(estado, lista);
        if (cfg && cfg.nuevo && Array.isArray(arreglo)) {
          arreglo.push(cfg.nuevo(arreglo.length));
          if (lista === "galeria.fotos") indiceGaleria = arreglo.length - 1;
          guardarLocal();
          renderTodo({ reabrirModal: true });
        }
        break;
      }
      case "quitar-item": {
        recolectarCambiosTexto();
        const lista = el.dataset.lista;
        const indice = Number(el.dataset.indice);
        const arreglo = obtener(estado, lista);
        if (Array.isArray(arreglo) && arreglo.length > 1 && indice >= 0 && indice < arreglo.length) {
          arreglo.splice(indice, 1);
          if (lista === "galeria.fotos" && indice < indiceGaleria) indiceGaleria = Math.max(0, indiceGaleria - 1);
          guardarLocal();
          renderTodo({ reabrirModal: true });
        }
        break;
      }
      default: break;
    }
  }

  function manejarClic(ev) {
    const objetivo = ev.target instanceof Element ? ev.target : null;
    if (!objetivo) return;

    if (MODO_EDICION) {
      const color = objetivo.closest("[data-color]");
      if (color) { ev.preventDefault(); ev.stopPropagation(); pedirColor(color.dataset.color); return; }
      const campo = objetivo.closest("[data-campo]");
      const enlace = objetivo.closest("[data-enlace]");
      const foto = objetivo.closest("[data-foto]");
      if (campo && enlace) { ev.preventDefault(); return; }          // editar el texto de un enlace sin navegar
      if (foto && !campo) { ev.preventDefault(); ev.stopPropagation(); pedirFoto(foto.dataset.foto); return; }
      if (enlace && !campo) { ev.preventDefault(); ev.stopPropagation(); pedirEnlace(enlace.dataset.enlace); return; }
      const accionEl = objetivo.closest("[data-accion]");
      if (!accionEl) return;
      if (campo && accionEl.matches('[role="button"]')) { ev.preventDefault(); return; } // editar etiqueta, no ejecutar
      ejecutarAccion(accionEl.dataset.accion, accionEl, ev);
      return;
    }

    const accionEl = objetivo.closest("[data-accion]");
    if (accionEl) ejecutarAccion(accionEl.dataset.accion, accionEl, ev);
  }

  function manejarSubmit(ev) {
    const form = ev.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.matches('[data-formulario="musica"]')) { ev.preventDefault(); enviarSugerencia(form); }
    else if (form.matches('[data-formulario="rsvp"]')) { ev.preventDefault(); enviarRSVP(form); }
    else if (form.id === "form-prompt") { ev.preventDefault(); guardarPrompt(); }
    else if (form.id === "form-fecha-editor") { ev.preventDefault(); guardarFechaEditor(); }
  }

  function manejarInput(ev) {
    const objetivo = ev.target;
    if (objetivo instanceof HTMLInputElement && objetivo.id === "prompt-input") {
      const previa = $("#prompt-preview");
      if (previa && !previa.hidden) actualizarPreviewFoto(objetivo.value);
    }
  }

  function manejarChange(ev) {
    const input = ev.target;
    if (input instanceof HTMLInputElement && input.name === "asistencia" && input.closest('[data-formulario="rsvp"]')) {
      const form = input.closest("form");
      if (form) form.querySelectorAll(".radio-opcion").forEach((etiqueta) => {
        const radio = etiqueta.querySelector('input[type="radio"]');
        etiqueta.classList.toggle("seleccionado", !!(radio && radio.checked));
      });
      const bloque = form ? form.querySelector("[data-campo-pases]") : null;
      if (bloque) bloque.style.display = input.value === "no" ? "none" : "";
      const error = form ? form.querySelector(".form-error") : null;
      if (error && input.value) error.hidden = true;
    }
  }

  function manejarTeclado(ev) {
    if (ev.key === "Escape" && modalAbierto) { ev.preventDefault(); cerrarModal(); return; }
    if (ev.key === "Tab" && modalAbierto) {
      const m = document.getElementById(modalAbierto);
      if (!m) return;
      const foc = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', m)
        .filter((el) => !el.disabled && el.offsetParent !== null && !el.hasAttribute("hidden"));
      if (!foc.length) return;
      const primero = foc[0], ultimo = foc[foc.length - 1];
      if (ev.shiftKey && document.activeElement === primero) { ev.preventDefault(); ultimo.focus(); }
      else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primero.focus(); }
      return;
    }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target instanceof Element && !ev.target.isContentEditable) {
      const rb = ev.target.closest('[role="button"][data-accion]');
      if (rb) { ev.preventDefault(); ejecutarAccion(rb.dataset.accion, rb, ev); }
    }
  }

  /* ══════════════════════════════ ARRANQUE ════════════════════════════════ */
  function iniciar() {
    audioEl = $("#audio-fondo");
    btnMusica = $("#btn-musica");
    if (btnMusica) {
      btnMusica.innerHTML = icono("musica");
      btnMusica.addEventListener("click", alternarMusica);
    }
    if (audioEl) {
      audioEl.addEventListener("play", actualizarBotonMusica);
      audioEl.addEventListener("pause", actualizarBotonMusica);
      audioEl.addEventListener("ended", actualizarBotonMusica);
      audioEl.addEventListener("error", () => {
        if (!audioEl.getAttribute("src")) return;
        musicaDisponible = false;
        if (btnMusica) btnMusica.hidden = true;
      });
    }
    document.addEventListener("click", manejarClic);
    document.addEventListener("submit", manejarSubmit);
    document.addEventListener("input", manejarInput);
    document.addEventListener("change", manejarChange);
    document.addEventListener("keydown", manejarTeclado);

    if (MODO_EDICION) {
      document.body.classList.add("modo-edicion");
      const barra = $("#barra-edicion");
      if (barra) {
        barra.hidden = false;
        const etiqueta = barra.querySelector(".barra-etiqueta");
        if (etiqueta) etiqueta.innerHTML = `${icono("pluma")}<span>Modo edición</span>`;
      }
    }

    renderTodo();
    Petalos.init();
    if (MODO_EDICION) {
      setTimeout(() => toast("Toca cualquier texto para editarlo. Los recuadros punteados son editables ✎", 4200), 900);
    }
    window.addEventListener("resize", () => { raspadores.forEach((r) => r.repintarSiLimpio && r.repintarSiLimpio()); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
