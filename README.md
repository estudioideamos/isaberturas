# ISAberturas

Sitio web de ISAberturas, fabricante e instalador de aberturas de aluminio y PVC a medida en El Talar, Tigre, Buenos Aires. [Ver el sitio publicado](https://isaberturas.com.ar/)

## Abrir el sitio en local

El sitio se sirve directamente desde los archivos HTML, CSS y JavaScript. Con Python 3, iniciá el servidor local desde la raíz del repositorio.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abrí [la portada local](http://127.0.0.1:8000/). Podés revisar el diseño y la navegación en local. El envío de consultas se prueba desde el dominio publicado, que está autorizado por el receptor y reCAPTCHA.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Portada |
| `<sección>/index.html` | Páginas de productos, contacto y quiénes somos |
| `site-performance.css` | Estilos propios del formulario y de la grilla de marcas |
| `site-performance.js` | Carga y reproducción de los videos según su visibilidad |
| `static-contact.js` | Envío de consultas con reCAPTCHA |
| `assets/` | Imagen para compartir enlaces |
| `wp-content/`, `wp-includes/` | Recursos estáticos que usa el diseño del sitio |
| `sitemap.xml`, `robots.txt` | URLs para indexación y acceso de rastreadores |
| `tools/check-site.mjs` | Validación local del sitio |

## Validar cambios

La validación requiere Node.js 24.

```sh
node tools/check-site.mjs
```

La comprobación revisa que cada página tenga una URL canónica, título, descripción, encabezado principal y metadatos para compartir. También valida las referencias a archivos, las URLs del sitemap, los datos estructurados y la integridad de los scripts declarados en la política de seguridad. GitHub Actions ejecuta el mismo control en los cambios de `main` y en los pull requests.

Al editar una página, comprobá sus enlaces y su versión móvil. Si agregás una ruta pública, incluí su URL canónica en `sitemap.xml`. Si cambiás la imagen para compartir, actualizá `og:image`, `twitter:image` y los datos estructurados en las páginas correspondientes. Los títulos y las descripciones de la vista previa van en los metadatos de la página.

## Publicación y formulario

GitHub Pages publica el contenido de la raíz de `main`. El archivo `CNAME` define el dominio público. Después de publicar, comprobá la página que cambiaste y revisá el resultado en [GitHub Actions](https://github.com/estudioideamos/isaberturas/actions).

El receptor del formulario funciona en NutHost, en `formularios.isaberturas.com.ar`. La configuración privada del hosting y las claves secretas se administran en el servidor. Después de un cambio en el formulario, verificá desde producción que una consulta válida se envíe y llegue al buzón.
