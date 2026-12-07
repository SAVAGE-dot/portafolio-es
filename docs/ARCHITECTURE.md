# Arquitectura

## Decisión

La aplicación usa Next.js 16.4 con App Router, React 19, TypeScript estricto y Tailwind CSS 4. Desde la Fase 5D.1 hay dos layouts raíz, uno por grupo de rutas: `src/app/(portfolio)/[locale]/layout.tsx` y `src/app/(showcase)/[locale]/layout.tsx`. En ambos `locale` es un root param, así que `next-intl` puede leerlo con `next/root-params` sin forzar renderizado dinámico.

## Directorios

- `src/app`: rutas, layouts localizados, metadatos y 404. `(portfolio)` contiene el portafolio y `(showcase)` los sitios funcionales de Experiencias digitales. Una ruta `[...rest]` en `(portfolio)` convierte las URLs desconocidas dentro de un idioma en el 404 localizado.
- `src/showcases`: un directorio por experiencia (`auren`) con su contenido, fuentes, hoja de estilos de CSS Modules, arte SVG y componentes, más `route.ts` compartido (metadatos, viewport y parámetros estáticos). Cada marca tiene su propia página estática en `src/app/(showcase)/[locale]/showcase/<slug>/page.tsx`, de modo que una ruta solo carga el CSS y las fuentes de su marca.
- `src/features/experiences`: galería, caso creativo y miniaturas de Experiencias digitales dentro del portafolio.
- `src/components/ui`: primitivas de composición, botón y enlace.
- `src/components/brand`: monograma y wordmark.
- `src/components/layout`: cabecera, menú móvil, pie, navegación y selectores.
- `src/components/providers`: proveedor de tema.
- `src/components/three`: escena WebGL del Engineering Core, geometría, materiales y perfiles de calidad. Solo se carga con import dinámico.
- `src/components/motion`: preferencias de movimiento, `MotionProvider` del inicio, escena de scroll con GSAP (import dinámico) e índice de capítulos.
- `src/features/home`: compone los capítulos del inicio y sigue siendo un Server Component.
- `src/features/hero`, `impact`, `about`, `experience`, `skills` y `contact`: capítulos del inicio. `EngineeringCore` es el único cliente del hero.
- `src/features/projects`: índice, trabajo seleccionado, caso de estudio y visuales SVG por proyecto.
- `src/features/services`: capacidades profesionales, sin precios ni disponibilidad.
- `src/content`: hechos compartidos, sin prosa localizada. Incluye perfil, experiencia, proyectos, habilidades, formación, métricas de impacto y servicios.
- `src/config`: nombre del sitio y anclajes de navegación.
- `src/i18n`: routing, navegación y configuración de la petición.
- `src/lib`: metadatos y formato de fechas.
- `src/styles`: tokens y fondo global.
- `src/types`: ampliación de tipos de `next-intl`.
- `messages`: catálogos `es` y `en`.
- `public/brand`: SVG del monograma con color explícito.
- `tests`: humo, navegación, inicio, Engineering Core, proyectos, contenido, movimiento y tema de Playwright.
- `src/proxy.ts`: negociación de locale. En Next.js 16 este archivo sustituye a `middleware.ts`.

`src/hooks` queda reservado. No hay módulos vacíos.

## Renderizado

Los componentes de servidor son el valor por defecto. Son cliente la navegación, el menú móvil, el selector de idioma, el selector de tema, `EngineeringCore`, `MotionProvider`, `ChapterProgress` y el filtro del índice de proyectos. El selector de idioma lee la query con `useSearchParams` dentro de `Suspense`. No hay estado global aparte del tema.

El script de `next-themes` solo se ejecuta desde el HTML del servidor. Un cambio de idioma remonta el proveedor en el cliente, y React 19 marcaba en desarrollo el `<script>` creado en cliente. Tras la hidratación, `ThemeProvider` pasa `scriptProps` con `type="application/json"`: la copia del cliente es un bloque de datos inerte y el indicador de incidencias de desarrollo queda en cero.

