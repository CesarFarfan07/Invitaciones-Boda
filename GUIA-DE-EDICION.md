# Guía de edición · Invitación digital de boda

Esta guía explica, sin tecnicismos, cómo dejar la invitación lista con sus datos reales: qué cambiar, cómo hacerlo desde el navegador o desde `js/config.js`, cómo reemplazar fotos y música, cómo probarla y cómo publicarla.

---

## 1. Antes de empezar

Ten a la mano:

- Nombres completos de los novios (como quieren que aparezcan).
- Fecha y hora de la ceremonia y de la celebración.
- Nombre y dirección de la iglesia/parroquia y del salón, con su enlace de Google Maps.
- Fotos: 1 vertical para portada y 4–6 para la galería.
- Canción en MP3 (opcional; si no, se puede dejar la melodía de ejemplo o quitar la música).
- Número de WhatsApp con código de país (para confirmaciones y sugerencias).
- Datos de regalos si aplica (banco, beneficiario, CLABE, concepto).
- Enlace del álbum compartido (Google Photos, Drive, Dropbox…).
- Enlace de Pinterest o referencia de Dress Code (opcional).

---

## 2. Datos actuales y pendientes

| Dato | Estado actual | Dónde se edita |
|---|---|---|
| Nombres | César & Tanya ✔ | `pareja.nombres` |
| Fecha y hora | **Sábado 21 de agosto de 2027, 2:30 p. m.** (Perú, UTC−5) ✔ | `ajustes.fechaISO` o editor → **Fecha y hora** |
| Iglesia | Parroquia Cristo Rey ✔ | `ceremonia.*` |
| Celebración | Salón de Eventos – Portillo Eventos ✔ | `celebracion.*` |
| Fotos | Portada + 6 fotos reales de la galería ✔ | `portada.foto`, `galeria.fotos` |
| Álbum / QR | Enlace real de OneDrive ✔ | `album.url` |
| Hashtag | `#TANYA&CESAR` ✔ | `portada.hashtag` |
| Límite de confirmación | 14 de junio de 2027 ✔ | `confirmacion.limite` |
| **WhatsApp** | ⚠️ **Pendiente**: vacío (`""`) a propósito | `ajustes.whatsapp` |
| **Regalos (transferencia)** | ⚠️ **Pendiente**: solo lluvia de sobres; datos bancarios vacíos | `regalos.banco`, `beneficiario`, `clabe` |
| **Música** | Melodía instrumental de ejemplo | `ajustes.musica` / `assets/audio/musica.mp3` |

---

## 3. Modo edición visual (sin tocar código)

### Cómo entrar

Abre el archivo **`editar.html`** con Chrome o Edge (si prefieres, abre `index.html` y agrega `?editar=1` al final de la dirección; `editar.html` hace exactamente eso):

```
.../invitacion-digital/editar.html   →   .../invitacion-digital/index.html?editar=1
```

Aparecerá una barra flotante arriba con: **Modo edición · Guardar · Fecha y hora · Ver invitación · Descargar config.js · Restablecer**.

### Qué puedes hacer

