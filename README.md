# Invitación digital de boda · César & Tanya

Invitación de boda digital **tipo experiencia móvil vertical**, inspirada en el modelo de reel que compartiste: portada con foto/video y música, “rasca y gana” para descubrir la fecha, tarjetas de iglesia y celebración, galería tipo polaroid, música, dress code, tips, regalos, álbum colaborativo con código QR, confirmación de asistencia (RSVP) y cuenta regresiva final con corona floral.

- **Invitación publicada:** <https://cesarfarfan07.github.io/Invitaciones-Boda/>
- **Repositorio:** <https://github.com/CesarFarfan07/Invitaciones-Boda>
- Todo el contenido vive en **`js/config.js`**. También incluye un **modo edición visual** (`editar.html`) para cambiar textos, fecha y hora de la boda, fotos, enlaces y colores desde el navegador, sin tocar código.

## Estado actual de los datos

| Dato | Estado |
|---|---|
| Nombres | César & Tanya ✔ |
| Fecha y hora | **Sábado 21 de agosto de 2027, 2:30 p. m.** (hora Perú, UTC−5) ✔ — controla la cuenta regresiva |
| Iglesia | Parroquia Cristo Rey ✔ (con enlace de Google Maps) |
| Celebración | Salón de Eventos – Portillo Eventos ✔ (con enlace de Google Maps) |
| Fotos | Portada + 6 fotos reales de la galería ✔ (optimizadas para web) |
| Álbum / QR | Enlace real de OneDrive ✔ |
| Hashtag | `#TANYA&CESAR` ✔ |
| **WhatsApp** | ⚠️ **Pendiente**: vacío a propósito para no mostrar el número de ejemplo. Confirmaciones y sugerencias de canciones muestran un aviso hasta configurarlo. |
| **Regalos** | ⚠️ **Pendiente**: solo se muestra “Lluvia de sobres”. Los datos bancarios están vacíos para no mostrar cuentas de ejemplo; al llenarlos aparece la opción “Transferencia”. |
| **Música** | La melodía instrumental es de ejemplo; reemplaza `assets/audio/musica.mp3` por la canción de ustedes. |

> La guía paso a paso para editar todo está en [`GUIA-DE-EDICION.md`](GUIA-DE-EDICION.md).

---

## 1. Cómo verla

- **Doble clic en `index.html`** (funciona sin instalar nada y sin internet).
- Opcional: servir la carpeta con un servidor local:
  ```bash
  npx serve .
  # o
  python -m http.server 8080
  ```
- Se ve mejor en el celular. En escritorio se muestra centrada como una columna vertical con fondo difuminado.
- Para publicar en internet solo hay que subir la carpeta `invitacion-digital/` completa a cualquier hosting estático. No necesita build ni servidor especial.

## 2. Cómo editarla

### Opción A · Modo edición visual (recomendada para cambios rápidos)

1. Abre **`editar.html`** (o `index.html?editar=1`).
2. Aparece una barra arriba: **Modo edición · Guardar · Fecha y hora · Ver invitación · Descargar config.js · Restablecer**.
3. **Toca cualquier texto** con recuadro punteado y escríbelo. Enter para terminar.
4. **Toca una foto** (recuadro punteado dorado): se abre una ventana con **vista previa** donde escribes otra ruta o URL. Acepta rutas como `assets/img/mi-foto.jpg`, URLs `https://…` y también rutas de Windows (`assets\img\mi-foto.jpg` o `C:\…\assets\img\mi-foto.jpg`), que se normalizan solas. Al guardar, el carrusel **se queda en la misma foto** que editaste.
5. **Botón “Fecha y hora”**: cambia la fecha, la hora de inicio y la zona horaria de la boda. Actualiza de una vez la cuenta regresiva, los tres círculos del rasca y gana, la fecha de las tarjetas de Iglesia/Celebración, la fecha del cierre y el archivo de calendario. Si prefieres editar a mano el día/mes/año en los círculos, al pulsar **Guardar** la cuenta regresiva y los textos de fecha se sincronizan solos.
6. **Toca un botón/enlace** (fuera del texto) para cambiar su dirección (Google Maps, álbum, Pinterest…).
7. En *Dress Code*, toca un **círculo de color** para cambiar su código hexadecimal; con **✕** quitas elementos y con **＋ Agregar** sumas fotos, tips o pasos.
8. Pulsa **Guardar** para aplicar y guardar los cambios en ese navegador.
9. Pulsa **Descargar config.js**, reemplaza `js/config.js` por el descargado y, en `editar.html`, pulsa **Restablecer** una vez (para borrar la copia local del navegador). Así lo que se ve es exactamente lo que quedó en `config.js`.
10. **Ver invitación** guarda y abre la invitación normal para probarla.