En la Fase 5B se revisó de nuevo con el código de `next-themes` 0.4.6, la última versión publicada. `scriptProps` es API pública: el componente lo esparce antes de `suppressHydrationWarning`, `nonce` y el contenido, y nunca fija `type`. En el remontaje, el estado del proveedor se inicializa desde `localStorage` y la clase de `html` no se toca, así que no hay parpadeo. El contenido del script es determinista: una CSP con hash es posible y el componente también acepta `nonce`. Se mantiene el workaround porque no depende de APIs internas. Lo cubren pruebas de primer pintado oscuro y claro antes de la hidratación, rutas internas, recarga, atrás y adelante, cambio de idioma, persistencia, un script inerte tras el remontaje y el mismo hash del script en cuatro páginas.

`EngineeringCore` aísla el visual del hero. Su contrato es el contenedor `data-engineering-core`: proporción cuadrada, `aria-hidden`, `pointer-events-none` y la clase de ancho que recibe. El contenido del hero no depende de él.

## Engineering Core 3D (Fase 5A)

La forma vive en `src/features/hero/engineering-core-form.ts`, TypeScript puro compartido por el SVG y la escena: 26 marcos superelípticos apilados con cintura, giro acumulado de 0.86π, un forjado de acento cada cinco capas, cuatro cintas helicoidales en las esquinas, un eje, un núcleo facetado con jaula y un dial con marcas. Todo es determinista; las partículas usan una semilla fija.

- `EngineeringCoreFallback` es un Server Component. Proyecta la misma forma en la pose de reposo y la dibuja como SVG. Es lo primero que se pinta y lo que queda si WebGL no está disponible.
- `EngineeringCore` es cliente. Decide el perfil cuando el visual se acerca al viewport y el navegador está ocioso, y carga `src/components/three/engineering-core-canvas` con `next/dynamic` y `ssr: false`. El canvas aparece por opacidad sobre el SVG, en la misma caja: no hay salto de layout.
- `engineering-core-geometry.ts` construye barridos con sección superelíptica y normales analíticas, `InstancedMesh` para los marcos y geometrías fusionadas para las cintas. Alto: 9 draw calls y 43 754 triángulos por fotograma.
- `engineering-core-materials.ts` define paletas PBR por tema y un estudio procedural (caja y softboxes) convertido con `PMREMGenerator`. El tema se cambia en el sitio: no se recompilan shaders. Cada escena cachea el entorno de cada tema que ya generó.
- `render-quality.ts` elige `high`, `medium`, `low` o estático. Usa `saveData`, una sonda WebGL2 desechable, `failIfMajorPerformanceCaveat`, el nombre del renderer solo para reconocer rasterizadores por CPU, puntero táctil, `deviceMemory`, núcleos y ancho del visual. No mira el user agent y no envía nada.

Perfiles:

| Perfil | DPR máximo | Antialias | Partículas | Entorno PMREM | Triángulos medidos |
| ------ | ---------- | --------- | ---------- | ------------- | ------------------ |
| high   | 1.75       | sí        | 90         | 256           | 43 754             |
| medium | 1.5        | sí        | 36         | 128           | 21 762             |
| low    | 1          | no        | 0          | ninguno       | 9 698              |

`low` no usa PMREM: en SwiftShader generar el entorno bloqueaba el hilo principal entre 1.3 y 2 s. Sin entorno, los metales se sombrean como satinado para no verse negros.

En ejecución, tras 20 fotogramas de calentamiento se promedian 60. Si superan 1/30 s se baja un perfil; si superan 1/15 s se salta a `low`, y desde `low` al SVG. La pérdida de contexto WebGL, un error de render (error boundary) o la falta de WebGL dejan el SVG.

El bucle usa `frameloop` de R3F: `always` solo si el visual es visible y la pestaña está activa, `never` fuera de pantalla y `demand` con movimiento reducido o en pausa. El delta se limita a 1/20 s y no se crean objetos por fotograma. El puntero se lee con eventos pasivos sobre `[data-hero]`, en una ref; no hay estado de React por movimiento ni `OrbitControls`. Se ignora el puntero táctil.

Recursos: geometrías y materiales se liberan al desmontar, los entornos y el `PMREMGenerator` también, y R3F fuerza la pérdida del contexto al desmontar el canvas. Volver al inicio tras navegar deja un solo canvas.

Un cambio de idioma remonta la escena porque `locale` es el root param del layout. Un cambio de tema no la remonta.

`?core-debug` muestra fps, draw calls, triángulos y DPR solo con `NODE_ENV=development`. En producción no se renderiza.