- **Textos:** todo lo que tenga recuadro punteado se edita con un clic/toque. Escribe, y pulsa Enter (o toca fuera) para terminar. Se aplica al pulsar **Guardar**.
- **Nombres:** al cambiar el nombre en la portada se actualizan también la bienvenida, el título de la pestaña y el cierre.
- **Fecha y hora (cuenta regresiva):** pulsa **Fecha y hora** en la barra superior. Elige fecha, hora de inicio y zona horaria, y pulsa *Aplicar fecha*. Se actualizan a la vez la cuenta regresiva, los tres círculos del rasca y gana, la fecha del rasca, las tarjetas de Iglesia y Celebración, la fecha del cierre y el calendario. También funciona al revés: si editas a mano el día, el mes o el año de los tres círculos y pulsas **Guardar**, la cuenta regresiva y el resto de fechas se sincronizan solos (respetando lo que hayas editado a mano en esa misma tanda).
- **Fotos:** toca una foto (portada, galería o la ilustración de Dress Code). Se abre una ventana que indica qué foto estás cambiando (ej. *Cambiar imagen · foto 3 de 6*), con **vista previa** de la imagen. Escribe la ruta de otra imagen dentro de `assets/img/` (ej. `assets/img/mi-foto.jpg`) o una URL `https://…`; también acepta rutas de Windows (`assets\img\mi-foto.jpg` o `C:\…\assets\img\mi-foto.jpg`) porque se normalizan automáticamente. La vista previa avisa si la imagen no se encuentra. Al guardar, el carrusel **se queda en la misma foto** que editaste (ya no regresa a la primera) y un aviso confirma *Foto N de 6 actualizada*.
- **Agregar fotos:** **＋ Agregar foto** duplica la primera foto como nuevo recuadro (para que nunca quede una imagen rota); después toca esa foto nueva para ponerle su archivo y su pie.
- **Enlaces:** toca el botón o zona con recuadro punteado (fuera del texto) para editar su URL: “¿Cómo llegar?”, álbum/QR, Pinterest, etc.
- **Colores de Dress Code:** toca un círculo de color y escribe el hexadecimal (ej. `#A7B59B`).
- **Listas:**
  - En la galería: botón **＋ Agregar foto** y **✕** en cada polaroid para quitar.
  - En *Tips y Notas*: **＋ Agregar tip** y **✕** por tip.
  - En *Álbum → ¿Cómo subo mis fotos?*: **＋ Agregar paso** y **✕** por paso.
  - Colores de Dress Code: **✕** para quitar (los tonos nuevos se agregan desde `config.js`).
- **Ventanas:** los botones “Ver más” abren las ventanas; dentro de ellas también puedes editar sus textos (con la barra de edición visible arriba).

### Guardar, descargar y publicar cambios

1. **Guardar:** aplica lo escrito y lo guarda en la memoria del navegador (para que no pierdas el avance al recargar en ese equipo).
2. **Descargar config.js:** genera el archivo `config.js` con TODO tu contenido actual.
3. Copia ese archivo descargado a la carpeta `js/` del proyecto, reemplazando el `config.js` existente.
4. Entra otra vez a `editar.html` y pulsa **Restablecer**. Esto borra la copia local del navegador para que se vea exactamente lo que hay en el archivo.
5. Pulsa **Ver invitación** para probar la experiencia real (con música, bienvenida y animaciones).

> **Importante:** los cambios hechos con el modo edición viven solo en tu navegador hasta que descargas `config.js` y reemplazas el archivo. Los invitados verán lo que esté en `js/config.js` (o el que subas al hosting).

### Limitaciones del editor visual

- No permite subir archivos de imagen desde el dispositivo: las fotos se copian a `assets/img/` y se escribe su ruta (con vista previa para comprobar que existe).
- Los *placeholders* de los campos de formulario (texto gris dentro de los inputs de Música y Confirmación) y algunas etiquetas fijas (“Banco”, “CLABE”, “Copiar”, “Desliza”) se cambian en `config.js` o en el código.
- El número de WhatsApp (`ajustes.whatsapp`) y los datos bancarios (`regalos.*`) se editan en `config.js` (no en el editor visual).

---

## 4. Editar `js/config.js` a mano

Abre `js/config.js` con tu editor. Todo está dentro de `window.INVITACION = { … };` y comentado. Reglas básicas:

- Respeta comillas, comas y llaves. Si borras una coma o una comilla, la invitación dejará de cargar (puedes revisar la consola del navegador con F12 para ver el error).
- Los textos entre comillas pueden llevar acentos, signos y emojis.
- Las listas `[ … ]` aceptan elementos separados por comas.
- Si no estás seguro, pide ayuda o usa el modo edición visual.

### Campos más importantes