> Los cambios del modo edición se guardan en el `localStorage` de *tu* navegador (solo para trabajar cómodamente). Los visitantes **no** ven esos cambios locales: lo que verán es lo que esté en `js/config.js` (o el `config.js` descargado que reemplaces).

### Opción B · Editar `js/config.js` a mano

Abre `js/config.js` con cualquier editor de texto. Está comentado en español campo por campo. Guarda y recarga `index.html` (Ctrl + F5).

## 3. Qué incluye

| Sección | Detalle |
|---|---|
| **Bienvenida** | Pantalla “Toca para abrir” con corona floral, iniciales, nombres y fecha. Al abrir arranca la música (si hay archivo) y caen pétalos. Se puede desactivar en `ajustes.mostrarBienvenida`. |
| **Portada** | Foto o video de fondo con zoom lento, guirnaldas florales, nombres en caligrafía, frase, hashtag y botón “Desliza”. |
| **Guarda la fecha** | Tres círculos dorados que se **rascan con el dedo o el mouse** y revelan día, mes y año. Incluye botón “Ver la fecha sin rascar” (accesible), botón *Agregar al calendario* (.ics) y ráfaga de pétalos. |
| **Iglesia y Celebración** | Tarjetas con icono en corona botánica, fecha/hora, lugar, dirección y botón “¿Cómo llegar?” (Google Maps). |
| **Música** | Tarjeta y ventana para sugerir una canción; se envía por WhatsApp (cuando `ajustes.whatsapp` está configurado). |
| **Dress Code** | Ventana con ilustración, indicaciones *Ellos / Ellas*, tonos sugeridos, colores reservados y enlace a Pinterest. |
| **Tips y Notas** | Lista numerada de recomendaciones para invitados. |
| **Regalos** | Lluvia de sobres + datos de transferencia con botones **Copiar** (solo si hay datos bancarios configurados). |
| **Retratos de nuestro amor** | Carrusel de fotos tipo polaroid con flechas, puntos y deslizamiento táctil. |
| **Álbum compartido** | Sección oscura con código QR (se genera automáticamente desde la URL del álbum), botón “Subir mis fotos” y guía de 3 pasos. |
| **Confirmación (RSVP)** | Formulario con nombre, sí/no asistencia, número de pases y dedicatoria. Arma el mensaje y abre **WhatsApp** con el número configurado. |
| **Cierre** | Corona floral con nombres y fecha, **cuenta regresiva** en tiempo real con aros de progreso y mensajes especiales el día de la boda / después de la boda. |
| **Extras** | Pétalos animados, botón flotante de música, animaciones de aparición, diseño responsive (320 px a escritorio), modo de movimiento reducido y modo edición. |

## 4. Estructura del proyecto

```
invitacion-digital/
├─ index.html                 → página de la invitación
├─ editar.html                → acceso directo al modo edición (redirige a index.html?editar=1)
├─ css/
│  └─ estilos.css             → todos los estilos
├─ js/
│  ├─ config.js               → ⭐ CONTENIDO EDITABLE (textos, fotos, enlaces, fecha…)
│  ├─ app.js                  → lógica (render, rasca, modales, editor…)
│  └─ qrcode.js               → generador de QR local (MIT)
├─ assets/
│  ├─ audio/musica.mp3        → música de ejemplo (reemplazable)
│  ├─ fonts/                  → fuentes locales (Cormorant Garamond, Great Vibes, Jost)
│  ├─ video/                  → carpeta opcional para el video de portada
│  └─ img/
│     ├─ portada.jpg          → foto de portada optimizada (1440 × 2560)
│     ├─ DSC08812.jpg, mwhd7jy0179275.jpg, IMG-…-WA….jpg, DSC08937.jpg → fotos de la galería optimizadas
│     ├─ flor-garland.svg     → guirnalda floral
│     ├─ flor-wreath.svg      → corona circular del cierre
│     ├─ flor-ring.svg        → aro botánico de los iconos
│     ├─ flor-corner.svg      → racimo de flores decorativo
│     ├─ dresscode.svg        → ilustración de vestuario
│     └─ _originales/         → copias de las fotos originales en alta resolución (NO se sube al repositorio)
├─ GUIA-DE-EDICION.md         → guía paso a paso
└─ README.md
```

