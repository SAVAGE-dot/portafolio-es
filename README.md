# Ernesto Silva Portfolio

Portafolio profesional de Ernesto Silva, ingeniero de software full stack en Lima, Perú. La Fase 4 publica casos de estudio con hechos verificados, el índice de proyectos y una sección de servicios. La Fase 5A añade el Engineering Core en WebGL con fallback SVG. La Fase 5B añade la escena de scroll del inicio con GSAP y ScrollTrigger, el índice de capítulos y dos productos independientes. La Fase 5D.1 abre Experiencias digitales, una colección de sitios originales con identidad propia, y entrega AUREN como primera experiencia. La Fase 5D.2 añade NŌRA, VOLTAGE y ORBIT, tres sitios funcionales con identidad propia. Las transiciones de ruta y el formulario llegan después.

## Requisitos

- Node.js 22 o superior
- pnpm 11.16.0

## Puesta en marcha

```bash
pnpm install
pnpm dev
```

La raíz negocia el idioma y redirige a `/es` o `/en`. Rutas actuales:

- `/es` y `/en`
- `/es/projects` y `/en/projects`
- `/es/projects/[slug]` para los cinco casos profesionales
- `/es/projects/kipukitchen` y `/es/projects/khiputicket` (los slugs `independent-pos` e `itsm` redirigen aquí)
- `/es/projects/corporate-intranet` y `/es/projects/enterprise-help-desk`
- `/es/projects/zephyra`, `/es/projects/arm` y sus equivalentes en inglés
- `/es/experiences` y `/es/experiences/auren` (galería y caso creativo de AUREN)
- `/es/showcase/auren` y `/en/showcase/auren` (sitio funcional, con su propio layout)
- `/es/contact` y `/en/contact`

## Scripts

| Script              | Qué hace                                         |
| ------------------- | ------------------------------------------------ |
| `pnpm dev`          | Servidor local de desarrollo                     |
| `pnpm build`        | Compilación de producción                        |
| `pnpm start`        | Sirve la compilación de producción               |
| `pnpm lint`         | ESLint                                           |
| `pnpm typecheck`    | Genera tipos de Next.js y ejecuta `tsc --noEmit` |
| `pnpm format`       | Escribe el formato con Prettier                  |
| `pnpm format:check` | Comprueba el formato                             |
| `pnpm test:e2e`     | Pruebas de humo con Playwright                   |
| `pnpm check`        | Lint, tipos, formato y build de producción       |

`pnpm test:e2e` arranca `pnpm start`. Ejecuta `pnpm build` o `pnpm check` antes si todavía no existe la carpeta `.next`.

## Arquitectura

App Router con dos layouts raíz, `src/app/(portfolio)/[locale]` y `src/app/(showcase)/[locale]`, para que los sitios de Experiencias digitales no hereden nada del portafolio. Los textos viven en `messages` y los hechos profesionales en `src/content`. El detalle está en `docs/ARCHITECTURE.md`.

## Pruebas

Playwright cubre idioma, tema antes de la hidratación y su persistencia, menú móvil, anclajes, hero, Engineering Core, escena de scroll, movimiento reducido, índice de capítulos, métricas, índice de proyectos y filtros, casos profesionales, productos independientes, fichas personales, la galería y los doce sitios de Experiencias digitales (metadatos, aislamiento de estilos, interacciones, formularios sin envío, alternativas sin WebGL ni JavaScript, registro con ruta, caso y miniatura, `robots.txt`, `sitemap.xml` y 404), contacto sin datos privados y el 404 localizado. La integración continua está en `.github/workflows/ci.yml`.

## Publicación prevista

La producción prevista es una VPS propia, con Docker Compose, el output `standalone` de Next.js, Nginx y Let's Encrypt. El subdominio aún no está confirmado. Vercel es una alternativa opcional. Esta fase no añade archivos de infraestructura ni un dominio.

**Requisito obligatorio del despliegue:** `NEXT_PUBLIC_SITE_URL` debe definirse con el origen https aprobado y estar presente en el momento del `build` (Next.js lo incorpora al compilar). Sin él, `sitemap.xml` sale vacío, `robots.txt` no declara el sitemap y canonical y `hreflang` quedan relativos, así que no se debe publicar sin él. Permanece vacío en local y hasta una aprobación explícita del dominio. No se despliegan secretos ni datos de contacto privados.
