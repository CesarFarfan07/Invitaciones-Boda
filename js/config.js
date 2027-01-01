/* ============================================================================
   INVITACIÓN DIGITAL DE BODA · CÉSAR & TANYA · CONFIGURACIÓN
   ----------------------------------------------------------------------------
   Todo el contenido de la invitación vive en este archivo.
   · Cambia aquí los textos, fechas, fotos, enlaces y datos.
   · Los comentarios te indican qué hace cada campo.
   · Si prefieres no tocar código, abre  editar.html  (o index.html?editar=1):
     podrás editar los textos haciendo clic sobre ellos, cambiar la fecha y
     hora de la boda, y descargar este archivo ya actualizado.
   · Después de guardar cambios, recarga index.html (Ctrl + F5).

   ⚠️ PENDIENTES ANTES DE COMPARTIR CON TODOS LOS INVITADOS:
      1) ajustes.whatsapp  → vacío a propósito para no mostrar el número de
         ejemplo. Escribe tu número real (solo dígitos, con código de país;
         Perú: 51 + 9 dígitos → "51987654321").
      2) regalos.banco / beneficiario / clabe → vacíos a propósito. Si quieres
         mostrar la opción de transferencia, escribe los datos reales; si no,
         la ventana de Regalos solo mostrará la lluvia de sobres.
      3) ajustes.musica → sigue siendo la melodía instrumental de ejemplo.
         Reemplaza assets/audio/musica.mp3 por la canción de ustedes.
============================================================================ */

