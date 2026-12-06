# 001 — Arquitectura inicial

## Estado

Aceptada para la Fase 1.

## Contexto

El portafolio necesita rutas bilingües, tema claro y oscuro, contenido profesional estricto y una base que después soporte movimiento y WebGL sin rehacer el enrutado.

## Decisión

Usar Next.js 16.4, React 19 y TypeScript 5.9, que es el conjunto estable que instala `create-next-app` junto con Tailwind 4.3 y ESLint 9. `next-intl` 4.16 gestiona los prefijos `/es` y `/en` mediante `src/proxy.ts`. El layout raíz vive dentro de `[locale]` para que el idioma sea un root param.

El contenido factual queda en TypeScript y la prosa en catálogos JSON. El tema usa `next-themes` con clase y oscuro por defecto.

## Alternativas

- Un layout raíz fijo y el locale como segmento hijo obliga a sincronizar `lang` fuera del HTML o a perder renderizado estático. Se descartó.
- `localePrefix: "as-needed"` oculta `/es`. El encargo pide las rutas con prefijo visible.
- ESLint 10 y TypeScript 7 existen como últimas versiones del registro, pero el scaffold de Next fija ESLint 9 y TypeScript 5.9. No se forzaron versiones incompatibles.
- Cache Components queda desactivado. No hace falta para esta fase y complica la internacionalización.

## Consecuencias

Las páginas pueden generarse estáticamente. El canon absoluto espera un dominio aprobado. Motion, Three.js y el formulario no entran hasta sus fases, así que el bundle de cliente se limita a los selectores.
