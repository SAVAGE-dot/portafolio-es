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

## Formulario de contacto

`/es/contact` y `/en/contact` envían el mensaje desde el servidor con una Server Action (`src/features/contact/actions.ts`): validación con Zod, campo trampa, tiempo mínimo de relleno, límite de enlaces, límite de tasa en memoria por visitante y diario, y envío por Resend. Funciona también sin JavaScript.

Variables de entorno, solo de servidor y leídas en cada petición (nunca con prefijo `NEXT_PUBLIC_`; `.env.example` las documenta):

- `RESEND_API_KEY`: clave de Resend.
- `CONTACT_TO_EMAIL`: destino del mensaje (uno o hasta cinco, separados por comas).
- `CONTACT_FROM_EMAIL`: remitente verificado en Resend.

Sin las tres, el formulario responde «no disponible» y no envía nada. El límite de tasa vive en la memoria del proceso: sirve para un solo contenedor (el destino previsto); varias instancias necesitarían un almacén compartido. Tras Nginx, `x-forwarded-for` debe llevar la IP real del visitante. El canal público (correo visible) sigue sin aprobarse y no se muestra.

Detrás de Nginx (la app escucha solo en `127.0.0.1:3020`, nunca expuesta a la red), el `location` debe llevar estas cabeceras. `X-Real-IP` es la IP que usa el límite de tasa y no puede falsificarla el cliente; `Host` y `X-Forwarded-Host` deben coincidir con el `Origin` del navegador, o Next rechaza el envío.

```nginx
location / {
    proxy_pass http://127.0.0.1:3020;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

La app añade `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` y `Permissions-Policy`, y oculta `X-Powered-By`. La CSP se describe en docs/DEPLOY.md y en
ext.config.ts (sale en Report-Only; se impone con CSP_MODE=enforce).

## Publicación

Producción prevista: un VPS con Docker Compose, el output `standalone` de Next.js, Nginx y Let's Encrypt, en `https://ernestosilva.premiseperu.com` (propuesto, a falta de aprobar). Archivos: `Dockerfile`, `compose.yaml`, `.dockerignore` y `deploy/nginx/`. Instrucciones de despliegue, actualización y rollback en [`docs/DEPLOY.md`](docs/DEPLOY.md). Vercel es una alternativa opcional.

**Requisito obligatorio:** `NEXT_PUBLIC_SITE_URL` (origen https sin barra final) debe estar definido al compilar, porque Next.js lo incorpora al `build`. El `Dockerfile` y `compose.yaml` se detienen si falta. Sin él, `sitemap.xml` sale vacío, `robots.txt` no declara el sitemap y canonical y `hreflang` quedan relativos. Los secretos de Resend solo existen en ejecución, en el `.env` del servidor, y nunca entran en la imagen.
