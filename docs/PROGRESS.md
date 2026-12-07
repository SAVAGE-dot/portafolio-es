# Progreso

Actualizado con la preparación local de la Fase 8 (producción). Las Fases 5C, 5D, 6 y 7 siguen cerradas. Queda pendiente conectar con el VPS, el push y el despliegue, que requieren aprobación.

## Fase 8 - Preparación local para producción

- **Alcance:** solo preparación local; sin conexión al VPS, push ni despliegue. Sin dependencias nuevas.
- **Entregables:** `Dockerfile` multietapa (deps, build, runtime con `output: "standalone"`, usuario `node`, `HEALTHCHECK` sobre `/robots.txt`), `compose.yaml` (reinicio `unless-stopped`, puerto interno 3000 publicado solo en `127.0.0.1:3020`, 768 MB, 1 CPU, 256 procesos, `cap_drop: ALL`, `no-new-privileges`, logs `json-file` 3 × 10 MB), `.dockerignore`, `deploy/nginx/ernestosilva.premiseperu.com.conf` y `docs/DEPLOY.md` (despliegue, actualización y rollback).
- **`NEXT_PUBLIC_SITE_URL` obligatorio:** `compose.yaml` falla sin él y el `Dockerfile` valida que sea un origen https sin ruta ni barra final (probado con 5 valores: solo el correcto pasa). Las variables de Resend son solo de ejecución y no están en la imagen.
- **Nginx:** bloque independiente con nombres `portafolio_*`, redirección a HTTPS, reto ACME, HSTS corto, `limit_req` general y más estricto para POST, `client_max_body_size 256k` y cabeceras de proxy sobrescritas desde lo que ve Nginx (`X-Real-IP`, `X-Forwarded-For`, `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`), compatibles con las Server Actions y con el límite de tasa. `listen 443 ssl http2` por compatibilidad con Nginx 1.24 de Ubuntu 24.04.
- **CSP:** `default-src 'self'` con `unsafe-inline` en scripts y estilos (un nonce obligaría a renderizar cada página por petición), `wasm-unsafe-eval`, `blob:`/`data:` donde WebGL y el cargador glTF lo necesitan, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri` y `form-action` en `'self'`. Sale en `Report-Only` por defecto y se impone con `CSP_MODE=enforce` al compilar.
- **Validación de la CSP (servidor `standalone` local, Chromium):** en Report-Only sobre las 78 rutas del sitemap hubo 4 avisos reales, solo en VOLTAGE (`wasm-eval` de Meshopt y `connect-src blob:`); tras corregirlos, 0 avisos en las rutas afectadas y en las pruebas posteriores. En modo `enforce` (10 rutas: inicio, contacto ES/EN, VOLTAGE, AETHER, ARK, PULSE, experiencias, proyectos) 0 violaciones y 0 errores de consola; el formulario envía con éxito con el servidor `standalone`, el destinatario y la clave no aparecen en el HTML y robots/canonical salen con el dominio.
- **Comprobaciones:** `pnpm check` correcto (0 errores de lint, 4 avisos previos), `next start` sigue funcionando con `standalone` (usado por Playwright), `docker compose config` válido con las variables de prueba y con error claro sin `NEXT_PUBLIC_SITE_URL`. Sin capturas, auditorías, Lighthouse ni E2E completos, por instrucción.
- **No verificado:** no hay demonio de Docker en esta máquina, así que `docker build` y el contenedor real no se han ejecutado (se validó el build `standalone` con `node server.js` y la configuración de Compose); tampoco hay Nginx local, por lo que `nginx -t` y la emisión del certificado quedan para el VPS. La CSP real de producción debe confirmarse en el navegador con la consola limpia antes de imponerla. Correo real con Resend sin probar.

## Fase 7 - Calidad

- **Alcance:** validación final apoyada en las auditorías de 5D.6; sin capturas masivas ni repetir revisiones visuales. Solo se corrigió lo que falló.
- **Correcciones reales (formulario):**
  - El visitante del límite de tasa tomaba el primer salto de `x-forwarded-for`, que el cliente puede falsificar. Ahora se usa `x-real-ip` y, si falta, el último salto (el que añade el proxy). Con 4 envíos y primer salto distinto cada vez, el 4.º devuelve `rateLimited`.
  - El mapa del limitador tiene un tope duro de 5000 claves y la clave se recorta a 64 caracteres.
  - Cabeceras de seguridad en la app (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) y sin `X-Powered-By`.
  - Rendimiento: `contact-form` importaba Zod en el navegador (108 KB sin comprimir). Las constantes y tipos pasaron a `src/lib/contact/limits.ts`; `/es/contact` pasó de perf 87-93 a 97 y de 399 a 370 KB.
- **Detrás de Nginx (simulado, puerto 3020 en loopback):** un proxy Node con las cabeceras recomendadas (README) delante de `next start -H 127.0.0.1 -p 3020`. El envío funciona con `Host`/`Origin` coincidentes; un `Origin` ajeno entrega 0 correos; el puerto 3020 no es alcanzable por la IP de la red local; las cabeceras de seguridad llegan al cliente. No hay Nginx ni Docker Compose en esta máquina, así que el `location` real queda para la Fase 8.
- **Comprobaciones:** `pnpm check` (lint 0 errores y 4 avisos previos, typecheck, formato y build) correcto; E2E completo 277/277 (incluye 14 de contacto); Lighthouse móvil: `/es/contact` perf 97, a11y 100, bp 100, LCP 1,07 s, CLS 0,003; `/es/contact` en EN 93 antes del recorte de Zod. Inicio `/es`: a11y 100, bp 100, LCP 1,2 s, CLS 0,003, TBT 1,4-2,8 s entre dos ejecuciones iguales (antes 1,1 s; la escena WebGL es sensible a la carga de la máquina, sin cambios de inicio en esta fase).
- **SEO 83:** sigue por `canonical` y `hreflang` absolutos, que dependen de `NEXT_PUBLIC_SITE_URL`; se completa al fijar el dominio (Fase 8).
- **Pendiente real:** TBT del inicio con CPU limitada (la medición de lab no es un dato de campo), CSP, Nginx/Docker reales, correo real con Resend y dominio.

## Fase 6 - Contacto

- **Alcance:** formulario en `/es/contact` y `/en/contact` con envío real desde el servidor. Dependencias nuevas: `zod` 4.6.7 y `resend` 6.42.0. No se tocaron los showcases.
- **Servidor (`src/features/contact/actions.ts`, `src/lib/contact/*`):** Server Action con `useActionState`; funciona sin JavaScript. Orden: campo trampa (`website`, éxito silencioso), límite de intentos (20 por 10 min y visitante), validación Zod con códigos de error (nombre 2-80 sin caracteres de control, correo, tema, mensaje 20-2000 con máximo 2 enlaces), tiempo mínimo de relleno (1,5 s, `tooFast`), configuración, límites de envío (3 por hora y visitante, 60 por día global) y envío por Resend en texto plano con `reply_to` del visitante y asunto de una sola línea. Next ya rechaza envíos de otro origen.
- **Configuración:** `RESEND_API_KEY`, `CONTACT_TO_EMAIL` (hasta 5, separados por comas) y `CONTACT_FROM_EMAIL`, solo de servidor y leídas en cada petición; documentadas en `.env.example` y el README sin valores. Sin ellas el formulario responde «no disponible» y no envía.
- **Interfaz:** campos con etiqueta, pistas y errores enlazados con `aria-describedby`/`aria-invalid`, resumen de errores con `role="alert"` y foco, estado con `role="status"`, valores conservados tras un error, mensajes ES/EN con el mismo contenido. No se muestra ningún correo ni teléfono.
- **Comprobaciones:** `typecheck` sin errores, `lint` con 0 errores (4 avisos previos ajenos), `build` correcto y `tests/contact.spec.ts` 13/13 (reglas de validación, límite de tasa, correo, paridad ES/EN, errores enlazados, `unavailable`, campo trampa, `tooFast`, sin JavaScript, 375 px sin scroll horizontal). Verificación puntual con un servidor Resend simulado (`qa/`, no versionado): 3 envíos correctos con destinatario, remitente, `reply_to`, asunto y texto esperados; el 4.º devuelve `rateLimited`; ni el HTML ni el JS contienen la clave ni el destinatario. Sin capturas, auditorías, Lighthouse ni E2E completo, por instrucción.
- **Límites:** el limitador está en memoria (una sola instancia, se reinicia con el proceso) y tras Nginx `x-forwarded-for` debe llevar la IP real; no hay CAPTCHA; no se probó contra Resend real (falta clave y dominio verificado); el canal público de contacto sigue sin aprobarse.

## Fase 5C - Microinteracciones y dirección artística

- **Alcance y verificación:** solo `typecheck` (sin errores), `lint` (0 errores) y `build` correctos, por instrucción; sin capturas, auditorías, Lighthouse ni E2E. Sin dependencias nuevas y sin tocar los showcases.
- **Magnético (`MicroInteractions`, un único listener delegado):** los botones marcados con `data-magnetic` (CTA del héroe, «Hablemos» de la cabecera, CTA de contacto y de servicios) se inclinan hasta 9 px hacia el cursor; el suavizado lo da la `transition` del propio botón, sin bucle de animación. Solo con ratón fino y nunca con movimiento reducido.
- **Profundidad de tarjetas:** luz que sigue al cursor (`--px`, `--py`) en tarjetas de proyecto, de impacto y de la galería; las tarjetas de la galería además se elevan y su miniatura se acerca un 3 %. Solo con hover y sin movimiento reducido.
- **Enlaces y navegación:** el subrayado de los enlaces de texto se dibuja de izquierda a derecha y la navegación principal marca el enlace en hover, foco o página actual con una regla; el botón de tema gira su icono; los botones tienen respuesta al pulsar (`scale` 0.98).
- **Cabecera:** la sombra gana profundidad con el scroll mediante `animation-timeline: scroll()`, sin JavaScript.
- **Revelados:** las listas de `/projects` y de la galería de `/experiences` aparecen al entrar en el viewport (`animation-timeline: view()`); la portada no se toca porque su escena GSAP ya anima sus revelados.
- **Cambio de tema:** `startViewTransition` con tipo `theme` funde el tema nuevo sobre el anterior, cabecera incluida; sin la API o con movimiento reducido el cambio es inmediato.
- **Jerarquía tipográfica:** `text-wrap: balance` en títulos y `pretty` en párrafos y listas.
- **Accesibilidad y alternativas:** todo es progresivo (`@supports`, `hover: hover`, `prefers-reduced-motion`); sin soporte queda la interfaz estática completa. Las transiciones de ruta y los showcases no cambian.
- **Pendiente real:** no se verificó visualmente ni se midió el rendimiento en esta fase; conviene revisarla en navegador antes de publicar.

## Fase 5C - Transiciones de ruta

- **Mecanismo (sin dependencias nuevas):** `ViewTransition` de React 19.3 sobre la API de View Transitions. La animación vive en la raíz del documento (`src/styles/view-transitions.css`), de modo que el navegador solo captura el viewport. Nombrar páginas completas habría capturado la altura entera de la portada con la escena de scroll. Cada página del portafolio monta un marcador oculto de 1 px (`PageTransition`) para que un cambio de ruta inicie la transición; los cambios de hash o de parámetros no la inician.
- **Dirección:** `src/i18n/transition-link.tsx` envuelve el `Link` de `next-intl` y calcula el tipo por profundidad de ruta: hacia dentro `nav-forward`, hacia arriba `nav-back`, misma profundidad y atrás/adelante del navegador usan el fundido por defecto. Se refleja en `data-transition`. Los imports de `@/i18n/navigation` no cambian.
- **Aspecto:** el contenido saliente se desvanece (140 ms) y el entrante sube 12 px (260 ms); hacia dentro/atrás se añade una deriva horizontal de 28 px. La cabecera está nombrada (`site-header`) y no se mueve. El fondo del tema queda detrás del fundido, sin destello blanco.
- **Idioma:** otro idioma es otro layout raíz, así que es una carga de documento y no una navegación blanda. El selector pasó a un `<a>` simple (evita pedir la página a Next para luego recargar) y `@view-transition { navigation: auto }` anima el cambio con un fundido simple, sin movimiento. Ambos documentos deben aceptarlo, de modo que portafolio↔showcase nunca se anima.
- **Aislamiento:** los showcases siguen siendo documentos separados sin esta hoja de estilos, sin marcador y sin elementos nombrados (verificado por prueba, incluido el CSS enlazado).
- **Movimiento reducido y alternativas:** con `prefers-reduced-motion` las animaciones de transición quedan en `none` y el cambio es inmediato. Sin la API (o sin JavaScript) la navegación funciona igual.
- **Pruebas:** `tests/transitions.spec.ts` (12 pruebas): dirección hacia dentro/atrás/misma profundidad en ES y EN, historial atrás/adelante, cabecera, idioma, ancla interna sin transición, un marcador por página, movimiento reducido, sin API, menú móvil a 375 px bajo la cabecera nombrada, aislamiento de showcases y hoja de estilos del portafolio. Resultados: 48 de 48 (4 repeticiones, 4 workers). `navigation`+`smoke` 19 de 19 y las 2 pruebas de motion que cruzan ruta e idioma, correctas. `typecheck`, `lint` (0 errores) y `build` correctos. No se ejecutaron las 251 pruebas completas, Lighthouse ni capturas por instrucción.
- **Limitación conocida:** Next encola una navegación detrás de un prefetch aún en curso; en una máquina muy cargada puede confirmarla fuera de la transición que llevaba el tipo (1 de cada ~4 repeticiones con 4 workers en una prueba) y esa vez se usa el fundido por defecto. La dirección declarada (`data-transition`) es siempre correcta. Las transiciones requieren Chromium 125 o equivalente reciente; sin ellas, la navegación es la normal.

## Fase 5D.6D - Pruebas automatizadas y cierre

- **Pruebas nuevas** (Playwright, sin dependencias nuevas): `tests/showcase-brands.spec.ts` (9 experiencias × 9 comprobaciones: metadatos ES/EN y Open Graph, aislamiento del shell y de otras marcas, hoja de estilos y fuentes propias, el portafolio no carga la marca, cambio de idioma, caso creativo ficticio, menú móvil, sin JavaScript, movimiento reducido y sin desbordes a 375/768/1280), `tests/showcase-interactions.spec.ts` (ORIGEN, WANDER, ELEVATE, ARK, MONOGRAPH, AETHER, NEXLOG y PULSE: filtros, carta y comanda, constructor, planificador, catálogo y ruta, terminal con historial, mapa, visor, cotización, horario con cruces y entradas; los formularios y estados de demostración no envían peticiones) y `tests/registry.spec.ts`.
- **Guardia del registro:** cada experiencia registrada tiene archivo de ruta (y no hay rutas huérfanas), textos y espacio de nombres en ES/EN, respuesta 200 del sitio y del caso en ambos idiomas, miniatura y enlace al caso en la galería.
- **Rutas, SEO y alternativas:** 404 para slugs, idiomas y rutas desconocidos; `robots.txt` y `sitemap.xml` válidos (vacío sin `NEXT_PUBLIC_SITE_URL`; completo, con `hreflang` de las 12 experiencias, si está definida); AETHER, VOLTAGE y ORBIT sin WebGL sin errores de consola.
- **Resultados:** `typecheck`, `lint` (0 errores), `format:check` y `build` correctos; E2E completos: 251 de 251 en la segunda corrida (la primera tuvo 1 fallo intermitente, ver abajo). Las pruebas nuevas pasaron a la primera salvo 4 errores de las propias pruebas (selectores), sin ningún fallo de producto.
- **Corregido (real, de prueba):** `motion.spec.ts` (índice de capítulos) activaba un segundo ancla con el primer desplazamiento suave aún en curso y, con la CPU saturada (8 workers), Chromium descartaba el segundo salto (5 de 16 corridas). Ahora espera a que el desplazamiento se asiente (`scrollSettled`); la aserción no cambió y pasa 24 de 24 con 8 workers. El producto no cambió.
- **Corregido (real, de prueba), 2:** la prueba de la paleta de ORBIT pulsaba `Ctrl+K` antes de la hidratación (el atajo se registra en un efecto) y tecleaba justo después de `Escape`, cuando el evento nativo `close` (asíncrono) aún podía vaciar la búsqueda (5 a 6 fallos de cada 24-40 con 8 workers). Ahora espera al botón hidratado y al evento `close`; 40 de 40 con 8 workers. Sin cambios en el producto: un usuario no teclea en el mismo milisegundo.
- **Limitaciones que se conservan:** las de 5D.6C (TBT del héroe WebGL y de AETHER, CLS de VOLTAGE y ARK con fuentes lentas, GLB de VOLTAGE sin Draco) y el aviso `THREE.Clock` de R3F. Activar un segundo ancla durante un desplazamiento suave en curso puede ser ignorado por Chromium con la CPU saturada.
- **Requisito obligatorio del despliegue:** `NEXT_PUBLIC_SITE_URL` (origen https aprobado) antes de `next build`; registrado en README, `.env.example`, ROADMAP y ARCHITECTURE. No se publica sin ella.
- **Pendiente real:** 5C (transiciones de ruta), formulario de contacto, dominio y despliegue, imagen de vista previa Open Graph (requiere material aprobado).

## Fase 5D.6C - Rendimiento y SEO

- **Aislamiento por marca:** se eliminó la ruta dinámica `showcase/[slug]` y `registry.ts` (importaba las doce marcas). Ahora cada experiencia tiene su página estática (`showcase/<slug>/page.tsx`) con helpers compartidos en `src/showcases/route.ts`. Un slug desconocido sigue respondiendo 404.
- **Antes / después** (producción local, transferencia descomprimida en KB, medida con `qa/weigh.mjs`):

  | Ruta                   | CSS      | JS          | Fuentes  |
  | ---------------------- | -------- | ----------- | -------- |
  | `/es/showcase/voltage` | 274 → 20 | 1687 → 1498 | 905 → 58 |
  | `/es/showcase/ark`     | 274 → 23 | 699 → 505   | 905 → 60 |
  | `/es/showcase/aether`  | 274 → 15 | 1612 → 1419 | 905 → 53 |
  | `/es`                  | 45 → 45  | 1672 → 1672 | 81 → 81  |

- **Lighthouse móvil** (throttling por defecto, un equipo Windows; la varianza entre corridas es alta, sobre todo en TBT): VOLTAGE perf 86 → 88-91, FCP 1368 → 764 ms; ARK 96 → 95-96, FCP 1366 → 760 ms; AETHER 85 → 78-84, FCP 1817 → 1210 ms; portafolio `/es` 74 → 76. Accesibilidad y buenas prácticas 100 en todas.
- **AETHER sin WebGL:** se comprueba WebGL2 antes de montar el canvas (`src/showcases/shared/webgl.ts`); sin WebGL se queda el póster, no se descarga el chunk de three y desaparece el `console.error`. VOLTAGE reutiliza el mismo chequeo (y respeta `saveData`).
- **SEO:** `generateMetadata` con Open Graph y Twitter (`summary`, sin imagen de vista previa porque no hay una aprobada) en portafolio y en las 12 experiencias; `robots.txt` y `sitemap.xml` (ES/EN con `alternates`). Con `NEXT_PUBLIC_SITE_URL=http://localhost:3000` (build temporal, no commiteado) Lighthouse SEO sube de 83 a 100 y el sitemap lista todas las URLs ES/EN; sin la variable, SEO queda en 83 (canonical y hreflang relativos) y el sitemap sale vacío. Hay que definir la variable al desplegar.
- **Sin cambio medible / límites:** (1) el TBT de `/es` (~1100-1200 ms en móvil con CPU ×4) y de AETHER (~600-1000 ms) lo domina three/R3F (907 KB) y GSAP, que ya cargan diferidos tras idle; diferirlos más retrasaría el héroe, y reemplazar R3F no se justifica. Un intento de armar el canvas de AETHER en idle no mejoró las cifras y se descartó. (2) CLS de VOLTAGE (0,095) y ARK (0,106, intermitente) viene del cambio de fuente de Google con fallback ajustado en conexiones lentas; se queda en `display: swap` para no sacrificar la tipografía de marca. (3) El GLB de VOLTAGE (1,7 MB) ya carga solo cerca del viewport; no se comprimió (Draco) por riesgo para la calidad. (4) El aviso `THREE.Clock` deprecado viene de la librería R3F.
- **Pendiente 5D.6D:** prueba que garantice una página por cada experiencia (el compilador ya no lo exige) y E2E.

## Fase 5D.6B - Funcionalidad, responsive y accesibilidad

- **Lint:** los dos errores `react-hooks/immutability` de `aether-canvas.tsx` se resolvieron moviendo la actualización de uniforms a una función `stepUniforms` fuera del componente; la lógica de WebGL no cambió. `pnpm lint` global queda sin errores.
- **Barrido automatizado** (producción local, Playwright + `@axe-core/playwright`, nueva devDependency solo de pruebas): 12 experiencias en ES/EN a 375, 768 y 1280 px, movimiento reducido, sin WebGL, teclado hasta el pie, formularios, enlaces ES/EN y de vuelta al caso, y el portafolio principal con sus proyectos. Sin desbordes horizontales, sin errores de consola ni respuestas 4xx, y ningún formulario envía peticiones.
- **Corregido (reales):** contraste en ORIGEN (etiqueta, leyendas y textos de "Tu taza"), ELEVATE (sticker y paso "Compartir"), NŌRA (índices de pestañas), MONOGRAPH (número de capítulo y pies de lámina) y NEXLOG (etiquetas sobre papel, subtexto del servicio elegido); nombre accesible que no contenía el texto visible en el logo de ELEVATE, las paradas del mapa de NEXLOG (la insignia A/B pasó fuera del botón) y el selector de idioma del portafolio (ahora "ES, Español"); carrusel de servicios de NEXLOG enfocable con teclado; anillo de foco visible en las paradas del mapa de NEXLOG.
- **Verificado sin cambios:** AETHER, ARK, MONOGRAPH, ELEVATE y ORBIT sin violaciones de axe tras los ajustes; foco visible y recorrido completo con teclado en las 12; sin animaciones infinitas con movimiento reducido; sin WebGL, VOLTAGE, ORBIT y AETHER caen a sus alternativas (AETHER registra un `console.error` de three al intentar crear el contexto, sin error de página); formularios con validación nativa y resúmenes en regiones vivas que declaran que no se envía nada; fuentes sin fugas entre portafolio y experiencias.
- **Decisiones:** los textos gigantes decorativos (`aria-hidden`) de AUREN, NŌRA y MONOGRAPH mantienen contraste bajo a propósito (marca de agua, exenta de WCAG 1.4.3); axe los sigue señalando.
- **Hallazgo para 5D.6C:** todas las rutas `/showcase/*` cargan una sola hoja de estilos con las doce marcas (unas 2000 reglas) porque el registro importa todos los módulos CSS; no hay fugas de estilo (clases con ámbito), pero conviene separarlas. AETHER podría omitir el chunk de three si no hay WebGL.
- **No ejecutado:** E2E completos (5D.6D) ni Lighthouse (5D.6C).

## Fase 5D.6A - Revisión y mejoras visuales

- **Avisos de demostración:** las doce franjas pasaron a una sola línea fina, "Proyecto conceptual · …" (y "Concept project · …"), que conserva la verdad específica de cada marca (sin tienda, sin reservas, sin pagos, ficticia).
- **VOLTAGE:** el configurador usa un modelo 3D real (CarConcept, Khronos glTF Sample Assets, CC BY 4.0, 11,8 MB optimizados a 1,76 MB con meshopt y WebP) con `three` y R3F. Se carga solo al acercarse a la sección, respeta movimiento reducido, se puede girar arrastrando, cambia pintura, acabado de llanta y luces, y conserva el SVG como base y alternativa si no hay WebGL. Crédito y licencia visibles. Las pistas de llantas pasaron a describir el acabado de llanta.
- **WANDER:** las escenas SVG se sustituyeron por cuatro fotografías CC0 (Wikimedia Commons) con gradación por hora del día (filtro y velo CSS), paralaje por puntero y créditos con enlace en la página.
- **AUREN, NŌRA y ORIGEN:** una banda de fotografías de referencia CC0 por marca (disposición asimétrica, arcos y instantáneas), declaradas como referencias y no como obras ni productos de la marca ficticia, con crédito y enlace.
- **NEXLOG:** advertencia de Big Shoulders resuelta (`adjustFontFallback: false` con fallback explícito); el build ya no la emite. Fotos recomprimidas y dimensiones corregidas. El seguimiento arranca con un envío de muestra visible.
- **Copy:** `Experiences.items.*` de las marcas con fotografía se actualizó (ya no afirma que todo sea SVG).
- **Ejecutado:** `pnpm typecheck`, `pnpm build`, ESLint sobre las carpetas tocadas (sin errores) y capturas puntuales de WANDER, VOLTAGE, AUREN, NŌRA y ORIGEN.
- **Pendiente para 5D.6B:** `pnpm lint` global informa dos errores `react-hooks/immutability` en `src/showcases/aether/aether-canvas.tsx` (preexistentes de 5D.4, no se tocó AETHER para preservar su WebGL). ARK, MONOGRAPH, ELEVATE, ORBIT, AETHER y el portafolio principal no se revisaron visualmente en esta fase.

## Fase 5D.5 - NEXLOG y PULSE

- **NEXLOG** (logística industrial moderna): hero con fotografía de puerto a todo el ancho, seguimiento con guía y línea de tiempo vertical de siete pasos (tres códigos de muestra), mapa SVG esquemático de nueve centros con ruta más corta (Dijkstra, tramos terrestres y aéreos) y simulador de cotización con recibo. Una sola fuente de estado enlaza mapa y cotización. Seis fotografías CC0 de Wikimedia Commons en `public/showcase/nexlog/`, licencia verificada vía API y créditos con enlace a la fuente en la propia página. Horas, tarifas y envíos son de muestra y se declaran así.
- **PULSE** (festival neobrutalista): titular cinético con fuente variable Archivo (ancho y peso reaccionan al puntero, onda en reposo), marquesina inclinada, cartel de doce artistas inventados en tres tamaños, horario filtrable por día y escenario con plan personal y detección de cruces, y selección simulada de entradas con resumen y sugerencia según el plan. No se vende, reserva ni cobra nada y la página lo dice.
- Registro: industrias `logistics`/`events` y estilo `industrial` añadidos; galería, caso, metadatos y miniaturas actualizados. `tests/experiences.spec.ts` ajustado a doce experiencias (no ejecutado).
- Sin dependencias nuevas.
- Resultados: `pnpm typecheck` correcto; `pnpm build` correcto, 81 páginas estáticas (aviso de Next sobre valores de ajuste de fuente de respaldo para Big Shoulders, sin efecto).
- No ejecutado por la regla de fase: lint, E2E, capturas, navegador, Lighthouse. El comportamiento visual, de accesibilidad y de rendimiento de ambas marcas queda sin verificar hasta 5D.6.
- No hubo push ni despliegue.

## Fase 5D.4 - ARK, MONOGRAPH y AETHER

- **ARK** (ciberseguridad futurista): mapa hexagonal de 37 nodos dibujado en Canvas 2D con arcos de ataque y barrido de radar, terminal interactiva (`help`, `status`, `scan`, `threats`, `isolate`, `restore`, historial) y dashboard simulado. Los tres comparten un reducer; todo es simulación local, declarada así.
- **MONOGRAPH** (fotografía editorial): ocho fotografías reales CC0 de Wikimedia Commons en `public/showcase/monograph/`, con licencia verificada vía API y créditos y enlaces a la fuente en la propia página. Cabecera sobreimpresa, tres pliegos con composiciones distintas, muro filtrable y visor con `dialog` nativo, flechas de teclado y selección local.
- **AETHER** (IA inmersiva): escenario WebGL con `three` y shaders propios, hasta 14 000 partículas (6 500 en pantallas pequeñas) con morfado entre seis formas, empuje del puntero y paleta/energía, más un playground simulado por tabla de palabras clave ES/EN (sin modelo, declarado). Fallback SVG con las mismas formas.
- Registro: industrias `cybersecurity`/`photography`/`ai` y estilo `immersive` añadidos; galería, caso, metadatos y miniaturas actualizados. `tests/experiences.spec.ts` ajustado a diez experiencias (no ejecutado).
- Sin dependencias nuevas.
- Resultados: `pnpm typecheck` correcto; `pnpm build` correcto, 73 páginas estáticas.
- No ejecutado por la regla de fase: lint, E2E, capturas, navegador, Lighthouse. El comportamiento visual, de accesibilidad y de rendimiento (en especial WebGL y canvas) queda sin verificar hasta 5D.6.
- No hubo push ni despliegue.

## Fase 5D.3 — ORIGEN, WANDER y ELEVATE

Alcance nuevo del roadmap: 5D.3 (ORIGEN, WANDER, ELEVATE), 5D.4 (ARK, MONOGRAPH, AETHER), 5D.5 (NEXLOG, PULSE) y 5D.6 (auditoría integral). Las reglas de Cursor limitan las fases de implementación a `typecheck` y `build`.

- **ORIGEN** (cafetería retro): toldo, sol radial y sombras duras; carta con tres categorías, taller de bebidas con taza en SVG que cambia en vivo y comanda de demostración compartida (React context, sin precios, nada se envía).
- **WANDER** (turismo cinematográfico): cuatro destinos inventados dibujados como escenas SVG en capas (bruma, grano, viñeta), cambio de hora del día con variables CSS, paralaje de puntero, planificador que arma un borrador día a día y carrete estático con todos los destinos.
- **ELEVATE** (educación creativa): barra lateral fija en pantallas anchas, catálogo filtrable por área, nivel y texto con temarios en `details`, ruta personal y progreso con anillo, hitos y siguiente lección.
- Sin WebGL ni imágenes de mapa de bits. Todo ES/EN, con franja de demostración, pie y nota de caso que declaran que son ficticios.
- Registro: 7 experiencias; nuevas industrias (turismo, educación) y estilos (retro, creativo); `experienceRoadmap` actualizado.
- `tests/experiences.spec.ts` se ajustó a siete tarjetas y a los nuevos filtros, sin ejecutarlo. No se añadieron pruebas E2E de las tres marcas; quedan para 5D.6.

### Comprobaciones de la Fase 5D.3

- `pnpm typecheck`: correcto.
- `pnpm build`: correcto, con 61 páginas estáticas.
- No se ejecutaron lint, E2E, capturas ni revisión en navegador (regla de las fases de implementación). Lo visual, el comportamiento y la accesibilidad de las tres marcas están sin verificar hasta 5D.6.

## Fase 5D.2 — NŌRA, VOLTAGE y ORBIT

Se partió de 5D.1 sin instalar dependencias. Engineering Core, portafolio y AUREN no cambiaron de apariencia.

- **Tres sitios funcionales** en ES y EN, cada uno con su identidad, fuentes, paleta, composición y CSS Modules, sin reutilizar la estructura de AUREN:
  - **NŌRA** (cosmética, minimalista): cabecera centrada, hero en arco, cuestionario que sugiere una rutina, estante con filtro y tamaño, bandeja local e ingredientes en pestañas ARIA.
  - **VOLTAGE** (automotriz, cinematográfico): HUD oscuro, flujo de aire en Canvas 2D, capítulos horizontales, configurador (acabado, llantas, luces) y simulador de carga con `estimateCharge`.
  - **ORBIT** (SaaS, bento): cabecera en píldora, espacio de trabajo interactivo, bento de funciones, paleta de comandos con `<dialog>`, facturación mensual/anual y preguntas frecuentes con `<details name>`.
- **Decisión: sin WebGL.** No se justificó en ninguna de las tres; VOLTAGE usa Canvas 2D.
- **Compartido** en `src/showcases/shared/`: `ShowcaseReveal`, `useCollapsibleNav`, `useHydrated`.
- **Registro.** `experiences` tiene ahora cuatro entradas; el registro de cargadores y la miniatura exhaustiva incluyen las tres marcas. La galería pasó a rejilla de dos columnas con tarjetas verticales. Quedan previstas solo TERRAVIVA, MAISON 27, KINETIC y OASIS.
- **Mensajes.** Espacios `Nora`, `Voltage` y `Orbit`, `Experiences.items` y 15 nombres de paleta nuevos. 1028 claves en ES y 1028 en EN, con paridad comprobada.
- **Honestidad.** Marcas ficticias declaradas en franja, pie y caso; los formularios dicen que no envían nada y las pruebas comprueban que no hay peticiones de escritura; sin precios reales en NŌRA, cifras de VOLTAGE rotuladas como ilustrativas y datos de ORBIT como ejemplo.

### Comprobaciones de la Fase 5D.2

- `pnpm typecheck`: correcto.
- `pnpm lint`: 0 errores. Única advertencia: la previa de `qa/capture-phase4.mjs`, fuera de Git.
- `pnpm format:check`: correcto.
- `pnpm build`: correcto, con 49 páginas estáticas (37 anteriores más caso y sitio de tres marcas en ES y EN).
- `pnpm test:e2e`: 137 de 137 correctas contra el build de producción. Las 99 anteriores siguen pasando.
- `tests/showcases.spec.ts`, 38 pruebas nuevas:
  - ocho por marca: metadatos, `hreflang` y franja de demostración; aislamiento (fuente, fondo, sin elementos del portafolio) y que el portafolio no carga sus fuentes; menú móvil sin desbordamiento; sin JavaScript; movimiento reducido; cambio de idioma; caso creativo;
  - NŌRA (3): cuestionario, rutina y bandeja; filtro y tamaño del estante; pestañas con teclado;
  - VOLTAGE (6): `estimateCharge`, canvas, capítulos, configurador, carga y formulario;
  - ORBIT (5): espacio de trabajo, paleta, facturación y plan marcado, preguntas frecuentes sin JavaScript y contacto.
- `tests/experiences.spec.ts` se actualizó para cuatro tarjetas, los nuevos filtros y la paridad de claves.
- Capturas en `qa/phase-5d2/` (fuera de Git): galería, pliegue, página completa, secciones y estados (rutina, bandeja, configurador, carga, paleta, facturación, casos y menús móviles) en escritorio 1440×900 y móvil 390×844, en ES y EN. Sin desbordamiento horizontal en ninguna.
- Una prueba previa de `motion.spec.ts` falló una vez por carga y pasó al repetirla; en la ejecución completa final todo pasó.

### Límites conocidos de la Fase 5D.2

- Las pestañas de ingredientes de NŌRA necesitan JavaScript para cambiar; antes de la hidratación se ven todos los paneles.
- Los efectos por scroll en CSS solo se ven en navegadores con `animation-timeline`; en los demás el contenido queda estático y completo.
- En móvil la paleta de ORBIT se abre con un botón; Ctrl/Cmd+K es solo para teclado.
- La carga de VOLTAGE es una estimación de potencia constante, no una curva real de batería.
- No se midieron Lighthouse ni Core Web Vitals (Fase 7).
- Sin publicar ni desplegar.

## Fase 5D.1 — Experiencias digitales y AUREN

Se partió de todo lo anterior sin reiniciar nada ni instalar dependencias. Engineering Core, animaciones, internacionalización, proyectos profesionales y productos independientes no se tocaron salvo lo indicado.

- **Layouts raíz independientes.**
  - Las rutas del portafolio se movieron a `src/app/(portfolio)/[locale]`. Las URLs no cambiaron.
  - Los sitios funcionales viven en `src/app/(showcase)/[locale]/showcase/[slug]` con un layout raíz propio, sin cabecera, pie, tema, fuentes ni `globals.css` del portafolio.
  - Pasar de un sitio al portafolio es una navegación completa del documento; los enlaces a `/showcase` son `<a>`.
  - El build con dos layouts raíz, `_not-found` y `next/root-params` compila sin ajustes adicionales.
- **Hallazgo y corrección en `next.config.ts`.** La regla `*.css` de Turbopack convertía cualquier `*.module.css` en CSS global (clases sin hash, `styles.root` indefinido). Se excluyó `**/*.module.css`. Sin esto, el aislamiento de AUREN era falso aunque el diseño se veía bien.
- **Registro tipado** en `src/content/experiences.ts`: categorías del portafolio, industrias, estilos, fases 5D.1 a 5D.4, `experiences` (solo AUREN) y `experienceRoadmap` (las ocho, sin renderizar). un `switch` exhaustivo en la miniatura hace que una experiencia sin miniatura no compile (desde 5D.6C cada sitio tiene su página estática; ver ARCHITECTURE).
- **Galería** en `/[locale]/experiences`: barra de las cuatro categorías, filtros por industria y por estilo con `aria-pressed`, y tarjetas con miniatura, marca, descripción, tecnologías, dirección de arte, paleta, «Ver proyecto» y «Abrir sitio funcional». Hoy hay una tarjeta y ningún enlace roto.
- **Caso creativo** en `/[locale]/experiences/[slug]`: planteamiento, dirección de arte, paleta, tipografía, interacciones, accesibilidad y rendimiento, tecnologías y la naturaleza ficticia del trabajo.
- **Navegación.** «Experiencias digitales» se añadió a la cabecera, al menú móvil y al pie, después de «Proyectos».
- **AUREN** (arquitectura, editorial contemporáneo), en ES y EN:
  - identidad propia: paleta de cinco colores, Instrument Serif y Hanken Grotesk, CSS Modules;
  - hero con composición SVG original y desplazamiento por `animation-timeline: scroll()`;
  - manifiesto, explorador de seis proyectos conceptuales con filtro por tipología y ficha, taller de luz (hora y material cambian el cielo, la sombra y el color del mismo SVG), método y contacto;
  - formulario de demostración que valida y arma un resumen local, y dice que no envía nada;
  - menú responsive que solo se pliega con JavaScript, aparición progresiva solo bajo el pliegue y movimiento reducido sin animación;
  - metadatos y `hreflang` propios.
- **Mensajes.** Espacios `Experiences` y `Auren`, más `Nav.experiences`. 626 claves en ES y 626 en EN, con paridad comprobada por prueba.
- **Reglas y documentación.** `00-project.mdc`, `01-architecture.mdc` y `06-content-i18n.mdc`, además de `ROADMAP.md` (5D.1 a 5D.4), `ARCHITECTURE.md`, `CONTENT.md`, `DESIGN_SYSTEM.md` y `README.md`.

### Comprobaciones de la Fase 5D.1

- `pnpm typecheck`: correcto.
- `pnpm lint`: correcto. Única advertencia: la previa de `qa/capture-phase4.mjs`, fuera de Git.
- `pnpm format:check`: correcto.
- `pnpm build`: correcto, con 37 páginas estáticas (31 anteriores más galería, caso y sitio en ES y EN).
- `pnpm test:e2e`: 99 de 99 correctas contra el build de producción, con WebGL por software. Las 80 anteriores no cambiaron.
- `tests/experiences.spec.ts`, 19 pruebas nuevas:
  - paridad de claves de `Experiences` y `Auren`;
  - galería con una sola tarjeta, sin marcas previstas, con enlaces que responden 200;
  - barra de categorías, filtros y navegación;
  - caso creativo en ES y EN;
  - 404 de slugs desconocidos;
  - metadatos, canonical y `hreflang`;
  - el sitio no hereda tema, pie, canvas ni capítulos del portafolio y usa su propia fuente y fondo;
  - el portafolio no carga fuentes ni hojas de AUREN;
  - anclajes y cambio de idioma;
  - explorador, taller de luz (ratón y teclado) y formulario sin peticiones de escritura;
  - móvil sin desbordamiento horizontal;
  - sin JavaScript;
  - movimiento reducido y aparición progresiva.
- Capturas en `qa/phase-5d1/` (fuera de Git): galería, caso, AUREN en escritorio y móvil, menú móvil y taller de luz en dos estados, en ES y EN.

### Límites conocidos de la Fase 5D.1

- Solo AUREN está publicada. Las otras siete previstas no existen y no se muestran.
- Con una sola experiencia, los filtros no pueden dejar la galería vacía; el mensaje de vacío existe pero solo se probó su ausencia.
- La barra de categorías enlaza a secciones de `/projects`; los filtros de `/projects` siguen siendo los tres tipos anteriores.
- No hay WebGL en AUREN. Está previsto en las experiencias de 5D.2 y 5D.3 que lo necesiten.
- No se midieron Lighthouse ni Core Web Vitals; esa medición corresponde a la Fase 7.
- Sin publicar ni desplegar.

## Addendum 5B — contenido de producto e ingeniería asistida por IA

Se partió de la Fase 5B ya entregada: escena de scroll, taxonomía de tres tipos, filtros y logros de intranet y Help Desk. No se reinició nada ni se añadieron dependencias. Todos los componentes nuevos son de servidor.

- **Fuente de los hechos.** Lo declaró el propietario. No se inspeccionaron otros repositorios ni proyectos locales.
- **Productos.**
  - `kipukitchen`: tipo, stack de siete capas y siete dominios con 53 funciones.
  - `khiputicket`: tipo, stack React, Python, FastAPI y MySQL, y 27 dominios numerados en seis áreas.
  - Sin ™ ni ®, sin disponibilidad comercial y sin estado de despliegue.
- **Casos de Grupo Kong.**
  - `corporate-intranet`: Laravel y Vue.js, 17 dominios en cinco grupos.
  - `enterprise-help-desk`: Laravel y Vue.js, 15 capacidades en cinco grupos.
  - Las fechas se rotulan como periodo en la organización.
  - Los logros de la experiencia nombran Laravel y Vue.js. Los del comercio electrónico no cambiaron.
- **Redirecciones.** `independent-pos` e `itsm` redirigen con 308 a los slugs nuevos, con y sin prefijo de idioma.
- **Trabajo seleccionado.**
  - Dos composiciones insignia: KipuKitchen y KhipuTicket.
  - Tres casos profesionales: ERP, gestión documental y modernización.
  - Seis filas: intranet, Help Desk, POS, comercio electrónico, ZEPHYRA y ARM.
  - El índice abre con los productos.
- **Sobre mí.**
  - Tres dominios de práctica en «Enfoque».
  - Una tarjeta de ingeniería de software asistida por IA con el texto del propietario y un flujo de cinco pasos en CSS.
- **Ecosistema.** Grupo «Desarrollo asistido por IA» con nota de que no son certificaciones. El diagrama pasa a siete nodos.
- **Visuales.** Cuatro SVG conceptuales nuevos.
- **Galería.** Modelo `media` vacío, que no renderiza nada.
- **Limpieza.** Se eliminó `ProductMark`, que quedó sin uso.
- **Mensajes.** 428 claves en ES y 428 en EN, con paridad comprobada por prueba.

### Comprobaciones del addendum

- `pnpm typecheck`: correcto.
- `pnpm lint`: correcto. Única advertencia: la previa de `qa/capture-phase4.mjs`, fuera de Git.
- `pnpm format:check`: correcto.
- `pnpm build`: correcto, con 31 páginas estáticas.
- `pnpm test:e2e`: 80 de 80 correctas contra el build de producción, con WebGL por software.
- Cambios en las pruebas existentes, solo donde el contenido cambió por decisión del propietario:
  - `content.spec.ts` sustituye los slugs anteriores.
  - La prueba de Grupo Kong ahora exige enlaces a la intranet y al Help Desk; antes exigía que no existieran.
  - Trabajo seleccionado pasa de 3 a 5 tarjetas.
  - `theme.spec.ts` usa `khiputicket`.
  - `projects.spec.ts` añade los dos casos de Kong a la lista de casos profesionales.
- Pruebas nuevas:
  - `content.spec.ts`: el comercio electrónico conserva PHP, Laravel, Docker y 50K+, y la intranet y el Help Desk muestran solo Laravel y Vue.js, sin resultados ni cifras.
  - `products.spec.ts`, 9 pruebas:
    - KipuKitchen en ES y EN, con stack, 5 grupos más seguridad y móvil, 53 funciones, Niubiz en sandbox, relacionados y contacto;
    - KhipuTicket con 27 dominios numerados del 01 al 27 en seis áreas y nota de marcos;
    - intranet (17) y Help Desk (15) con numeración completa y nota de periodo;
    - redirecciones 308 por idioma y sin prefijo;
    - cambio de idioma y de tema en una página de producto;
    - sección de IA y grupo de IA, con siete nodos y sin títulos prohibidos;
    - paridad de claves;
    - desborde en 360, 768 y 1440px;
    - ausencia de errores de consola.

### Revisión visual del addendum

En `qa/phase-5b/addendum/`, fuera de Git, con GPU real en Chromium:

- trabajo seleccionado en escritorio oscuro y claro, y en móvil;
- la tarjeta de IA en escritorio y en móvil claro;
- Sobre mí, el ecosistema y Grupo Kong;
- KipuKitchen en escritorio ES y en móvil EN;
- KhipuTicket en escritorio claro EN y en móvil ES;
- intranet, Help Desk y el índice.

No se repitieron las mediciones de rendimiento de 5B.

### Pendiente del addendum

- Capturas autorizadas por el propietario para cada producto y caso.
- Detalles de arquitectura, como el framework de .NET de KipuKitchen.
- Estado de despliegue y disponibilidad comercial, sin verificar.
- URL públicas aprobadas.
- No hubo push.

## Fase 5B — completado

- Dependencia nueva: `gsap` 3.15.1, que incluye ScrollTrigger. Se instaló con `pnpm add` sin conflictos. Sin Lenis, Motion ni `@gsap/react`. Next.js, React y three no cambiaron.
- Escena de scroll solo en el inicio: `MotionProvider` importa `scroll-scene.ts` tras la hidratación, en una tarea ociosa, y nunca con movimiento reducido. Todo vive en un `gsap.matchMedia()` que se revierte al desmontar, al cambiar de idioma y al activar movimiento reducido.
- Transiciones distintas por capítulo, línea de tiempo de experiencia, mapa del ecosistema en SVG, cierre de contacto con líneas convergentes y parallax solo en capas decorativas del trabajo seleccionado.
- Índice de capítulos fijo desde 80rem, con enlaces reales, `aria-current` y operable con teclado.
- El core responde al scroll: GSAP escribe solo el progreso y el bucle de R3F lo interpola. En pausa conserva la pose; con movimiento reducido queda en reposo.
- Core con marcos y cintas más gruesos, más metal y más brillo. En móvil el visual sigue a los llamados y mide hasta 21rem.
- Contenido: intranet corporativa y Help Desk en Grupo Kong, sin cifras propias. Dos productos independientes, `independent-pos` e `itsm`, con título y resumen y sin stack, clientes, SUNAT ni ITIL. Los slugs existentes no cambiaron. El índice tiene tres secciones y cuatro filtros.
- `next-themes` 0.4.6 revisado de nuevo: se mantiene `scriptProps` inerte tras la hidratación porque es API pública. Ahora lo cubren pruebas.

Correcciones durante la fase:

- Un core en pausa pintaba un fotograma al hacer scroll. Causa: la medición por scroll de R3F. Se corrigió con `resize={{ scroll: false }}`.
- Un `ScrollTrigger.refresh()` al cargar las fuentes cancelaba el scroll suave de los anclajes. Se quitó el refresh manual.
- El montaje de la escena alternaba lecturas de layout y escrituras de estilo por elemento. Ahora lee, escribe y crea triggers en pasadas separadas.
- `compileAsync`: el cuerpo de la escena se muestra cuando los programas están enlazados.

## Comprobaciones

- Línea base antes de los cambios: `pnpm check` correcto con la advertencia previa de `qa/capture-phase4.mjs`, y 45 de 45 pruebas de Playwright.
- `pnpm check` (lint, tipos, formato y build): correcto. Única advertencia: la previa de `qa/capture-phase4.mjs`, fuera de Git. 27 páginas estáticas.
- `pnpm test:e2e`: 70 de 70 correctas contra el build de producción, con WebGL por software. Las 45 anteriores no se modificaron. Antes de `compileAsync` y del montaje por pasadas, la suite pasó también con `--repeat-each=2` (138 de 138). Las 25 nuevas:
  - `motion.spec.ts`: arranque y revelado; contenido completo sin JavaScript; movimiento reducido sin GSAP ni estilos en línea; reversión al activar movimiento reducido; core en pausa quieto durante el scroll; navegación de ida y vuelta con una escena, un canvas y los mismos triggers; índice de capítulos con anclajes, `aria-current`, teclado y oculto en 1024px; restauración del scroll al volver de un caso; tema antes y después de la escena; remontaje por idioma; el contexto liberado al desmontar no degrada el siguiente core; escena sin WebGL; rutas sin GSAP; scroll completo sin errores.
  - `content.spec.ts`: intranet y Help Desk en ES y EN; orden cronológico; páginas de productos independientes sin enlaces ni imágenes; filtros; trabajo seleccionado; desborde en 360, 390, 768, 1024, 1440 y 1920px.
  - `theme.spec.ts`: primer pintado oscuro y claro antes de la hidratación en tres rutas; persistencia con recarga, atrás, adelante e idioma; script inerte tras el remontaje sin advertencias; mismo hash del script en cuatro páginas.
- Ninguna prueba depende de tiempos fijos: esperan atributos de estado como `data-motion-scene`.

## Mediciones

Build de producción local, Chromium de Playwright sin interfaz y el mismo equipo de la Fase 5A. Resultados en `qa/phase-5b/`, fuera de Git.

Tamaño, gzip calculado sobre los archivos del build con `qa/bundle-split-5b.mjs`:

| Medida                                   | Antes de 5B | Después   |
| ---------------------------------------- | ----------- | --------- |
| JS inicial de `/es`                      | 200 916 B   | 201 742 B |
| Chunk 3D diferido                        | 248 815 B   | 249 033 B |
| Chunk GSAP diferido, solo en `/es`       | —           | 45 983 B  |
| JS inicial de `/es/projects`             | 197 006 B   | 196 998 B |
| JS inicial de `/es/contact` y de un caso | 196 531 B   | 196 531 B |

Las rutas internas precargan un chunk de 5 211 B (antes 4 385 B) con los componentes cliente del inicio. No contiene GSAP; una prueba lo verifica.

Carga y fotogramas con GPU (RTX 3050, D3D11), mediana de 3:

| Medida                                | Antes de 5B           | Después               |
| ------------------------------------- | --------------------- | --------------------- |
| JS transferido en `/es` tras 2.5 s    | 413 104 B             | 460 431 B             |
| LCP de `/es`, escritorio              | 200 ms                | 180 ms                |
| CLS de `/es`, escritorio / móvil      | 0 / 0.0031            | 0 / 0.0031            |
| Tareas largas, escritorio             | 4 (305 ms)            | 2 (160 ms)            |
| Tareas largas, móvil 390              | 1 (57 ms)             | 2 (179 ms)            |
| Perfil, escritorio / móvil 390        | high / medium         | high / high           |
| Fotogramas por segundo                | 60.3                  | 60.3                  |
| Draw calls / triángulos               | 9 / 43 754            | 9 / 43 754            |
| Draw calls fuera de pantalla          | 0                     | 0                     |
| Scroll completo, escritorio           | 60.2 fps, p95 16.8 ms | 60.2 fps, p95 16.7 ms |
| Scroll completo, móvil                | 60.2 fps, p95 16.8 ms | 60.2 fps, p95 16.7 ms |
| Tareas largas y CLS durante el scroll | 0 y 0                 | 0 y 0                 |

- El perfil móvil de 390px pasa a `high` porque el visual ahora mide 336px y supera el umbral de 260px. El contexto de medición no emula un dispositivo táctil; con puntero táctil la heurística sigue empezando en `medium`.
- Sondas de la escena (5 cargas): con GPU, el montaje de GSAP no añadió tiempo medible frente a movimiento reducido. Antes del montaje por pasadas, en software, terminaba en una tarea larga de 53 a 65 ms; después, en 3 de 5 cargas no hubo tarea larga en ese punto.
- `compileAsync`: con GPU y `KHR_parallel_shader_compile`, la espera bloqueante de enlace bajó de 37–46 ms a unos 10 ms con la caché de shaders caliente, y de 579 a 336 ms en la primera carga de un perfil nuevo. Lo que queda son los shaders del `PMREMGenerator`, que three compila de forma síncrona. La mediana de tareas largas con GPU bajó de 136 a 80 ms. Software no tiene compilación paralela.
- Software (SwiftShader): los fotogramas siguen en 60.3 fps, 8 draw calls, 9 698 triángulos y 0 fuera de pantalla. Las tareas largas de carga no son comparables: durante las mediciones finales corría un emulador con la CPU al 62 %, y las medianas variaron entre 247 y 598 ms según la tanda. La línea base fue de 158 ms.
- No se ejecutó Lighthouse. Las cifras son de un equipo.

## Revisión visual

En `qa/phase-5b/`, fuera de Git:

- `screens/`: hero de escritorio y móvil en ambos temas, tres poses de scroll del hero, cada capítulo en escritorio y móvil en ambos temas, productos independientes en el inicio y en el índice, la página de `independent-pos`, Grupo Kong, el índice de proyectos y la página completa en ambos temas.
- `videos/`: scroll completo de escritorio y de móvil, puntero y cámara, cambio de tema, navegación a un caso y al índice con filtros, fallback estático y movimiento reducido. Fotogramas extraídos en `videos/frames/`.

Capturas y vídeos con GPU real en Chromium. Sin desborde horizontal en los seis anchos probados.

## Limitaciones conocidas

- R3F 9.8.2 con three 0.187 imprime en consola la advertencia de obsolescencia de `THREE.Clock`.
- Cambiar de idioma remonta la escena porque `locale` es el root param del layout.
- En la primera carga en frío, los shaders del entorno PMREM todavía bloquean el hilo principal.
- No se probó en dispositivos móviles reales, Safari ni Firefox.

## Pendiente

- Repetir las mediciones por software con el equipo libre.
- Fase 5C y Fases 6 a 8.
- Las aprobaciones de material siguen en `docs/PROJECT_ASSETS.md`.
- No hubo push.

## Siguiente paso

Esperar autorización para la Fase 5C.

## Fase 5A — registro

- Engineering Core 3D procedural con React Three Fiber 9.8.2 y three 0.187.0, fallback SVG equivalente, perfiles `high`, `medium` y `low`, pausa accesible, movimiento reducido, pausa fuera de pantalla y liberación de recursos.
- Indicador de `pnpm dev` resuelto con `scriptProps` inerte de `next-themes` tras la hidratación.
- `pnpm check` correcto y 45 de 45 pruebas de Playwright.
- Medición de referencia: JS inicial transferido 163 989 B, chunk 3D 249 115 B, 60.3 fps, 9 draw calls, 0 fuera de pantalla, CLS 0, tareas largas 3 (233 ms) con GPU y 5 (640 ms) por software. Capturas en `qa/phase-5a/`.
