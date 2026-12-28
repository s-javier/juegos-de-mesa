# GitHub Pages y enlaces públicos

## Rutas estáticas

1. **Ruta base.** Para `https://<usuario>.github.io/juegos-de-mesa/`, configura `base` de Vite como `/juegos-de-mesa/`. Si cambia el nombre del repositorio, ajusta el prefijo. Usa `/` cuando el sitio se sirva en la raíz del dominio. Sigue la [guía de Vite para GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages).
2. **Recursos.** Importa los recursos que procesa Vite. Para construir rutas dinámicas de archivos públicos, usa `import.meta.env.BASE_URL`. Respeta mayúsculas y minúsculas en nombres y referencias.
3. **Juegos.** Genera en la compilación una ficha HTML por juego con una URL estable. Por ejemplo, `dist/juegos/ejemplo/index.html` debe abrirse en `/juegos-de-mesa/juegos/ejemplo/`. Enlaza cada ficha desde el catálogo con un enlace HTML que funcione al recargar sin reescrituras del servidor.
4. **Lecciones.** Dentro de la ficha, usa identificadores estables en un fragmento como `#leccion/movimiento/paso/primer-turno`. Si el paso requiere decisiones previas, ofrece una posición de ejemplo reproducible o volver al inicio. Un enlace compartido debe funcionar sin progreso guardado y conservar el progreso existente.

## SEO y vista previa al compartir

Incluye en el HTML inicial de cada ficha el idioma, un título y una descripción propios, un encabezado principal y un resumen visible de lo que se aprende. Usa los mismos datos del catálogo para que coincidan los nombres y enlaces.

Genera una URL canónica absoluta y las etiquetas Open Graph `og:type`, `og:title`, `og:description`, `og:url` y `og:image`. Usa la URL pública de la ficha sin el fragmento y una imagen accesible por URL absoluta. Mantén el progreso, las decisiones y las cartas privadas fuera de las URL y los metadatos.

## Publicación

1. **Despliegue automático.** Al configurar la publicación, selecciona GitHub Actions en Settings → Pages. En `.github/workflows/deploy.yml`, ejecuta las comprobaciones y la compilación de producción con cada envío a `main`. Si pasan, publica únicamente el contenido de `dist/` con `index.html` en su raíz. Reserva los permisos `pages: write` e `id-token: write` para el trabajo de despliegue al entorno `github-pages`. Consulta la [guía de flujos de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
2. **Tamaño y tráfico.** Mide el tamaño total de `dist/` y la descarga por visita. Respeta los [límites de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits) de 1 GB para el sitio publicado y 100 GB mensuales de transferencia como umbral flexible. La carga diferida reduce el tráfico, pero todos los archivos publicados cuentan para el tamaño del sitio.

Antes de publicar, comprueba el resultado con las [pruebas de publicación](validation.md#publicación-estática).