window.INVITACION = {

  /* ───────────────────────────── PAREJA ───────────────────────────── */
  pareja: {
    // [ nombre del novio, nombre de la novia ]  → se usa en toda la invitación
    nombres: ["César", "Tanya"]
  },

  /* ─────────────────────── AJUSTES GENERALES ──────────────────────── */
  ajustes: {
    // Número de WhatsApp (código de país + número, SOLO dígitos).
    // ⚠️ PENDIENTE: vacío para desactivar el envío por WhatsApp hasta poner el real.
    // Ej. Perú: 51 987 654 321 → "51987654321" · México: 52 1 55 1234 5678 → "5215512345678"
    // Ahí llegan las confirmaciones y las canciones sugeridas.
    whatsapp: "",

    // Fecha y hora REALES de inicio de la boda: controla la cuenta regresiva,
    // el mensaje del día de la boda y el botón "Agregar al calendario".
    // Evento en Ilo, Perú (UTC-5 todo el año): 21 de agosto de 2027, 2:30 p. m.
    // También puedes cambiarla desde editar.html → botón "Fecha y hora".
    fechaISO: "2027-08-21T14:30:00-05:00",

    // Fecha que se muestra al revelar los círculos y en el bloque de fecha.
    fechaTexto: "SÁBADO 21 DE AGOSTO DE 2027",

    // Música de fondo. Ruta del archivo (mp3) o URL. Déjalo vacío "" si no quieres música.
    musica: "assets/audio/musica.mp3",
    volumen: 0.55,

    // true = muestra la portada "Toca para abrir" antes de la invitación.
    mostrarBienvenida: true
  },

  /* ───────────────────────────── PORTADA ──────────────────────────── */
  portada: {
    // (Opcional) Video de fondo en formato mp4. Si lo dejas vacío se usa la foto.
    // Ej.: "assets/video/nuestro-video.mp4"
    video: "",
    // Foto de portada (se ve a pantalla completa detrás de sus nombres).
    foto: "assets/img/portada.jpg",

    subtitulo: "¡NUESTRA BODA!",
    frase: "Te elijo hoy y por el resto de mi vida",
    hashtag: "#TANYA&CESAR",

    // Textos de la pantalla de bienvenida ("Toca para abrir")
    botonAbrir: "Toca para abrir",
    notaBienvenida: "Activa el sonido para una mejor experiencia"
  },

  /* ─────────────────── GUARDA LA FECHA (RASCA Y GANA) ─────────────── */
  fecha: {
    etiqueta: "GUARDA LA FECHA",
    titulo: "Descubre el gran día",
    instruccion: "Rasca los tres círculos con tu dedo",
    pista: "RASCA",              // texto que aparece sobre el círculo dorado
    dia: "21",   diaEtiqueta: "DÍA",
    mes: "Agosto", mesEtiqueta: "MES",
    anio: "2027", anioEtiqueta: "AÑO",
    textoFinal: "¡Nos vemos el gran día!"
  },

  /* ───────────────────────────── CEREMONIA ────────────────────────── */
  ceremonia: {
    titulo: "Iglesia",
    diaSemana: "Sábado",
    dia: "21",
    mes: "Agosto",         // se muestra entre líneas: — AGOSTO —
    anio: "2027",
    hora: "2:30 PM",
    lugar: "Parroquia Cristo Rey",
    direccion: "Av. Mariano Lino Urquiera con calle Brasil y Estados Unidos",
    boton: "¿Cómo llegar?",
    // Enlace de Google Maps (maps.google.com → Compartir → Copiar enlace)
    mapa: "https://maps.app.goo.gl/wKWKCYZezinebgov6"
  },

  /* ──────────────────────────── CELEBRACIÓN ───────────────────────── */
  celebracion: {
    titulo: "Celebración",
    diaSemana: "Sábado",
    dia: "21",
    mes: "Agosto",
    anio: "2027",
    hora: "4:30 PM",
    lugar: "Salón de Eventos - Portillo Eventos",
    direccion: "Parque Industrial Mz. T Lote 09",
    boton: "¿Cómo llegar?",
    mapa: "https://maps.app.goo.gl/tuMN8gJXFWUc6uFV7"
  },

  /* ─────────────────────── RETRATOS DE NUESTRO AMOR ───────────────── */
  galeria: {
    titulo: "Retratos de",
    tituloScript: "nuestro amor",
    subtitulo: "La clave es disfrutar cada momento",
    // Agrega, quita o reordena fotos. Cada una necesita: src (ruta de la imagen) y pie (texto).
    // Fotos optimizadas para web (máx. 1000 px de ancho aprox.) dentro de assets/img/
    fotos: [
      { src: "assets/img/DSC08812.jpg", pie: "Nuestro comienzo" },
      { src: "assets/img/mwhd7jy0179275.jpg", pie: "La pregunta" },
      { src: "assets/img/IMG-20260708-WA0104.jpg", pie: "Detalles que enamoran" },
      { src: "assets/img/IMG-20260714-WA0253.jpg", pie: "De la mano" },
      { src: "assets/img/IMG-20260713-WA0018.jpg", pie: "Viajes Inolvidables" },
      { src: "assets/img/DSC08937.jpg", pie: "Sorpresa Deseada" }
    ]
  },

  /* ────────────────────────────── MÚSICA ──────────────────────────── */
  musica: {
    titulo: "Música",
    texto: "¿Cuál es la canción que no puede faltar en la lista de reproducción de la fiesta?",
    boton: "Sugerir canción",
    modalTitulo: "Sugerir canción",
    modalTexto: "Ayúdanos a crear la playlist perfecta. ¿Qué canción te haría bailar toda la noche?",
    nombreLabel: "Tu nombre (opcional)",
    nombrePlaceholder: "Tu nombre",
    cancionLabel: "Canción y artista",
    cancionPlaceholder: "Ej. Perfect – Ed Sheeran",
    botonEnviar: "Enviar sugerencia"
  },

  /* ───────────────────────────── DRESS CODE ───────────────────────── */
  dressCode: {
    titulo: "Dress Code",
    etiqueta: "FORMAL ELEGANTE",
    texto: "Un lugar elegante, un jardín mágico… te sugerimos lucir tu mejor outfit.",
    ellosTitulo: "Ellos",
    ellosTexto: "Traje en tonos neutros, camisa y zapatos formales.",
    ellasTitulo: "Ellas",
    ellasTexto: "Vestido largo o midi en tonos suaves, accesorios elegantes.",
    // Ilustración que aparece en la ventana de Dress Code (déjala vacía "" para ocultarla)
    ilustracion: "assets/img/dresscode.svg",
    tonosTitulo: "TONOS SUGERIDOS",
    // Círculos de color sugeridos (nombre + color en formato hexadecimal)
    tonos: [
      { nombre: "Rosa suave", color: "#D8B4B0" },
      { nombre: "Lavanda", color: "#BDB3D1" },
      { nombre: "Terracota", color: "#C58B72" },
      { nombre: "Azul cielo", color: "#A9BFD1" },
      { nombre: "Champagne", color: "#DCC6A0" }
    ],
    reservadosTitulo: "COLORES RESERVADOS",
    reservados: [
      { nombre: "Blanco", color: "#FFFFFF" },
      { nombre: "Marfil", color: "#F3EAD9" },
      { nombre: "Salvia", color: "#A7B59B" },
      { nombre: "Negro", color: "#222222" }
    ],
    nota: "Evita los colores reservados: ¡son solo para la novia!",
    boton: "Ver más",
    enlace: "https://www.pinterest.com/search/pins/?q=formal%20elegante%20boda",
    enlaceTexto: "MÁS IDEAS EN PINTEREST →"
  },

  /* ──────────────────────────── TIPS Y NOTAS ──────────────────────── */
  tips: {
    titulo: "Tips y Notas",
    texto: "Información adicional a considerar",
    boton: "Ver más",
    modalTitulo: "Tips y Notas",
    // Agrega o quita recomendaciones para tus invitados
    items: [
      { titulo: "Llega con tiempo", texto: "La ceremonia comienza puntual a las 2:30 p. m.; te recomendamos llegar 20 minutos antes." },
      { titulo: "Confirma tu asistencia", texto: "Avísanos antes del 14 de junio para preparar todo con cariño." },
      { titulo: "Celebración para adultos", texto: "Queremos que disfrutes la noche sin preocupaciones: la fiesta será solo para adultos." },
      { titulo: "Trae un abrigo ligero", texto: "Parte de la celebración será al aire libre; al caer la noche refresca." },
      { titulo: "A bailar", texto: "Olvídate de todo y ven con toda la energía para bailar hasta el final." }
    ]
  },

  /* ────────────────────────────── REGALOS ─────────────────────────── */
  regalos: {
    titulo: "Regalos",
    texto: "Si quieres darnos algo más que tu hermosa presencia...",
    boton: "Ver más",
    modalTitulo: "Regalos",
    intro: "Tu presencia es nuestro mejor regalo. Si además deseas tener un detalle con nosotros, te dejamos algunas opciones:",
    sobreTitulo: "Lluvia de sobres",
    sobreTexto: "El día de la boda habrá un cofre en la recepción para tus sobres.",
    transferenciaTitulo: "Transferencia",
    // ⚠️ PENDIENTE: datos de ejemplo vaciados a propósito.
    // Si quieres mostrar la opción de transferencia, llena banco, beneficiario y CLABE
    // (ej. BCP: "Banco de Crédito del Perú" · CCI: 20 dígitos). Si todos quedan vacíos,
    // la ventana solo mostrará la lluvia de sobres.
    banco: "",
    beneficiario: "",
    clabe: "",                   // CLABE / CCI / número de cuenta interbancaria
    cuenta: "",                  // opcional: número de cuenta; vacío = no se muestra
    concepto: "Boda César y Tanya",
    gracias: "¡Gracias por ser parte de nuestra historia!"
  },

  /* ─────────────────────── ÁLBUM COMPARTIDO (QR) ──────────────────── */
  album: {
    titulo: "Compartimos este día junto a ti",
    texto: "Queremos ver este día a través de tus ojos: comparte tus fotos y videos en nuestro álbum.",
    // Enlace al álbum (OneDrive, Google Photos, Drive…). El código QR se genera solo.
    url: "https://1drv.ms/f/c/95bb7f63a4cb0862/IgCBYxp_-AdgQJKsA1od0x8GATvKckoMhT1-6p0dfovMxPw?e=iA2frl",
    pieQr: "nuestro álbum",
    instruccionQr: "ESCANEA CON LA CÁMARA DE TU CELULAR",
    boton: "Subir mis fotos",
    boton2: "¿Cómo subo mis fotos?",
    modalTitulo: "¿Cómo subo mis fotos?",
    pasos: [
      "Escanea el código o toca «Subir mis fotos».",
      "Toca el ícono «+» o «Agregar fotos».",
      "Elige tus fotos y videos del día. ¡Listo, ya son parte del álbum!"
    ]
  },

  /* ─────────────────────── CONFIRMACIÓN (RSVP) ────────────────────── */
  confirmacion: {
    titulo: "Confirmación",
    texto: "¿Nos acompañas en este día tan especial?",
    boton: "Confirmar asistencia",
    limite: "CONFIRMA ANTES DEL 14 DE JUNIO DE 2027",
    modalTitulo: "¿Asistes a la celebración?",
    nombreLabel: "Nombre completo",
    nombrePlaceholder: "Tu nombre y apellido",
    asistenciaLabel: "¿Podrás acompañarnos?",
    si: "¡Claro que sí! 🥂",
    no: "No podré 😢",
    pasesLabel: "Número de pases (incluyéndote)",
    mensajeLabel: "Dedicatoria (opcional)",
    mensajePlaceholder: "Escribe un mensaje para los novios…",
    botonEnviar: "Enviar confirmación",
    // {nombre} se reemplaza por el nombre que escriba el invitado.
    graciasSi: "¡Gracias, {nombre}! Nos encantará celebrar contigo. Abre WhatsApp para enviar tu confirmación.",
    graciasNo: "¡Gracias por avisarnos, {nombre}! Te extrañaremos."
  },

  /* ──────────────────────── CIERRE Y CUENTA REGRESIVA ─────────────── */
  cierre: {
    etiqueta: "CON TODO NUESTRO AMOR",
    fecha: "21 · 08 · 2027",     // fecha corta que va dentro de la corona
    faltan: "Faltan",
    diasEtiqueta: "DÍAS",
    horasEtiqueta: "HORAS",
    minutosEtiqueta: "MINUTOS",
    segundosEtiqueta: "SEGUNDOS",
    frase: "para el día más feliz de nuestras vidas",
    mensajeFinal: "¡Hoy es el gran día!",      // se muestra el día de la boda
    mensajePasado: "¡Ya somos esposos!",       // se muestra después de la boda
    pie: "HECHO CON AMOR PARA NUESTROS INVITADOS"
  }
};
