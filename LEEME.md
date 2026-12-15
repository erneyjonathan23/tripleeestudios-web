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
| `bocado/index.html` | Página de la app Bocado (escáner y planes con IA) |
| `bocado/privacidad.html` | Política de privacidad de Bocado (datos de salud, IA, suscripciones) |
| `bocado/soporte.html` | Soporte y preguntas frecuentes de Bocado. Se generó con un script: las preguntas están también en el JSON-LD `FAQPage`, hay que cambiar las dos |
| `bocado/terminos.html` | Términos de uso de Bocado (no es consejo médico, suscripciones que se renuevan solas) |
| `bocado/borrar-cuenta.html` | Cómo borrar la cuenta y los datos de Bocado (Google Play pide este enlace) |
| `404.html` | Página de "no encontrado" |
| `app-ads.txt` | Para LevelPlay: aquí van las líneas que entrega al crear la cuenta de anuncios |
| `CNAME` | El dominio (`tripleeestudios.com`) para GitHub Pages |
| `assets/js/components.js` | Componentes compartidos: `<tp-header>`, `<tp-footer>`, `<tp-lang-toggle>`, `<tp-store-badges>`, `<tp-gallery>`, `<tp-copy-email>`, idioma y animaciones al bajar. El encabezado y el pie llevan `product="bocado"` en las páginas de Bocado |
| `assets/img/bocado/` | Capturas e ícono de Bocado (vienen de `docs/imagenes/` y `design/iconos/` del proyecto de la app), en WebP de 780 y 400 px |
| `assets/css/site.css` | CSS final (generado, no editar a mano) |
| `src/site.tw.css`, `src/tailwind.config.js` | Fuente de los estilos: colores, botones, tarjetas |
| `dev/` | Herramientas para trabajar en el computador (no hacen falta para que la web funcione) |

## Cambiar estilos o clases y volver a generar el CSS

No hace falta instalar nada (ni Node ni Tailwind):

1. `python3 Web/dev/servidor.py`
2. Abrir `http://localhost:8099/dev/compilar.html` y esperar el mensaje "Listo".
3. Revisar las páginas en `http://localhost:8099/`.

`compilar.html` carga Tailwind en el navegador, recorre todas las páginas y guarda el resultado en `assets/css/site.css`.
Si se agrega una página nueva, hay que sumarla a la lista `PAGES` de `dev/compilar.html`.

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
Las páginas cargan `site.css?v=...` y `components.js?v=...`. Cada vez que cambie uno de esos archivos, actualizar el `?v=` en todas las páginas (los primeros 8 caracteres de `shasum` del archivo) para que los navegadores no muestren la versión vieja guardada.
