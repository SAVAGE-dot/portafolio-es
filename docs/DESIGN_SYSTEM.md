# Sistema de diseño

Identidad de la Fase 2: editorial, precisa y con acentos de ingeniería. El concepto es «Engineering beyond code». El nombre público sigue siendo Ernesto Silva y el título, Full Stack Software Engineer. El violeta y el cian son acentos, no fondos.

## Marca

El monograma ES es una construcción geométrica original: la E en el color de texto y la S en el acento. No usa corchetes de código ni copia una marca existente.

- `BrandMark` renderiza el SVG en la interfaz. Acepta `currentColor` y `fill-accent`, así funciona en claro y oscuro.
- `BrandWordmark` muestra «Ernesto Silva».
- En la cabecera estrecha solo queda el monograma. El nombre aparece desde 48rem.
- `public/brand/mark-dark.svg` y `public/brand/mark-light.svg` fijan colores para usos fuera de la aplicación, donde `currentColor` no existe.
- `src/app/icon.svg` es el favicon monocromo en `#7C3AED`, legible sobre cromado claro y oscuro del navegador.

## Color

| Token                  | Oscuro    | Claro     | Uso                         |
| ---------------------- | --------- | --------- | --------------------------- |
| Fondo                  | `#08090D` | `#F6F7FB` | Página                      |
| Superficie             | `#11131B` | `#FFFFFF` | Paneles                     |
| Superficie elevada     | `#171A24` | `#FFFFFF` | Estado activo               |
| Superficie interactiva | `#1C2030` | `#ECEEF5` | Hover de controles          |
| Borde                  | `#242735` | `#D4D4D8` | Líneas finas                |
| Primario               | `#8B5CF6` | `#6D28D9` | Acento de marca             |
| Relleno accesible      | `#6D28D9` | `#5B21B6` | Botón primario              |
| Texto sobre relleno    | `#F8F7FF` | `#F8F7FF` | Botón primario              |
| Acento                 | `#22D3EE` | `#0E7490` | Etiquetas y S del monograma |
| Texto de acento        | `#042F36` | `#F8FAFC` | Texto sobre acento          |
| Texto                  | `#F4F4F5` | `#18181B` | Cuerpo                      |
| Texto secundario       | `#D4D4D8` | `#27272A` | Apoyo                       |
| Texto atenuado         | `#A1A1AA` | `#3F3F46` | Metadatos                   |
| Foco                   | `#22D3EE` | `#6D28D9` | Anillo                      |
| Éxito                  | `#6EE7B7` | `#047857` | Estado                      |
| Aviso                  | `#FCD34D` | `#A16207` | Estado                      |
| Error                  | `#FDA4AF` | `#BE123C` | Estado                      |

`#8B5CF6` sobre `#08090D` no alcanza 4.5:1 en texto pequeño. Los botones usan `primary-strong`. En claro, el acento es `#0E7490` porque `#22D3EE` no contrasta sobre blanco. Ninguna superficie oscura es negro puro.

## Tipografía

- Space Grotesk para display y títulos.
- Geist para lectura.
- JetBrains Mono para etiquetas técnicas, índices y fechas.

| Variante        | Utilidad          | Papel                                   |
| --------------- | ----------------- | --------------------------------------- |
| Display XL      | `text-display-xl` | Nombre en el inicio                     |
| Hero            | `text-hero`       | Titular creativo del inicio (< 64rem)   |
| Hero wide       | `text-hero-wide`  | Titular creativo del inicio (≥ 64rem)   |
| Display L       | `text-display-l`  | Títulos de página y nombres de proyecto |
| Heading 1       | `text-heading-1`  | Títulos de sección                      |
| Heading 2       | `text-heading-2`  | Concepto y subtítulos                   |
| Heading 3       | `text-heading-3`  | Cargos y grupos                         |
| Body L          | `text-body-l`     | Párrafos principales                    |
| Body            | `text-body`       | Texto base                              |
| Body small      | `text-body-sm`    | Navegación y listas                     |
| Technical label | `text-label`      | Índices y metadatos                     |
| Caption         | `text-caption`    | Pie y chips                             |

Display, heading 1 y heading 2 usan `clamp`. Los párrafos no llevan tracking amplio y se limitan cerca de 65 caracteres. La navegación y el cuerpo no bajan de 0.9375rem.

