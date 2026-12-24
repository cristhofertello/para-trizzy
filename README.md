# Para Trizzy ♡
Carta navideña interactiva de Cristhofer para Trizzy, fechada el 24 de diciembre de 2026.

## Abrir
Descomprime el proyecto y abre `index.html` en Chrome, Safari o Firefox. También puede servirse localmente con `python -m http.server 8080`. No requiere dependencias ni servicios externos.

## Contenido
- Carta, álbum de fotografías, videos, seis lirios interactivos y un detalle final.
- La canción completa procede del MP3 proporcionado por Cristhofer. Se inicia al pulsar **Abre tu regalo** o el botón de música de la cabecera, con el reproductor nativo oculto. El fragmento original de 11 segundos se reproduce una sola vez, pausa la canción completa y la reanuda desde la misma posición al terminar o detenerlo, si ya estaba sonando. Si el navegador impide la reanudación, se puede tocar el botón de música de la cabecera.
- Los videos conservan su audio original. Al reproducir uno, se detiene la música sin reanudación automática para no superponerse.
- Las fotografías tienen ajustes visuales suaves mediante CSS y se exportaron en tamaño web sin alterar facciones. Se omitieron duplicados idénticos.
- Diseño adaptable, navegación por teclado, preferencia de movimiento reducido y medios locales.

## Privacidad
Este proyecto contiene fotografías y videos personales. El repositorio y GitHub Pages son públicos por autorización de Cristhofer. La etiqueta noindex solicita a buscadores no indexar la página, pero **no** protege el acceso. Para compartirla con Trizzy, usar un alojamiento con control de acceso o un envío directo de los archivos.

## Archivos
- index.html: contenido
- styles.css: diseño
- app.js: interacciones
- recuerdos.js: listado de fotografías
- media/: fotos, videos y fragmento de audio
- bienvenida-v4.mp3: canción de bienvenida (MP3), con bienvenida.m4a como respaldo AAC
