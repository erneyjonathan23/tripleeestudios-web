# Web de TRIPLEEÉ Studios

Sitio estático (HTML + Tailwind CSS + Web Components). Se publica tal cual en GitHub Pages con el dominio propio.

## Qué hay

| Archivo | Qué es |
|---|---|
| `index.html` | Portada del estudio |
| `nueva-palermo/index.html` | Página del juego |
| `nueva-palermo/privacidad.html` | Política de privacidad (la piden las tiendas) |
| `nueva-palermo/soporte.html` | Soporte y preguntas frecuentes (la pide Apple) |
| `nueva-palermo/terminos.html` | Términos de uso |
| `nueva-palermo/borrar-cuenta.html` | Cómo borrar la cuenta y la partida de la nube (Google Play pide este enlace) |
| `bocado/index.html` | Página de la app Bocado (escáner y planes con IA) |
| `bocado/privacidad.html` | Política de privacidad de Bocado (datos de salud, IA, suscripciones) |
| `bocado/soporte.html` | Soporte y preguntas frecuentes de Bocado. Se generó con un script: las preguntas están también en el JSON-LD `FAQPage`, hay que cambiar las dos |
| `bocado/terminos.html` | Términos de uso de Bocado (no es consejo médico, suscripciones que se renuevan solas) |
| `bocado/borrar-cuenta.html` | Cómo borrar la cuenta y los datos de Bocado (Google Play pide este enlace) |
| `404.html` | Página de "no encontrado" |
| `app-ads.txt` | Para LevelPlay: aquí van las líneas que entrega al crear la cuenta de anuncios |
| `CNAME` | El dominio (`tripleeestudios.com`) para GitHub Pages |
| `assets/js/components.js` | Componentes compartidos: `<tp-header>`, `<tp-footer>`, `<tp-lang-toggle>`, `<tp-store-badges>`, `<tp-gallery>`, `<tp-copy-email>`, `<tp-indice>` (el índice de las páginas legales) y el idioma. El encabezado y el pie llevan `product="bocado"` en las páginas de Bocado |
| `assets/js/escenas.js` | Lo que se mueve: la ciudad de noche (`<tp-ciudad>`), el letrero que se prende y se apaga, el carro que avanza al bajar y se maneja con el dedo, el mouse o las flechas (al tocarlo pita: `assets/audio/pito.m4a`, el pito del juego, CC0), el plato que sale como el sol, las fotos que cambian con la lista, el escáner de Bocado y las luces del letrero de Nueva Palermo (sus posiciones son las de `cartel-noche.webp`; si cambia la foto, hay que volver a sacarlas), y el video del juego, que anda solo y callado cuando se ve en pantalla, con un botón para ponerle sonido. Con "reducir movimiento" activado en el teléfono, se queda quieto |
| `assets/img/bocado/` | Capturas e ícono de Bocado (vienen de `docs/imagenes/` y `design/iconos/` del proyecto de la app), en WebP de 780 y 400 px |
| `assets/video/nueva-palermo.mp4` | Video del juego (38 s, 1280×720, con sonido, vuelve a empezar solo). Salió del proyecto de Unity cuadro por cuadro, sin darle Play. Suena "Sports FM", de Shane Ivers (CC BY 4.0: **el crédito debajo del video no se puede quitar**), mezclada con los sonidos del juego. Al final, dentro del letrero se prenden los botones "Muy pronto en App Store / Google Play": **cuando el juego salga hay que cambiar ese cierre**. Si se cambia, hay que cambiar también el `?v=` en `nueva-palermo/index.html` para que nadie vea el anterior. Su foto de entrada es `assets/img/video-nueva-palermo.jpg` |
| `assets/css/site.css` | CSS final (generado, no editar a mano) |
| `src/site.tw.css`, `src/tailwind.config.js` | Fuente de los estilos: colores, letras, botones y escenas |
| `favicon.svg`, `favicon.ico`, `assets/img/favicon-48.png`, `icon-192.png`, `icon-512.png` | El logo en redondo. Google lo recorta en un círculo, por eso el gris llena todo el círculo y el punto queda adentro. `apple-touch-icon.png` es el mismo en cuadrado lleno, porque el iPhone redondea las esquinas |
| `dev/letrero.py` | Dibuja el letrero de bombillos: `python3 dev/letrero.py TRIPLEEÉ` escribe el SVG que va dentro de `index.html` |
| `dev/` | Herramientas para trabajar en el computador (no hacen falta para que la web funcione) |