```js
pareja: { nombres: ["César", "Tanya"] },   // [novio, novia]

ajustes: {
  whatsapp: "",                      // ⚠️ PENDIENTE: solo dígitos con código de país (Perú: 51 + 9 dígitos)
  fechaISO: "2027-08-21T14:30:00-05:00",  // fecha y hora reales + zona horaria (Perú: -05:00)
  fechaTexto: "SÁBADO 21 DE AGOSTO DE 2027",
  musica: "assets/audio/musica.mp3", // o "" para sin música
  volumen: 0.55,
  mostrarBienvenida: true            // false = entra directo a la portada
},

portada: {
  video: "",                         // opcional: "assets/video/portada.mp4"
  foto: "assets/img/portada.jpg",
  hashtag: "#TANYA&CESAR",
  ...
}
```

### Fechas: cómo escribirlas

- `ajustes.fechaISO`: fecha y hora **reales** de la boda para la cuenta regresiva y el calendario. Formato `AAAA-MM-DDTHH:MM:SS` + zona horaria. Valor actual: `2027-08-21T14:30:00-05:00` (Ilo, Perú usa UTC−5 todo el año).
- **Lo más fácil:** usa el botón **Fecha y hora** de `editar.html`; actualiza `fechaISO` y todos los textos visibles de fecha a la vez.
- **Sincronización automática:** si editas a mano el día, el mes o el año de los tres círculos del rasca y gana y pulsas **Guardar**, la invitación ajusta `fechaISO` (conservando la hora y la zona horaria) y actualiza el resto de textos de fecha (fecha del rasca, tarjetas de Iglesia/Celebración y fecha del cierre). Al cargar la página también se corrige `fechaISO` si no coincide con el día/mes/año visibles.
- Otros ejemplos de zona horaria: México centro `-06:00` · México Pacífico (Sonora, Sinaloa, BCS) `-07:00` · Baja California `-08:00` · Bolivia/Chile `-04:00` · Argentina/Brasil `-03:00` · España en verano `+02:00`.
- La hora que se muestra en las tarjetas (`ceremonia.hora` = “2:30 PM”, `celebracion.hora` = “4:30 PM”) es texto aparte; se cambia tocándola en el editor.
- El día de la boda (y por 36 horas) la cuenta regresiva muestra `cierre.mensajeFinal`; después muestra `cierre.mensajePasado`.

### Fotos en la galería

```js
galeria: {
  fotos: [
    { src: "assets/img/DSC08812.jpg", pie: "Nuestro comienzo" },
    { src: "assets/img/mwhd7jy0179275.jpg", pie: "La pregunta" },
    { src: "assets/img/IMG-20260708-WA0104.jpg", pie: "Detalles que enamoran" },
    { src: "assets/img/IMG-20260714-WA0253.jpg", pie: "De la mano" },
    { src: "assets/img/IMG-20260713-WA0018.jpg", pie: "Viajes Inolvidables" },
    { src: "assets/img/DSC08937.jpg", pie: "Sorpresa Deseada" }
  ]
}
```

- `src`: ruta del archivo (siempre con diagonales `/`, dentro de `assets/img/`). `pie`: frase en caligrafía debajo de la foto.
- Puedes agregar tantas como quieras; el carrusel y los puntos se ajustan solos.
- Las fotos actuales ya están optimizadas para web (JPG de ~100–650 KB). Los originales en alta resolución están en `assets/img/_originales/` (carpeta local que no se sube al repositorio). Para fotos nuevas se recomienda proporción **4:5** (~1000 × 1250 px) y JPG ligero.
- Para cambiar una foto: toca la foto en `editar.html` → escribe la nueva ruta → comprueba la vista previa → Guardar. El carrusel se queda en esa misma foto.

### Música y video