Desde la Fase 5B el canvas usa `resize={{ scroll: false }}`: la medición por scroll de R3F invalidaba un fotograma aunque el core estuviera en pausa. Las mallas viven en un grupo oculto hasta que `compileAsync` resuelve; el entorno y la paleta se configuran antes para que los programas compilen con sus defines finales. `onReady` y la medición de fotogramas lentos esperan a esa compilación. La luz viajera queda fuera del grupo oculto para que el estado de luces sea el mismo al compilar y al pintar.

## Escena de scroll (Fase 5B)

`MotionProvider` envuelve el inicio. Tras la hidratación, y nunca con movimiento reducido, importa `scroll-scene.ts` y lo monta en una tarea ociosa (`requestIdleCallback`, con `setTimeout` como alternativa). Ninguna otra ruta carga GSAP.

- Todo se construye en un único `gsap.matchMedia()` con las condiciones `motion`, `desktop` (64rem) y `wide` (80rem). `revert()` restaura la página estática al desmontar, al cambiar de idioma o al activar movimiento reducido.
- Las secciones siguen siendo Server Components y marcan sus objetivos con atributos `data-*`. El contenido está completo sin JavaScript.
- Solo se ocultan elementos por debajo del pliegue. No se usa `autoAlpha`: un elemento oculto sigue siendo enfocable y el foco lo revela.
- El montaje registra primero los efectos, luego lee el layout en una sola pasada, después escribe estilos y al final crea los triggers. Los triggers con scrub van al final porque pintan al refrescar.
- No hay `ScrollTrigger.refresh()` manual: restaura la posición y cancelaba el scroll suave de los anclajes.
- Cada capítulo tiene ritmo propio (dirección, distancia, easing). Hay parallax solo en capas decorativas del trabajo seleccionado y solo en escritorio.
- El hero escribe su progreso en una ref (`CoreScroll`). El bucle de R3F lo interpola y aplica giro, inclinación, descenso, escala y cámara. En pausa conserva la pose; con movimiento reducido vuelve a reposo.
- `ChapterProgress` es un `nav` fijo con enlaces reales a cada ancla, visible desde 80rem. Un `IntersectionObserver` marca `aria-current="location"`. El relleno del carril lo anima la escena.

La navegación principal apunta a `/#work`, `/#about` y `/#experience`. El inicio añade `#impact`, `#skills` y `#services`. El llamado a la acción apunta a `/contact`. Los casos viven en `/projects/[slug]`. Desde otra página, `next-intl` conserva el idioma y, con él, el caso abierto.

## Proyectos

`src/content/projects.ts` es la fuente estructural: slug, categoría, experiencia relacionada, tecnologías verificadas, métricas de impacto asociadas, orden, galería `media` y estado interno (`draft`, `case-study`, `showcase`, `overview`). Las fechas, la organización y el rol se leen de la experiencia. Los logros se leen de los catálogos de `Experience`. La prosa propia del caso —título, resumen y desafío— vive en `Cases`.

Los estados internos no se renderizan. Un caso omite la sección de resultados si no tiene una métrica verificada. ZEPHYRA y ARM permanecen como fichas breves.

Hay tres tipos (`projectKinds`): profesional, independiente y personal. La jerarquía vive en `showcase`: `flagship` para KipuKitchen y KhipuTicket, `featured` para el ERP, la gestión documental y la modernización, y `secondary` para el resto. `projectTitle` y `projectSummary` resuelven el texto según la categoría. El índice agrupa los tres tipos en secciones con encabezado y un filtro con `aria-pressed`. `generateStaticParams` incluye todos los slugs publicados. Un slug desconocido usa el 404 localizado.

`ProjectPage` elige la vista por estado: `case-study` usa `CaseStudy`, `showcase` usa `ProductShowcase` y `overview` usa la ficha breve. `ProductShowcase` comparte cabecera, ficha, stack por capa, identidad, galería, relacionados y contacto; las secciones propias están en `KipuKitchenSections` y `KhipuTicketSections`. `CaseStudy` añade «Capacidades funcionales» cuando el caso tiene dominios, y entonces rotula el periodo como periodo en la organización.

`src/content/capabilities.ts` guarda los dominios declarados en el orden original del propietario y su agrupación (`DomainGroup`). Los ids son literales, de modo que `Products.<slug>.features.<id>`, `Products.khiputicket.domains.<id>` y `Cases.<slug>.domains.<id>` se comprueban en tipos. `domainNumber` deriva la numeración de la lista original. `CapabilityGroups` renderiza cada grupo como `section` con encabezado y todos los elementos visibles, sin acordeones.