## Cambiar estilos o clases y volver a generar el CSS

No hace falta instalar nada (ni Node ni Tailwind):

1. `python3 Web/dev/servidor.py`
2. Abrir `http://localhost:8099/dev/compilar.html` y esperar el mensaje "Listo".
3. Revisar las páginas en `http://localhost:8099/`.

`compilar.html` carga Tailwind en el navegador, recorre todas las páginas y guarda el resultado en `assets/css/site.css`.
Si se agrega una página nueva, hay que sumarla a la lista `PAGES` de `dev/compilar.html`.

## Diseño

La web es un día completo: la portada empieza de noche en la ciudad, amanece con el plato de Bocado, pasa por el día y vuelve a la noche.

- **Colores**: están al comienzo de `src/site.tw.css`. Hay cuatro ambientes, que se ponen como clase en la sección o en el `<body>`: el normal (claro), `noche`, `bocado-claro` y `bocado-azul`.
- **Letras**: Shrikhand en los títulos, Figtree en los textos y Gabarito en los títulos de Bocado (Google Fonts).
- **Escenas**: las clases del final de `src/site.tw.css` (`.portada`, `.calle`, `.escenario`, `.amanecer`, `.cabecera`...) van con `assets/js/escenas.js`.

## Publicar con el dominio propio

1. Comprar el dominio (por ejemplo `tripleeestudios.com`) con privacidad de WHOIS activada.
2. Crear un repositorio **público** en GitHub solo con el contenido de esta carpeta y activar
   *Settings → Pages → Deploy from branch → main / (root)*. El archivo `CNAME` ya trae el dominio.
3. En el DNS del dominio:
   - Registros **A** de `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Registro **CNAME** de `www` → `<usuario>.github.io`
4. En GitHub Pages, activar **Enforce HTTPS** cuando aparezca disponible.
5. En App Store Connect y Google Play Console:
   - Sitio web del desarrollador / marketing: `https://tripleeestudios.com`
   - Política de privacidad: `https://tripleeestudios.com/nueva-palermo/privacidad.html`
   - Soporte: `https://tripleeestudios.com/nueva-palermo/soporte.html`
   - Borrar la cuenta (Google Play → Seguridad de los datos): `https://tripleeestudios.com/nueva-palermo/borrar-cuenta.html`
6. Para **Bocado**, lo mismo con sus páginas:
   - Política de privacidad: `https://tripleeestudios.com/bocado/privacidad.html`
   - Soporte: `https://tripleeestudios.com/bocado/soporte.html`
   - Términos de uso (Apple los pide para suscripciones): `https://tripleeestudios.com/bocado/terminos.html`
   - Borrar la cuenta (Google Play → Seguridad de los datos): `https://tripleeestudios.com/bocado/borrar-cuenta.html`
   - Cuando la app esté en las tiendas, poner los enlaces en `<tp-store-badges apple="..." google="...">` de `bocado/index.html`.

## Google (SEO)

Ya incluido: títulos y descripciones por página, URL canónica, Open Graph y Twitter (imagen para compartir
`og-nueva-palermo.jpg`), datos estructurados (Organización, Sitio web, VideoGame, migas de pan y preguntas
frecuentes en soporte), `sitemap.xml`, `robots.txt`, íconos y `site.webmanifest`, imágenes WebP con tamaños fijos.

Después de publicar con el dominio:
1. Entrar a [Google Search Console](https://search.google.com/search-console), agregar la propiedad de dominio
   `tripleeestudios.com` y verificarla con el registro TXT que da Google en el DNS.
2. En *Sitemaps*, enviar `https://tripleeestudios.com/sitemap.xml`.
3. Revisar en *Inspección de URLs* la portada y la página del juego, y pedir que las indexe.
4. Si el dominio final es otro, cambiar `tripleeestudios.com` en: `CNAME`, `robots.txt`, `sitemap.xml` y en las
   etiquetas `canonical`, `og:` y los datos estructurados de cada página.

## Versión de CSS y JS (caché)
Las páginas cargan `site.css?v=...`, `components.js?v=...` y, las que tienen escenas, `escenas.js?v=...`. Cada vez que cambie uno de esos archivos, actualizar el `?v=` en todas las páginas (los primeros 8 caracteres de `shasum` del archivo) para que los navegadores no muestren la versión vieja guardada.