- **Música:** copia tu canción como `assets/audio/musica.mp3` (reemplaza la de ejemplo) o sube tu archivo y cambia `ajustes.musica` a la ruta. Si no quieres música, deja `"musica": ""` y el botón flotante desaparece.
- **Video de portada (opcional):** coloca un MP4 vertical (H.264, ideal 1080 × 1920, sin audio o con audio silenciado) en `assets/video/portada.mp4` y escribe esa ruta en `portada.video`. Mientras esté vacío se usa `portada.foto`. Conviene que el video pese poco (5–12 MB) para que la invitación abra rápido.

### Álbum compartido y código QR

- `album.url` ya tiene el enlace real de OneDrive; el código QR se genera automáticamente desde esa URL (también si la cambias desde `editar.html` tocando el QR o el botón “Subir mis fotos”).
- Si algún día cambias de álbum (Google Photos, Drive, Dropbox…), pega el enlace nuevo y prueba a escanear el QR con la cámara de otro celular.
- El texto de los pasos (`album.pasos`) debe describir cómo funciona tu álbum real (unirse y tocar “+ Agregar fotos” o similar).

### WhatsApp

- ⚠️ **Pendiente.** `whatsapp` está vacío a propósito para no mostrar el número de ejemplo. Mientras esté vacío, al enviar una confirmación o una sugerencia de canción aparece el aviso *“El envío por WhatsApp aún no está habilitado”*.
- Escribe el número solo con dígitos, empezando por el código de país. Perú: `51` + 9 dígitos → `51987654321`. México: `52` + `1` + 10 dígitos → `5215512345678`.
- Con ese número se abrirán los chats de **Confirmar asistencia** (con nombre, pases, mensaje y respuesta sí/no) y **Sugerir canción**.
- Prueba el flujo completo desde tu propio celular antes de compartir la invitación.
- Si el navegador bloquea la ventana emergente, permite las ventanas de ese sitio o vuelve a pulsar el botón.

### Regalos

- `regalos.sobreTitulo` / `sobreTexto`: opción de lluvia de sobres (siempre visible).
- `regalos.banco`, `beneficiario`, `clabe`, `cuenta` (opcional), `concepto`: la opción **Transferencia** solo aparece si al menos uno de los cuatro primeros tiene datos. Cada dato se muestra con su botón **Copiar**. Ahora están vacíos a propósito, así que la ventana solo muestra la lluvia de sobres.
- Si quieres activar la transferencia, llena por ejemplo: `banco: "BCP"`, `beneficiario: "César y Tanya"`, `clabe: "<tu CCI o cuenta interbancaria>"` y `concepto: "Boda César y Tanya"`. (En Perú el número interbancario / CCI tiene 20 dígitos; si usas número de cuenta normal, ponlo en `cuenta`.)
- `regalos.gracias`: frase en caligrafía al final de la ventana.

### Colores, ilustración y fuentes

- **Colores de la invitación (dorado, marfil, salvia…):** al inicio de `css/estilos.css`, bloque `:root` (`--oro`, `--tinta`, `--marfil`, etc.). Cambia el valor hexadecimal y recarga.
- **Tonos de Dress Code:** en `dressCode.tonos` y `dressCode.reservados` (nombre + color). Para ocultar la ilustración, deja `dressCode.ilustracion: ""`.
- **Fuentes:** están descargadas en `assets/fonts/` (no dependen de internet). Si quieres otras, tendrías que agregar los archivos y editar `@font-face` y las variables `--script`, `--serif`, `--sans` en `css/estilos.css`.

---

## 5. Probar antes de publicar

Haz esta lista de verificación desde el celular (idealmente compartiendo el enlace por WhatsApp a tu propio chat):