## Composición

- Contenedor `page-container`: ancho máximo `85rem`, padding 1.25rem, 2rem y 2.5rem.
- Separación de sección: `clamp(4.5rem, 3.5rem + 2vw, 7.5rem)`.
- Radios: 0.375rem, 0.75rem y 1.25rem.
- Sombra `shadow-elevation`, más suave en claro.
- Duraciones 150ms, 240ms y 420ms. Curvas `cubic-bezier(0.2, 0, 0, 1)` y `cubic-bezier(0.4, 0, 1, 1)`.
- Capas: cabecera `z-40` y overlay del menú `z-50`. El overlay es `fixed` y opaco. No se usan índices extremos.
- Altura de cabecera: `--header-height` (`4.25rem`). El hero de escritorio usa `min-height` con esa variable, sin forzar `100vh`.
- Breakpoints: 40, 48, 64, 80 y 96rem.

## Primitivas

`Container`, `Section`, `SectionHeading`, `SectionIndex`, `Eyebrow`, `Divider`, `TechnicalLabel`, `Surface`, `Button`, `ButtonLink`, `TextLink`, `BrandMark`, `BrandWordmark`, `SkipLink` y `VisuallyHidden`.

Los botones tienen variantes primary, secondary y text, con hover, active, focus visible y disabled.

## Fondo

El fondo es CSS: color de página, dos radiales muy tenues y una cuadrícula de 4.75rem enmascarada. No hay imágenes ni filtros pesados; el único canvas es el del Engineering Core. `pointer-events: none` evita que interfiera con el contenido.

## Tema

`next-themes` aplica `dark` o `light` en `html`. El defecto es oscuro y no sigue el sistema. `:root` ya trae los colores oscuros. El selector es un botón de 44px. El icono y el nombre accesible cambian con clases CSS (`theme-when-dark` y `theme-when-light`) según la clase de `html`, así el control coincide con el tema que el script de `next-themes` aplica antes del primer pintado y no depende de un estado que pueda quedar desfasado.

`html` declara `data-scroll-behavior="smooth"`. Sin ese atributo, Next.js 16 marca como incidencia el `scroll-behavior: smooth` global. `prefers-reduced-motion` devuelve el scroll a `auto` y acorta transiciones.

## Inicio

El inicio se lee en ocho capítulos: introducción, impacto, perfil, trabajo, experiencia, ecosistema, servicios y contacto. El H1 del inicio es el nombre. En un caso, el H1 es el título del proyecto.

En escritorio el texto y el Engineering Core comparten una composición asimétrica: el visual ocupa las dos filas de la segunda columna (hasta 38rem) y los metadatos quedan bajo los llamados. En móvil el nombre, el rol, el titular y los llamados quedan primero; el núcleo sigue justo después de los llamados, centrado y con hasta 21rem de ancho, y los metadatos van debajo.

Desde `64rem` el nombre manda: `text-display-xl` (87.5px a 1440px) sobre un titular `text-hero-wide` (61.8px) en `text-secondary`, cada frase en una línea. Por debajo de `64rem` se mantiene `text-hero` para caber en 360px.

### Engineering Core

«The Architecture of Complexity»: una torre paramétrica de 26 marcos superelípticos que giran y se estrechan hacia una cintura, forjados de acento cada cinco niveles, cuatro cintas helicoidales que atan el conjunto, un eje vertical, un núcleo facetado dentro de una jaula y un dial técnico bajo la base. Lee como sistema: capas, estructura que las une y un centro que concentra la lógica. No es un átomo ni un nudo genérico.