`independent-pos` e `itsm` son slugs anteriores. `redirects()` en `next.config.ts` los envía con 308 a `kipukitchen` y `khiputicket`, con prefijo `es` o `en` y sin prefijo. Las redirecciones de configuración se evalúan antes del proxy, que después negocia el idioma.

`ProjectGallery` acepta imágenes autorizadas con texto alternativo por idioma y no renderiza nada si la lista está vacía. Hoy todas las listas están vacías.

Cada proyecto profesional y cada producto tiene un visual SVG aislado, decorativo y con `aria-hidden`. El pie visible lo declara como representación conceptual. El visual de KhipuTicket se genera a partir de las seis áreas y su número de dominios.

La subsección de IA de Sobre mí (`AiWorkflow`) es una lista ordenada con conectores en CSS. No añade canvas ni JavaScript de cliente.

## Experiencias digitales (Fase 5D.1)

Categoría de estudios independientes de diseño y desarrollo web. Las marcas, los textos y los proyectos de cada experiencia son ficticios; no se atribuye ningún cliente, testimonio, resultado ni certificación.

**Rutas.** `/[locale]/experiences` (galería), `/[locale]/experiences/[slug]` (caso creativo, dentro del portafolio) y `/[locale]/showcase/[slug]` (sitio funcional, sin portafolio). `generateStaticParams` sale del registro, así que solo se prerrenderiza lo construido y un slug desconocido devuelve 404.

**Registro tipado.** `src/content/experiences.ts` tiene `experiences`, con solo lo construido, y `experienceRoadmap`, con las ocho previstas y que nunca se renderiza. La galería, el caso y el sitio leen `experiences`, de modo que una tarjeta sin sitio o un enlace roto no pueden existir. `ExperienceSlug` se deriva de ese registro y el `switch` exhaustivo de `ExperienceThumbnail` hacen que registrar una experiencia sin miniatura sea un error de compilación. La existencia de la página `showcase/<slug>` de cada experiencia ya no la comprueba el compilador; la garantiza `tests/registry.spec.ts` (archivo de ruta, textos ES/EN, 200 en ambos idiomas, miniatura y enlace al caso, sin rutas huérfanas).

**Aislamiento.** Dos layouts raíz. El del portafolio conserva `SiteShell`, el tema, las tres fuentes y `globals.css`. El de los sitios es un `<html>` y un `<body>` sin márgenes. Cada marca aporta su propio documento: sin cabecera, pie, tema, Tailwind, `MotionProvider` ni escena GSAP del portafolio. Ir de un sitio al portafolio, o al revés, es una navegación completa del documento, y por eso los enlaces a `/showcase` son `<a>` y no `Link`. Los tokens, las fuentes (`next/font`, variables dentro del componente de la marca) y la hoja (CSS Modules) viven bajo la clase raíz de cada marca, y `:where(.root)` mantiene los reinicios con especificidad cero.

**CSS Modules y Tailwind.** `turbopack.rules["*.css"]` pasa el CSS por `@tailwindcss/turbopack` con `as: "*.css"`. Eso convertía cualquier `*.module.css` en CSS global sin alcance. La regla excluye ahora `**/*.module.css`. Si un módulo exporta `undefined`, es lo primero que hay que revisar.

**Carga.** El sitio se importa dinámicamente por slug. El código, las fuentes y la hoja de AUREN solo se piden desde su ruta; una prueba comprueba que el portafolio no los carga. La galería importa el arte SVG de la miniatura, nunca la hoja ni las fuentes.

**AUREN.** Todo el arte es SVG original. `AurenMotion` revela por `IntersectionObserver` solo lo que está bajo el pliegue, nada con movimiento reducido, y el foco revela lo que contiene. La composición del hero se desplaza con `animation-timeline: scroll()` bajo `@supports`. El menú se pliega solo cuando hay JavaScript (`useSyncExternalStore`), así los enlaces nunca desaparecen. El taller de luz es una vista del estado: hora y material cambian el cielo, la sombra y el color del mismo SVG. El formulario valida y arma un resumen local; no hay `fetch` ni envío.

