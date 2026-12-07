# Hoja de ruta

## Fase 1 — Fundación

Base de Next.js, TypeScript estricto, Tailwind, ESLint, Prettier, localización, temas, contenido tipado, cabecera, pie, 404, CI, Playwright y documentación.

Criterios: `/es` y `/en` responden, la raíz negocia el idioma, los selectores de idioma y tema funcionan, ambos temas son usables, no queda el starter de Next.js, no hay errores de traducción, tipos, lint, formato ni build, y las pruebas de humo pasan.

## Fase 2 — Identidad y navegación

Sistema visual, monograma ES, cabecera, menú móvil, pie y composición editorial del inicio. El hero inmersivo no forma parte de esta fase.

## Fase 3 — Inicio

Entregada. Narrativa editorial, Engineering Core en SVG, métricas verificadas, perfil, vista previa de trabajo, experiencia, ecosistema y llamado a contacto. El movimiento es CSS. El reemplazo WebGL se entregó en la Fase 5A.

## Fase 4 — Experiencia y trabajo

Entregada en la narrativa pública: cinco casos con hechos ya verificados, índice de proyectos, experiencia enlazada y servicios. Las capturas reales, los repositorios y el detalle de ZEPHYRA y ARM siguen pendientes de aprobación del propietario.

## Fase 5 — Movimiento

La Fase 5 no está completa. Se divide en cuatro líneas: 5A, 5B, 5C y 5D.

### 5A — Engineering Core 3D

Entregada localmente, sin publicar. Escultura procedural en React Three Fiber con fallback SVG equivalente, materiales por tema, perfiles de calidad adaptativos, pausa accesible, movimiento reducido, pausa fuera de pantalla y liberación de recursos. El hero conserva su contenido y su contrato de layout.

### 5B — Experiencia de scroll cinematográfica

Entregada localmente, sin publicar. Escena de scroll con GSAP y ScrollTrigger solo en el inicio, transiciones diferenciadas por capítulo, índice de capítulos, respuesta del core al scroll, línea de tiempo de experiencia, mapa del ecosistema, cierre de contacto y contenido ampliado: intranet y Help Desk en Grupo Kong y dos productos independientes. Scroll nativo, sin Lenis.

Addendum de 5B, entregado localmente y sin publicar. Incluye:

- las páginas de producto de KipuKitchen y KhipuTicket, con los slugs anteriores redirigidos;
- los casos de intranet corporativa y Help Desk empresarial en Grupo Kong;
- la ingeniería de software asistida por IA en Sobre mí y en el ecosistema;
- una nueva jerarquía de trabajo seleccionado y cuatro visuales SVG conceptuales.

Siguen pendientes las capturas autorizadas, los detalles de arquitectura, el estado de despliegue y la disponibilidad comercial.

### 5C — Pulido creativo

Las transiciones de ruta del portafolio están entregadas localmente (sin dependencias nuevas): `ViewTransition` de React 19.3 con la API de View Transitions del navegador, con fundido y desplazamiento direccional (hacia dentro y hacia atrás), cabecera fija, fundido simple al cambiar de idioma, movimiento reducido y alternativa sin soporte. Los showcases siguen siendo documentos aislados y no se animan. También están entregadas las microinteracciones y los ajustes de arte: botones magnéticos, luz y elevación en tarjetas, subrayados y navegación animados, sombra de cabecera por scroll, revelados en páginas interiores, cambio de tema con transición y ritmo tipográfico. Todo es progresivo y respeta el movimiento reducido. Con esto queda cerrada la Fase 5C.

### 5D — Experiencias digitales

Línea nueva: una colección de sitios y landing pages originales para distintas industrias, como estudios independientes de diseño y desarrollo web. Muestra UI/UX, frontend, desarrollo creativo, responsive, animación y WebGL. Las marcas, los textos y los proyectos son ficticios; no se atribuyen clientes, testimonios, resultados, certificaciones ni contrataciones.

Las cuatro categorías del portafolio son soluciones empresariales, productos independientes, experiencias digitales e ingeniería y modernización. La meta a largo plazo son 30 experiencias. La colección prevista hasta 5D.5 tiene doce y solo se publica lo terminado.