- Desde la Fase 5B los marcos y las cintas son más gruesos (semiancho de marco 0.066, de forjado 0.11 y de cinta 0.04) y el SVG estático usa trazos equivalentes.
- Oscuro: titanio y grafito metálico (`#9CA1AE`, metalness 1, roughness 0.29), forjados plateados, eje cian, núcleo violeta con emisión baja. El estudio tiene softbox superior, relleno frontal, contraluz superior trasero y franjas cian y violeta tenues. Los colores de acento quedan en reflejos y bordes, no en la masa.
- Claro: titanio y cerámica (`#B8BCC8`, metalness 0.62, roughness 0.3), forjados y cintas en grafito, eje violeta. La silueta se apoya en el contraste grafito sobre fondo claro.
- Un solo tema se renderiza a la vez. El cambio de tema retiñe materiales y luces sin recompilar.
- Sin sombras proyectadas: la base es un dial de líneas y un halo radial; una sombra no aportaba lectura a este tamaño y duplicaba el coste.
- Cámara de 30° de FOV, elevada y mirando un poco hacia abajo. La forma tiene simetría de 90°, así que un cuarto de vuelta recorre todas sus siluetas; en las poses revisadas (reposo, puntero en los extremos y giro grabado) no se recorta.
- El SVG estático proyecta la misma forma en la pose de reposo: capas, cintas, eje, rombo del núcleo y dial.

Etiquetas `CORE` y `01` en JetBrains Mono y marcas de esquina finas en `--muted`. El control de pausa está bajo el visual, a la derecha: icono con nombre accesible y texto visible desde `64rem`.

Los casos usan un visual propio: módulos para el ERP, capas documentales, tres estaciones operativas, la comparación Node.js v6/v22 junto a Java, y una red de comercio. Los visuales del addendum son los siguientes, todos con el pie de representación conceptual:

- KipuKitchen: escritorio con plano de mesas, móvil con pedido y QR, y web con barras de reportes alrededor de un núcleo con comprobante e inventario. No hay conexiones entre las plataformas, para no sugerir una topología.
- KhipuTicket: un ticket central con seis áreas en anillo; cada área muestra un punto por dominio.
- Intranet: un portal con comunicación, espacios de trabajo y ficha de empleado.
- Help Desk: seis canales que convergen en una bandeja, la asignación a tres agentes y un reloj de nivel de servicio.

El filtro del índice es un grupo de botones; el contenido sigue en el HTML.

La sección de trabajo del inicio tiene tres niveles:

- dos composiciones insignia de producto, a dos columnas desde `lg`, con visual alto, nombre en `heading-1`, tipo, stack y número de dominios;
- tres tarjetas profesionales con la composición 7/5/12;
- filas secundarias.

Los encabezados de grupo son etiquetas mono y los títulos de tarjeta son `h4`.

Las páginas de producto siguen la plantilla de caso: cabecera con visual, ficha lateral y columna de secciones. Además tienen:

- el stack como rejilla de capas;
- los dominios en `CapabilityGroups`, en tarjetas con contador;
- seguridad y móvil como listas con borde `--primary`;
- SUNAT y Niubiz en dos paneles, con Niubiz marcado «Sandbox»;
- un cierre de contacto en `bg-surface`.

KhipuTicket añade una franja de seis áreas con contador y ancla a cada grupo. Los dominios numerados usan el número en mono `--accent`.

En Sobre mí, la tarjeta de IA ocupa las 12 columnas: texto a la izquierda y flujo de cinco pasos a la derecha. Los pasos son círculos numerados con conector de 1px en `--border`, horizontal desde `md` y vertical en móvil. Una nota con borde `--primary` recuerda que la validación es humana. El ecosistema añade el grupo de IA (5/7 junto a arquitectura), y el diagrama reparte siete nodos en el mismo ancho.

## Movimiento

Concepto de la Fase 5B: «The Architecture of Motion». El scroll es nativo: no hay Lenis, secuestro de scroll, pines, parallax extremo, cursor propio ni preloader. GSAP con ScrollTrigger corre solo en el inicio. El asentamiento del titular, el fundido entre SVG y canvas (700ms), los hover de tarjeta y de botón son CSS y usan `transform` u opacidad. El texto permanece visible si JavaScript no corre. El contenido no espera a una animación.

Cada capítulo entra con dirección, distancia y ritmo propios:

| Capítulo    | Entrada del encabezado | Detalle                                                                            |
| ----------- | ---------------------- | ---------------------------------------------------------------------------------- |
| Impacto     | sube 36px              | tarjetas escalonadas, cifra revelada con `clip-path`, campo que gira con el scroll |
| Perfil      | desde la izquierda     | tarjetas con desplazamientos distintos                                             |
| Trabajo     | sube 48px, `expo`      | tarjetas con escala 0.985, filas laterales, parallax ±4 % en el visual             |
| Experiencia | desde la izquierda     | línea de tiempo que se llena con el scroll y entradas laterales                    |
| Ecosistema  | sube 24px              | nodos con `back.out`, carril que se dibuja y grupos                                |
| Servicios   | sube 20px              | regla que se extiende y elementos escalonados                                      |
| Contacto    | sube 40px, `expo`      | cinco líneas que convergen y se dibujan                                            |

