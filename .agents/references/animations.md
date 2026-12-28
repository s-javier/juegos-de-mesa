# Animaciones y reproducción

Antes de animar, identifica la pieza que cambia, la regla que explica el movimiento y el estado que debe quedar visible. Coordina el resaltado, el recorrido y el resultado con la explicación. Mantén quietos los elementos ajenos a la decisión.

## Elección de tecnología

Parte de HTML y SVG para tableros sencillos. Usa CSS para transiciones simples, texturas, sombras y acabados propios de cada juego. Aprovecha las bibliotecas ya presentes cuando cubran la necesidad. Asigna cada propiedad animada a una sola herramienta a la vez.

Elige Motion para gestos y transiciones de componentes, y GSAP para demostraciones que necesiten sincronizar varias acciones en una línea de tiempo. Considera PixiJS para muchas piezas en 2D y Three.js cuando la profundidad, la orientación o el cambio de cámara ayuden a entender la jugada.

## Controles y estado

- Permite pausar, reanudar, repetir, avanzar y retroceder por pasos y cambiar la velocidad. Pausa las indicaciones sincronizadas junto con la imagen.
- Cuando alguien salte de paso o cambie de juego, cancela el movimiento anterior. Ignora cualquier finalización pendiente que pertenezca al paso abandonado.
- Respeta el [estado de la partida](architecture.md#estado-y-responsabilidades). Al omitir el movimiento o reducirlo, muestra el resultado y conserva el orden de las decisiones.

## Rendimiento

Define límites de descarga inicial y de tiempo por fotograma según el dispositivo objetivo. Comprime imágenes, texturas y modelos 3D, ajusta su resolución al tamaño visible y prioriza lo necesario para la primera decisión. Al salir de la escena, cancela animaciones y temporizadores, retira los manejadores de eventos y libera las texturas, geometrías y materiales que ya no estén en uso.

## Skills

| Tarea | Skill |
| --- | --- |
| Diseñar arrastres, deslizamientos y cancelación de gestos | `gestures` |
| Coordinar el orden, las pausas y la superposición de movimientos | `choreograph` |
| Corregir saltos o controles bloqueados al interrumpir una transición | `interrupt-ui` |
| Diagnosticar tirones y pérdida de fluidez | `animation-performance` |
| Animar microinteracciones, gestos y cambios de disposición en React con Motion | `motion-framer` |
| Dibujar flechas, trazar recorridos y mover fichas sobre rutas SVG | `svg-animation` |
| Configurar movimientos, aceleración y duración en GSAP | `gsap-core` |
| Sincronizar secuencias complejas con pausas y reproducción por pasos en GSAP | `gsap-timeline` |
| Integrar GSAP con React y limpiar las animaciones al desmontar | `gsap-react` |
| Gestionar escenas 2D con muchos elementos interactivos, texturas y eventos en PixiJS | `pixijs` |
| Animar modelos y piezas tridimensionales en Three.js | `threejs-animation` |
| Seleccionar y arrastrar objetos 3D o controlar la cámara | `threejs-interaction` |
| Construir escenas de Three.js en React con React Three Fiber | `threejs-react-three-fiber` |