**Fase 5D.2: NŌRA, VOLTAGE y ORBIT.** Mismo patrón que AUREN, cada uno en `src/showcases/<slug>/` con su `*.module.css`, fuentes `next/font` en la raíz de la marca, contenido tipado (`*-content.ts`), arte SVG y un componente de servidor `*-site.tsx`. Solo lo interactivo es `"use client"`.

- `src/showcases/shared/` reúne tres mecanismos sin estilo: `ShowcaseReveal` (aparición progresiva solo bajo el pliegue, nada con movimiento reducido o sin JavaScript), `useCollapsibleNav` (menú que solo se pliega con JavaScript, con Escape y retorno del foco) y `useHydrated`.
- **Sin WebGL.** Ninguna de las tres lo justifica. VOLTAGE dibuja el flujo de aire en Canvas 2D: pausa fuera de pantalla y con la pestaña oculta, y muestra un fotograma estático con movimiento reducido. El resto es SVG y CSS. El efecto de relleno del texto en NŌRA y la barra de progreso de capítulos en VOLTAGE usan `animation-timeline` solo bajo `@supports` y `prefers-reduced-motion: no-preference`.
- **NŌRA.** El cuestionario (`buildRoutine`), el estante filtrable con tamaño y la bandeja comparten estado en un único componente de cliente que recibe como `children` la sección de ingredientes. Las pestañas siguen el patrón ARIA con flechas, Inicio y Fin.
- **VOLTAGE.** `estimateCharge` es una función pura con potencia constante y eficiencia fija; está probada. Configurador y carga son vistas de estado, y los controles deslizantes mantienen una separación mínima del 5 %.
- **ORBIT.** La paleta de comandos usa `<dialog>` nativo con `combobox` y `listbox`, y se conecta con la facturación mediante un `CustomEvent`. Las preguntas frecuentes son `<details name>`, un acordeón exclusivo sin JavaScript.
- Los formularios arman un resumen local y no hacen peticiones de escritura; las pruebas lo comprueban.

**Categorías.** `portfolioCategories` registra las cuatro categorías del portafolio. Se muestran como una barra en `/experiences` y enlazan a la sección correspondiente de `/projects`; los filtros de `/projects` siguen siendo los tres tipos anteriores.

## Menú móvil

`body` tiene `isolation: isolate` y crea el stacking context raíz. La cabecera es `sticky` con `z-40` y fondo `bg-background` opaco. El panel abierto es `fixed`, desde `--header-height` hasta el borde inferior, con `z-50` y el mismo fondo opaco. Ese `z-50` ordena dentro del contexto de la cabecera; no hace falta un índice extremo porque el hero permanece en flujo normal. El panel bloquea el scroll de `html` y `body`, marca `inert` el contenido y el pie, cicla el foco y devuelve el foco al botón con Escape. Al elegir una ruta se cierra. El padding de la barra de desplazamiento se restaura al cerrar.

## Despliegue previsto

La infraestructura principal prevista es una VPS propia. La estrategia de empaquetado es el output `standalone` de Next.js, servido con Docker y Docker Compose, detrás de Nginx y HTTPS con Let's Encrypt. El subdominio personalizado sigue pendiente de confirmación. GitHub Actions será el canal de CI/CD. Vercel queda como alternativa opcional, no como dependencia del código.

Esta fase no crea Docker, Nginx, certificados ni workflows de despliegue, y no pide credenciales. La configuración definitiva pertenece a la Fase 8. El build actual no activa `output: "standalone"` todavía, para no cambiar el empaquetado antes de esa fase.

## Límites

No hay base de datos, autenticación, backend propio ni Redux. El contacto es una página informativa. Los proyectos personales no tienen CMS ni datos inventados.

## Internacionalización

Locales `es` y `en`, prefijo siempre visible y español por defecto. `/` redirige según `Accept-Language` y, si no hay coincidencia, a `/es`. Los enlaces de idioma usan la ruta sin prefijo para conservar la página actual.

## Metadatos

Cada página define título, descripción, canonical y `hreflang` relativos, incluido `x-default`. `metadataBase` solo se añade si `NEXT_PUBLIC_SITE_URL` es una URL http(s) válida. No hay dominio ficticio. `NEXT_PUBLIC_SITE_URL` es obligatoria al desplegar (definida antes de `next build`): sin ella `sitemap.xml` sale vacío y canonical y `hreflang` quedan relativos.