En móvil las distancias se reducen al 60 %. Cada encabezado encadena índice, regla, título e introducción. El hero inclina, hunde, reduce y aleja el core entre el inicio de la página y el final del hero. El índice de capítulos es un riel fijo a la derecha desde 80rem, con números, nombre visible al pasar o enfocar y relleno de progreso.

En el tema claro las tarjetas tienen una sombra muy suave y la cuadrícula del fondo baja al 60 % de opacidad. Los degradados de reglas y líneas usan los tokens de primario y acento.

La escena gira 0.07 rad/s, el núcleo contrarrota y una luz recorre la torre. El puntero fino inclina la escena hasta 0.34 rad de guiñada y 0.12 de cabeceo, con suavizado exponencial. Con `prefers-reduced-motion` la escena se renderiza quieta en la pose de reposo, sin seguir el puntero, sin control de pausa y sin escena de scroll: GSAP no se descarga. Con movimiento completo, el botón de pausa detiene rotación, luz, seguimiento y la respuesta al scroll, que conserva su pose.

## Experiencias digitales

La galería y el caso creativo usan el sistema del portafolio. Los sitios funcionales no: cada marca define su propio sistema bajo su clase raíz y no consume tokens, tema, fuentes ni animación del portafolio.

AUREN usa papel `#EFEBE3`, tinta `#16140F`, travertino `#CBBFA9`, terracota `#9A4524` como único acento y pino `#2F3A33`. Titulares en Instrument Serif y texto en Hanken Grotesk, cargados con `next/font` solo en su ruta. Los pares de texto principales superan 4.5:1. El foco es visible, los objetivos táctiles miden 44 px y el movimiento se desactiva con `prefers-reduced-motion`.

NŌRA (cosmética, minimalista): porcelana `#F7F3EE`, rubor `#E8CFC6`, salvia `#B9C7B0`, arena `#D9CBB8`, corteza `#4A3F38` y acento `#8A5A4D`. Jost y Cormorant Garamond cursiva. Cabecera centrada, hero en arco, mucho aire, estante, cuestionario y bandeja, e ingredientes en pestañas verticales.

VOLTAGE (automotriz, futurista cinematográfico): obsidiana `#08090C`, grafito `#12151B`, escarcha `#E8ECF2`, voltio `#C8FF2E` y brasa `#FF5A1F`. Oxanium y Barlow. Interfaz tipo HUD con esquinas cortadas, palabra gigante en contorno, líneas de flujo de aire en Canvas 2D, capítulos horizontales, configurador y simulador de carga.

ORBIT (SaaS, bento moderno): nube `#F4F5FA`, medianoche `#14163A`, iris `#5B5BF0`, menta `#7AE2C4` y albaricoque `#FFB38A`. Bricolage Grotesque y DM Sans. Cabecera flotante en píldora, espacio de trabajo interactivo, bento de funciones, paleta de comandos (Ctrl/Cmd+K), interruptor de facturación y preguntas frecuentes.

Los tres comparten solo mecanismos (CSS Modules, resets con `:where`, `src/showcases/shared/`), no apariencia. El foco es visible y el movimiento se desactiva con `prefers-reduced-motion`. Las animaciones por scroll usan `animation-timeline` bajo `@supports`.

Una marca nueva parte de su identidad, no de una plantilla con otros colores.

## Responsive

La composición de escritorio usa el contenedor ancho. Desde `64rem` el hero pasa a dos zonas. En `48rem` el núcleo sigue compacto y el texto conserva el ancho. En móvil el menú cubre el viewport bajo la cabecera, los objetivos táctiles miden al menos 44px y el monograma sustituye al nombre hasta `48rem`. Los anclajes de sección reservan `scroll-margin-top` para la cabecera fija. El titular usa `clamp` para caber en 360px en español e inglés. En la Fase 5B se verificó el inicio y el índice de proyectos sin desbordamiento horizontal en 360, 390, 768, 1024, 1440 y 1920px.
