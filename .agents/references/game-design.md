# Diseño visual e interacción

## Diseña primero para móvil

1. Empieza en una pantalla estrecha en vertical. Da prioridad al área de juego, la consigna actual y la acción siguiente. Mantén accesibles las reglas y los controles sin cubrir la jugada.
2. Prueba una posición exigente con varias piezas, cartas y textos largos. Si el contenido pierde legibilidad, permite ampliar un detalle o desplazar el tablero y volver a la vista completa. Conserva la selección al girar el dispositivo.
3. En horizontal y escritorio, usa el espacio adicional para mostrar ayudas o el historial junto al tablero. Conserva el mismo orden de acciones y el significado de los controles.

## Dirección artística

Define para cada juego una paleta, tipografía, materiales y estilo de ilustración coherentes. Mantén una dirección de luz y una escala de sombras que ayuden a distinguir las piezas, su profundidad y la selección actual. Prioriza la decisión del jugador sobre la decoración.

Usa gráficos originales o autorizados. Prefiere SVG para símbolos y recorridos, ilustraciones para ambientar, texturas para sugerir materiales y modelos 3D cuando importe ver distintas caras u orientaciones. Registra la procedencia, licencia y atribución de los recursos de terceros.

## Accesibilidad

Combina color con formas, símbolos o texto. Ofrece selección por toques y teclado como alternativa al arrastre. Mantén el foco visible. Si el tablero usa un lienzo, proporciona controles y descripciones accesibles equivalentes. Con movimiento reducido, conserva la secuencia y sus consecuencias mediante estados legibles.

Distingue por forma y texto qué se puede seleccionar, qué está seleccionado y cuál fue el resultado. Evita que una acción dependa solo de pasar el puntero. Al mostrar una ayuda, conserva la posición del tablero y devuelve el foco al control de origen al cerrarla.

Para decidir qué se mueve y cómo responde a los gestos, consulta [Animaciones](animations.md).

## Skills

| Decisión | Skill |
| --- | --- |
| Consultar prácticas de HTML, CSS y JavaScript del navegador antes de implementar | `modern-web-guidance` |
| Elegir composición, tipografía, paleta y estilo de las piezas | `frontend-design` |
| Organizar controles, instrucciones y estados de selección | `interface-design` |
| Pulir la respuesta visual al tocar, seleccionar o confirmar | `make-interfaces-feel-better` |
| Revisar accesibilidad, navegación y presentación adaptable | `web-design-guidelines` |
| Definir estilos, variables de diseño y componentes adaptables con Tailwind | `tailwind-design-system` |