## 5. Personalización de recursos

- **Fotos:** ya están colocadas la portada y las 6 fotos de la galería con sus pies (“Nuestro comienzo”, “La pregunta”, “Detalles que enamoran”, “De la mano”, “Viajes Inolvidables”, “Sorpresa Deseada”). Los originales en alta resolución quedaron en `assets/img/_originales/` por si quieres reencuadrar alguna. Recomendado para fotos nuevas: portada vertical (aprox. 1440 × 2560 px) y galería en 4:5 (~1000 × 1250 px, JPG ≤ 300 KB).
- **Video de portada (opcional):** coloca tu video en `assets/video/portada.mp4` (vertical, H.264, idealmente 6–12 s y ≤ 10 MB) y escribe la ruta en `portada.video`. Si está vacío se usa la foto.
- **Música:** reemplaza `assets/audio/musica.mp3` por la canción de ustedes (o cambia `ajustes.musica`). Si `ajustes.musica` está vacío, el botón de música se oculta.
- **Álbum / QR:** `album.url` ya tiene el enlace de OneDrive; el QR se regenera solo. Si cambias el enlace desde `editar.html` tocando el QR, también se actualiza.
- **WhatsApp:** escribe el número en `ajustes.whatsapp` con código de país, solo dígitos. Perú: `51` + 9 dígitos (ej. `51987654321`). Ahí llegan las confirmaciones y sugerencias de canciones.
- **Fecha y cuenta regresiva:** `ajustes.fechaISO` (con zona horaria; Perú `-05:00`) controla la cuenta regresiva, los mensajes de “hoy es el gran día” y el archivo de calendario. Se puede cambiar fácilmente con el botón **Fecha y hora** del editor.
- **Regalos:** para activar la transferencia, llena `regalos.banco`, `beneficiario` y `clabe` (CCI/cuenta interbancaria) en `js/config.js`; si quedan vacíos, solo se muestra la lluvia de sobres.
- **Colores y tipografías:** paleta y fuentes en `:root` dentro de `css/estilos.css`.

## 6. Publicación

El proyecto ya está publicado con **GitHub Pages** desde la rama `main`:

- URL para compartir: **<https://cesarfarfan07.github.io/Invitaciones-Boda/>**
- Repositorio: **<https://github.com/CesarFarfan07/Invitaciones-Boda>**

Cada vez que se suba un cambio a `main` (por ejemplo, al actualizar `js/config.js`), GitHub Pages vuelve a publicar automáticamente en 1–2 minutos. También se puede publicar en Netlify, Vercel, Cloudflare Pages o cPanel arrastrando la carpeta (sin comando de build).

## 7. Notas y limitaciones

- **Sin backend:** la confirmación y las sugerencias de canciones se envían por WhatsApp usando `wa.me`; no se guardan en base de datos. Si más adelante quieres guardar respuestas en Google Sheets o Formspree, se puede integrar.
- **LocalStorage:** si editas en modo edición y luego cambias `js/config.js` a mano, recuerda pulsar *Restablecer* en `editar.html` para que la copia guardada en tu navegador no tape el archivo nuevo.
- **Navegadores:** funciona en Chrome, Edge, Safari y Firefox modernos (móvil y escritorio). El “rasca” usa Pointer Events y Canvas.

## 8. Créditos

- Fotografías de portada y galería: fotos propias de los novios (optimizadas para web).
- Ilustraciones florales, iconos e ilustración de vestuario: SVG originales creados para esta plantilla.
- Fuentes: Cormorant Garamond, Great Vibes y Jost (Google Fonts, SIL Open Font License), incluidas localmente en `assets/fonts`.
- Generador de códigos QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) de Kazuhiko Arase (licencia MIT), incluido en `js/qrcode.js`.
- Música actual: pieza instrumental sintetizada para esta plantilla (reemplazable por la canción de los novios).