- [ ] La pantalla “Toca para abrir” se ve bien y suena la música.
- [ ] Los nombres se leen completos en portada, bienvenida y cierre.
- [ ] Los tres círculos se rascan con el dedo y revelan día, mes y año correctos.
- [ ] “Agregar al calendario” descarga un archivo .ics con la fecha y lugar correctos.
- [ ] Los botones “¿Cómo llegar?” abren la ubicación correcta en Google Maps.
- [ ] La galería desliza, las flechas/puntos funcionan y se ven las 6 fotos reales.
- [ ] El QR del álbum abre el álbum de OneDrive correcto desde otra cámara/celular.
- [ ] **WhatsApp configurado:** enviar una canción abre WhatsApp con tu número y el mensaje.
- [ ] **WhatsApp configurado:** confirmar asistencia (sí y no) abre WhatsApp con el mensaje correcto y el número de pases.
- [ ] (Si llenaste datos bancarios) Copiar CLABE/beneficiario copia el texto y muestra “¡Copiado!”.
- [ ] La cuenta regresiva marca ~232 días para el 21/08/2027 desde enero de 2027 y coincide con la fecha mostrada.
- [ ] Si cambias la fecha desde **Fecha y hora** o desde los círculos del rasca, la cuenta regresiva, las tarjetas y el cierre quedan con la misma fecha.
- [ ] La canción de `assets/audio/musica.mp3` ya es la de ustedes (o se decidió dejar la melodía de ejemplo).
- [ ] No quedan textos de ejemplo que no quieras mostrar (revisa Tips, Dress Code, Regalos, etc.).

---

## 6. Publicar la invitación

La invitación ya está publicada con **GitHub Pages**:

- **Enlace para compartir:** <https://cesarfarfan07.github.io/Invitaciones-Boda/>
- **Repositorio:** <https://github.com/CesarFarfan07/Invitaciones-Boda>

Cada cambio que se sube a la rama `main` (por ejemplo, al actualizar `js/config.js`) se publica solo en 1–2 minutos. El repositorio debe permanecer público para que el enlace de GitHub Pages funcione en el plan gratuito.

