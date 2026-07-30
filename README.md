# JamSync

**JamSync** es un MVP de SaaS para bandas musicales que necesitan ensayar en remoto con la misma fluidez que en un estudio físico. La aplicación combina playlists compartidas, un tablero de ensayo en vivo con partitura interactiva, metrónomo integrado y planes de suscripción escalables.

> Demo estática construida con **HTML5, CSS3 y JavaScript vanilla** — lista para desplegar en GitHub Pages.

---

## El problema

Las bandas independientes enfrentan varios retos al ensayar:

- **Coordinación remota:** Los miembros viven en distintas ciudades o no pueden coincidir en el mismo espacio físico.
- **Falta de herramientas unificadas:** Usan apps separadas para metrónomo, partituras, chat y videollamadas.
- **Pérdida de contexto:** Las correcciones y notas del ensayo se pierden entre WhatsApp, fotos y mensajes sueltos.
- **Escalabilidad limitada:** Las herramientas gratuitas no ofrecen salas virtuales ni historial de práctica.

---

## La solución SaaS

JamSync centraliza el ensayo musical en una sola plataforma web:

| Funcionalidad | Descripción |
|---|---|
| **Dashboard / Playlists** | Vista general de la banda con miembros conectados y tarjetas de canciones listas para ensayar. |
| **Tablero de Ensayo en Vivo** | Partitura digital interactiva, temporizador de práctica y metrónomo con Web Audio API. |
| **Notas persistentes** | Anotaciones sobre la partitura guardadas en `localStorage` por canción. |
| **Planes y Suscripción** | Modelo freemium con plan Gratis y plan PRO "Salones Virtuales" ($9.99/mes). |

---

## Capturas de funcionalidades

### Vista Dashboard
- Sidebar con avatares de la banda (iniciales + estado en línea).
- Grid responsivo de canciones con botón **"Entrar a ensayar"**.
- Buscador de canciones en tiempo real.

### Vista Ensayo en Vivo
- Temporizador activo de tiempo practicado.
- Visor de partitura: clic para agregar notas/correcciones flotantes.
- Metrónomo funcional con control de BPM (slider, botones +/-, Start/Stop) e indicador visual con sonido.

### Vista Planes
- Comparativa Gratis vs PRO.
- Modal de simulación de pago con activación de cuenta PRO.

---

## Estructura del proyecto

```
JamSync/
├── index.html      # Estructura HTML de la SPA
├── style.css       # Estilos dark mode responsivos
├── script.js       # Lógica de navegación, metrónomo y persistencia
└── README.md       # Documentación
```

---

## Tecnologías

- **HTML5** — Semántica, accesibilidad básica y estructura SPA.
- **CSS3** — Flexbox, CSS Grid, variables CSS, diseño responsivo.
- **JavaScript (ES6+)** — SPA sin recargas, Web Audio API, localStorage.
- **Sin dependencias externas** — Cero frameworks, cero librerías.

---

## Ejecución local

1. Clona o descarga el repositorio:

```bash
git clone https://github.com/TU_USUARIO/JamSync.git
cd JamSync
```

2. Abre `index.html` directamente en tu navegador, **o** sirve la carpeta con un servidor local:

```bash
# Python 3
python -m http.server 8080

# Node.js (si tienes npx)
npx serve .
```

3. Visita `http://localhost:8080` en tu navegador.

> **Nota:** El metrónomo usa Web Audio API. Algunos navegadores requieren una interacción del usuario (clic) antes de reproducir audio.

---

## Despliegue en GitHub Pages

Sigue estos pasos exactos para publicar JamSync en GitHub Pages:

### 1. Crear el repositorio en GitHub

1. Ve a [github.com/new](https://github.com/new).
2. Nombre del repositorio: `JamSync` (o el que prefieras).
3. Elige **Public**.
4. No marques "Add a README" (ya lo incluimos).
5. Clic en **Create repository**.

### 2. Subir el código

En la terminal, desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Initial commit: JamSync MVP"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/JamSync.git
git push -u origin main
```

Reemplaza `TU_USUARIO` con tu nombre de usuario de GitHub.

### 3. Activar GitHub Pages

1. En GitHub, abre tu repositorio **JamSync**.
2. Ve a **Settings** → **Pages** (menú lateral izquierdo).
3. En **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` → carpeta `/ (root)`
4. Clic en **Save**.

### 4. Verificar el despliegue

GitHub construirá y publicará el sitio en 1–3 minutos. La URL será:

```
https://TU_USUARIO.github.io/JamSync/
```

Puedes ver el estado del despliegue en la pestaña **Actions** o en la misma sección **Pages** de Settings.

---

## Persistencia de datos (localStorage)

| Clave | Contenido |
|---|---|
| `jamsync_annotations` | Notas/correcciones por canción en la partitura |
| `jamsync_subscription` | Plan activo (free / pro) |
| `jamsync_practice_log` | Historial de sesiones de ensayo guardadas |

Los datos se almacenan localmente en el navegador del usuario. No hay backend en este MVP.

---

## Roadmap (post-MVP)

- [ ] Autenticación de usuarios (OAuth / JWT)
- [ ] Salas virtuales con WebRTC para audio en vivo
- [ ] Sincronización en la nube de playlists y anotaciones
- [ ] Importación de partituras (MusicXML / PDF)
- [ ] Pasarela de pago real (Stripe)

---

## Licencia

MIT — Libre para uso, modificación y distribución.

---

## Autor

Proyecto MVP desarrollado como demostración de producto SaaS frontend.
