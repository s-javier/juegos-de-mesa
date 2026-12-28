# Arquitectura por juego

Un juego nuevo debe poder incorporarse mediante su módulo y una entrada en el catálogo, sin editar los juegos existentes. Mantén un identificador estable para relacionar catálogo, lecciones, enlaces y progreso. Evita que el título traducido o la posición en una lista sean la clave.

## Estructura orientativa

Crea solo las carpetas que requiera el trabajo actual. Respeta los límites de los módulos si la estructura existente usa otros nombres.

```text
src/
├── app/                  Catálogo, rutas y carga de juegos
├── components/           Controles comunes de navegación y ayuda
├── games/
│   └── <id>/
│       ├── assets/       Imágenes, fuentes y modelos propios
│       ├── components/   Tablero, cartas y piezas
│       ├── lessons/      Lecciones y posiciones de ejemplo en JSON
│       ├── rules/        Estado, acciones y reglas de la edición
│       └── tests/        Escenarios y resultados esperados
├── tutorial/             Pasos, consignas, ayudas y evaluación
├── playback/             Historial y controles de reproducción
├── hooks/                Comportamientos compartidos de React
├── styles/               Estilos comunes
└── utils/                Funciones compartidas sin reglas de un juego
```

## Incorporar un juego

1. Registra en el catálogo su identificador, los datos de la ficha y cómo cargar el módulo. Carga su código, lecciones y recursos pesados solo al abrirlo. Para la página pública consulta [GitHub Pages](github-pages.md).
2. Define en JSON estático los datos del juego, la edición, las lecciones y los pasos con identificadores estables. Mantén en TypeScript las reglas ejecutables. Valida los datos y las referencias [antes de compilar](validation.md#contenido-json).
3. Mantén cada juego independiente de los módulos de otros juegos. Comparte una abstracción cuando varios juegos demuestren la misma necesidad. Comprueba que el catálogo y un juego anterior sigan funcionando tras incorporar el nuevo.

## Estado y responsabilidades

- **Motor de reglas por juego.** Calcula acciones legales y efectos sin depender de la interfaz. Usa la misma validación para demostraciones, pistas y jugadas del usuario.
- **Tutorial.** Mantén el objetivo, el paso, la consigna y las ayudas separados del estado de la partida. Evalúa la consigna después de comprobar la legalidad de la jugada.
- **Reproducción.** Conserva la posición inicial, las acciones, las tiradas y las cartas robadas. Al retroceder, reconstruye el estado completo del paso, incluida la información visible para cada jugador. Al repetir, reutiliza los resultados registrados.
- **Representación por juego.** Deriva piezas, mensajes y animaciones del mismo cambio de estado. El motor aplica cada efecto una sola vez. Omitir o repetir la animación de una captura debe dejar intactos los puntos ya concedidos.
- **Controles compartidos.** Mantén coherentes la navegación, las pistas y la reproducción. Delega al juego las decisiones sobre sus reglas y piezas.

Para reproducir una partida, registra también el orden del mazo o las decisiones aleatorias que influyan en el futuro. Si el jugador vuelve atrás y toma otra decisión en práctica libre, descarta los pasos posteriores de esa rama. Mantén intacta la demostración original.

## Progreso y recuperación

Guarda el progreso en el navegador con `localStorage` para datos pequeños o IndexedDB para partidas más complejas. Identifica los registros por proyecto, juego, edición, lección y versión del tutorial. Conserva el último paso estable y los datos para reconstruirlo. Al volver, ofrece continuar o reiniciar. Si el almacenamiento falla o los datos son incompatibles, informa al jugador y permite seguir en memoria.

Si falla la carga del juego o de una lección, conserva el progreso válido, explica qué faltó y ofrece reintentar o volver al catálogo. Si falta una ilustración opcional, muestra una etiqueta o un símbolo equivalente. Descarta las respuestas tardías de juegos que ya se cerraron.

## Skills

| Tarea | Skill |
| --- | --- |
| Diseñar | `domain-modeling` para términos y decisiones del juego, `codebase-design` para límites e interfaces de módulos. |
| Componer componentes React reutilizables y compartir estado | `vercel-composition-patterns` |
| Optimizar renderizado, carga de datos y tamaño del paquete en React | `vercel-react-best-practices` |