Alternativas de hosting estático (si algún día quieres cambiar): **Netlify Drop** (<https://app.netlify.com/drop>, arrastrando la carpeta), Vercel, Cloudflare Pages o cPanel copiando el contenido a `public_html`.

> Si editas archivos localmente (por ejemplo `js/config.js` o una foto), vuelve a subirlos al repositorio con `git add`, `git commit` y `git push` para que el enlace público se actualice.

---

## 7. Problemas comunes

**No se ve una foto que cambié**
Revisa que el archivo exista exactamente en `assets/img/` con el mismo nombre y extensión (mayúsculas/minúsculas y `.jpg` vs `.JPG` importan en algunos servidores). Si usas una URL externa, debe empezar con `https://`.

**Hice cambios en modo edición pero no los veo / quiero volver a lo del archivo**
Los cambios del editor viven en el navegador. Entra a `editar.html` y pulsa **Restablecer** (o borra los datos del sitio en la configuración del navegador). Luego recarga con Ctrl + F5. Así verás exactamente lo que está en `js/config.js`.

**Descargué `config.js`, lo reemplacé y aún veo lo anterior**
Falta pulsar **Restablecer** en `editar.html` y recargar con Ctrl + F5. También revisa que reemplazaste el archivo en la carpeta `js/` correcta y que lo subiste al hosting (o al repositorio, si es el enlace de GitHub Pages).

**La cuenta regresiva no cambió después de editar la fecha**
Antes la cuenta regresiva leía un campo interno (`ajustes.fechaISO`) que el editor no mostraba; ya está corregido. Ahora:
- Usa el botón **Fecha y hora** de `editar.html` (actualiza todo de una vez).
- O edita el día/mes/año en los tres círculos del rasca y pulsa **Guardar**: la cuenta regresiva y el resto de fechas se sincronizan solos.
- Si tenías una copia vieja guardada en el navegador, pulsa **Restablecer** en `editar.html` para que se aplique el `config.js` actualizado.

**Cambié varias fotos de la galería y parecía que solo cambiaba una**
Era un efecto del editor: al guardar una foto, el carrusel se redibujaba y regresaba a la primera foto, así que no se veía la que acababas de cambiar. Ya está corregido: al guardar, el carrusel **se queda en la foto editada**, muestra *Foto N de 6 actualizada* y la ventana de cambio incluye vista previa. Además ahora acepta rutas de Windows con `\` y las convierte a `/`.

**No aparece la opción “Transferencia” en Regalos**
Es lo esperado mientras `regalos.banco`, `beneficiario`, `clabe` y `cuenta` estén vacíos: solo se muestra “Lluvia de sobres”. Llena los datos reales en `js/config.js` y la opción aparecerá con sus botones **Copiar**.

**Al enviar una confirmación o canción dice “El envío por WhatsApp aún no está habilitado”**
Falta poner el número real en `ajustes.whatsapp` dentro de `js/config.js` (solo dígitos con código de país, ej. Perú `51987654321`). Mientras esté vacío se muestra ese aviso en lugar de mandar mensajes a un número de ejemplo.

**La invitación se queda en blanco**
Suele ser un error de sintaxis en `js/config.js` (coma o comilla de más). Abre la consola del navegador (F12 → Consola) para ver el mensaje; normalmente indica la línea. También puedes comparar con una copia del archivo original.

**No suena la música**
Verifica que `assets/audio/musica.mp3` exista y que `ajustes.musica` tenga la ruta correcta. Los navegadores solo permiten audio después de un toque del usuario: por eso arranca al pulsar “Toca para abrir” o el botón flotante de música. En iPhone revisa que el interruptor de silencio no esté activado. Si el archivo falta, el botón de música se oculta automáticamente.

**El botón de WhatsApp no hace nada**
Confirma que `ajustes.whatsapp` tenga solo dígitos (sin `+`, espacios ni guiones). Permite ventanas emergentes para el sitio. En algunos navegadores internos (Instagram, Facebook) los enlaces `wa.me` se bloquean: abre la invitación en Safari/Chrome.

**El QR no escanea**
Acércalo un poco más, limpia la pantalla y prueba con la cámara nativa del celular. El QR actual apunta al álbum de OneDrive configurado en `album.url`. Si tu enlace es muy largo, puedes acortarlo (ej. `bit.ly`) y pegar el enlace corto en `album.url`.

**La cuenta regresiva muestra “¡Ya somos esposos!”**
La fecha `ajustes.fechaISO` ya pasó. Corrige la fecha y hora con el botón **Fecha y hora** de `editar.html` (o en `ajustes.fechaISO`). Si estás probando con la fecha real y ya pasó el día, es el comportamiento esperado. El día de la boda (y por 36 horas) muestra “¡Hoy es el gran día!”.

**Quiero que las confirmaciones queden guardadas en una hoja de cálculo**
Esta plantilla envía las respuestas por WhatsApp (así se siente más personal y no necesita servidor). Si prefieres guardar respuestas automáticamente, se puede integrar un servicio como Google Sheets + Apps Script o Formspree; pídelo y se agrega.

---

## 8. Resumen del flujo recomendado

1. Abre `editar.html` en tu copia local y pulsa **Restablecer** una vez (para ver el `config.js` actualizado; tus ediciones ya están incorporadas ahí).
2. Edita textos, fotos, enlaces, colores y listas; usa **Fecha y hora** si cambia la fecha. Pulsa **Guardar**.
3. Pulsa **Descargar config.js**, reemplaza `js/config.js` por el descargado.
4. En `editar.html` pulsa **Restablecer** y luego **Ver invitación** para probar la experiencia real.
5. Ajusta en `js/config.js` lo que no es editable en línea: `ajustes.whatsapp`, datos de `regalos.*`, `ajustes.musica` y placeholders de formularios si quieres cambiarlos.
6. Prueba completa desde el celular (lista de la sección 5).
7. Sube los cambios al repositorio (`git add .`, `git commit -m "..."`, `git push`) o al hosting; GitHub Pages actualiza el enlace público en 1–2 minutos.
8. Comparte el enlace: **<https://cesarfarfan07.github.io/Invitaciones-Boda/>**.