- **5D.1 — Infraestructura y AUREN.** Entregada localmente, sin publicar. Layouts raíz independientes, registro tipado, galería con filtros por industria y estilo, caso creativo, navegación y AUREN (arquitectura, editorial contemporáneo) como primera experiencia funcional.
- **5D.2 — Primeras marcas.** Entregada localmente, sin publicar. NŌRA (cosmética, minimalista), VOLTAGE (automotriz, futurista cinematográfico) y ORBIT (SaaS, Bento moderno).
- **5D.3 — Segunda tanda.** Entregada localmente, sin publicar. ORIGEN (cafetería retro/vintage, carta interactiva y personalización de bebidas), WANDER (turismo cinematográfico, destinos inmersivos y planificador de viajes) y ELEVATE (educación online, moderno creativo, catálogo de cursos y progreso interactivo).
- **5D.4 — Tercera tanda.** Entregada localmente, sin publicar. ARK (ciberseguridad futurista, mapa de amenazas, terminal y dashboard simulado), MONOGRAPH (fotografía editorial con fotos CC0 acreditadas y galería inmersiva) y AETHER (IA con partículas WebGL, shaders y playground simulado).
- **5D.5 — Cuarta tanda.** Entregada localmente, sin publicar. NEXLOG (logística industrial moderna con fotos CC0 acreditadas, mapa de rutas, seguimiento con línea de tiempo y simulador de cotización) y PULSE (festival neobrutalista con tipografía cinética, cartel de artistas, programación con plan y selección simulada de entradas).
- **5D.6 — Auditoría integral**, dividida en cuatro partes:
  - **5D.6A — Revisión y mejoras visuales.** Entregada localmente, sin publicar. Avisos conceptuales discretos, modelo 3D en VOLTAGE, fotografía en WANDER, AUREN, NŌRA y ORIGEN, y Big Shoulders resuelto.
  - **5D.6B — Funcionalidad, responsive y accesibilidad.** Entregada localmente, sin publicar. Lint de AETHER resuelto, barridos automatizados con axe, teclado, formularios y fallbacks, y correcciones de contraste y nombres accesibles.
  - **5D.6C — Rendimiento y SEO.** Entregada localmente, sin publicar. Una página estática por marca (CSS y fuentes aisladas), AETHER sin error ni chunk de three sin WebGL, Open Graph/Twitter, `robots.txt` y `sitemap.xml`. Requiere `NEXT_PUBLIC_SITE_URL` al desplegar.
  - **5D.6D — Pruebas automatizadas y cierre.** Entregada localmente, sin publicar. Pruebas de las doce experiencias, guardia del registro (ruta, caso y miniatura), 404, `robots.txt`, `sitemap.xml` y alternativas sin WebGL. Con esto queda cerrada la Fase 5D.

**Requisito obligatorio del despliegue:** definir `NEXT_PUBLIC_SITE_URL` (origen https aprobado) antes de `next build`. Sin esa variable el sitemap sale vacío y canonical y `hreflang` quedan relativos.

Durante las fases de implementación (5D.3 a 5D.5) no se toman capturas, no se abren navegadores para revisión visual, no se ejecutan E2E, auditorías ni Lighthouse; solo `typecheck` y `build`. Las revisiones completas quedan reservadas para 5D.6.

Cada experiencia exige identidad propia, paleta y tipografía independientes, hero original, navegación responsive, secciones coherentes, interacciones funcionales, animación acorde, accesibilidad, SEO, ES/EN y gráficos originales o con licencia. No se reutiliza una plantilla cambiando colores y textos. Los formularios de demostración nunca simulan envíos, pagos ni reservas confirmadas.

Una experiencia se publica solo cuando tiene sitio funcional, caso y miniatura. El registro `experienceRoadmap` guarda las previstas sin renderizarlas.

## Fase 6 — Contacto

Formulario con validación en servidor, límite de tasa, protección contra spam y credenciales solo de servidor. El canal público requiere aprobación previa.

**Entregada en local (sin push):** Server Action con validación Zod, campo trampa, tiempo mínimo, límite de enlaces, límite de tasa en memoria y envío por Resend con credenciales solo de servidor (ver docs/PROGRESS.md). Pendiente al desplegar: variables de correo, dominio verificado en Resend, IP real tras Nginx y, si crece el tráfico, un almacén compartido para el límite de tasa.

## Fase 7 — Calidad

SEO, accesibilidad, pruebas, rendimiento y ajuste responsive. Los objetivos de Lighthouse y Core Web Vitals se miden entonces; no se declaran antes.

**Entregada en local (sin push):** validación final con E2E 277/277, pnpm check correcto, correcciones del formulario (IP del visitante tras proxy, tope del limitador, cabeceras de seguridad, Zod fuera del navegador) y comprobación del envío detrás de un proxy tipo Nginx en 127.0.0.1:3020. Abierto: TBT del inicio en CPU limitada, CSP y NEXT_PUBLIC_SITE_URL (SEO 83 sin dominio); Nginx, Docker y correo reales pasan a la Fase 8.

## Fase 8 — Publicación

VPS como destino principal: Docker Compose, Next.js `standalone`, Nginx, Let's Encrypt y un subdominio todavía por confirmar. GitHub Actions para el despliegue. Vercel solo como alternativa opcional. Requiere aprobación explícita y no se configura en fases anteriores.

**Preparación local entregada (sin VPS, push ni despliegue):** Dockerfile multietapa con standalone, compose.yaml (solo 127.0.0.1:3020, límites y rotación de logs), plantilla Nginx independiente, CSP en Report-Only validada en local y docs/DEPLOY.md. Pendiente con aprobación: crear el DNS, clonar y desplegar en /opt/portafolio-es, instalar la plantilla y el certificado, probar docker build y
ginx -t reales, confirmar la CSP en producción y pasarla a nforce, correo con Resend, y GitHub Actions de despliegue (aún no configurado).
