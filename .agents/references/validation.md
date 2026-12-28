# Validación

Elige las comprobaciones según el cambio. Para cambios exclusivamente documentales, aplica la sección de [documentación y skills](#documentación-y-skills).

## Contenido JSON

Valida el catálogo y los archivos de todos los juegos antes de compilar para publicación. Si falla una comprobación, detén la publicación e indica el archivo, el campo o paso afectado y el motivo.

1. Comprueba sintaxis, campos obligatorios, tipos, valores admitidos y unicidad de los identificadores en su ámbito. Incluye el juego, la edición, la versión del tutorial y los identificadores de lección y paso.
2. Resuelve las referencias a módulos, archivos, piezas, reglas y pasos. Verifica mayúsculas y minúsculas, la existencia del paso inicial y que cada recorrido previsto pueda llegar a su cierre.
3. Comprueba que cada lección tenga un objetivo y que cada paso incluya los datos que necesita su modo. Ejecuta las demostraciones con el motor. Verifica que cada desafío admita una solución legal y que las alternativas válidas satisfagan la consigna.
4. Prueba que el validador rechace un identificador duplicado, una referencia rota y una lección incompleta. Mantén estos casos de prueba fuera del catálogo publicado.

## Reglas y reproducción determinista

1. **Reglas.** Prueba una jugada válida, otra alternativa si existe, un error plausible y un límite como el último turno o el agotamiento del mazo. Contrasta el resultado con el reglamento.
2. **Repetibilidad.** Fija la edición, los participantes, el estado inicial, el orden del mazo, las tiradas y las decisiones. Ejecuta dos veces la misma secuencia desde cero. Compara el estado de cada paso con el esperado, incluidos recursos, turno, puntuación e información visible por jugador.
3. **Interrupciones.** Pausa a mitad de una animación, reanuda, cambia la velocidad y pulsa varias veces seguidas los controles de avance y retroceso. Al repetir, compara posición, tiradas, cartas, recursos, puntuación y turno con el paso de referencia. Al reiniciar, comprueba el estado inicial. En práctica libre, cambia una decisión tras retroceder y verifica que los efectos de la rama descartada no reaparezcan.

## Interfaz y aprendizaje

1. **Presentación.** Revisa escritorio y móvil en vertical y horizontal. Comprueba que cartas y tablero sean legibles, que las instrucciones no tapen la jugada y que las piezas solo se superpongan cuando corresponda. Contrasta cada explicación con la acción visible y su resultado.
2. **Interacción.** Completa una jugada con teclado y con tacto. Prueba una pista, el reintento y el movimiento reducido. Verifica que cada participante reciba solo la información permitida, también mediante las etiquetas accesibles.
3. **Aprendizaje.** Abre y cierra las reglas, omite una explicación y resuelve el desafío final sin pistas. Comprueba que una recomendación estratégica no invalide una jugada legal.
4. **Recuperación.** Interrumpe la carga de un juego, una lección y un recurso opcional. Prueba el reintento, el regreso al catálogo y el cambio de juego durante una carga pendiente. Verifica que se conserve el progreso y que no se dupliquen acciones.
5. **Progreso y rendimiento.** Recarga y comprueba la reanudación y el reinicio. Prueba también con el almacenamiento deshabilitado y con un guardado incompatible. Si cambió la carga gráfica, compara la descarga inicial y el tiempo por fotograma con los límites definidos. Entra y sal varias veces para detectar recursos o eventos acumulados.

| Tarea | Skills según el objetivo |
| --- | --- |
| Probar | `playwright` para recorrer un flujo en navegador, `migrate-to-shoehorn` para migrar datos parciales en pruebas TypeScript. |

Para Playwright, ejecuta `export PWCLI="$PWD/.agents/skills/playwright/scripts/playwright_cli.sh"` desde la raíz del proyecto. Usa esta ruta local en lugar de la global indicada en la skill. Prueba los flujos con datos ficticios.

## Publicación estática

Sirve la compilación de producción bajo el prefijo previsto sin reescrituras automáticas. Abre el catálogo y recarga un enlace directo a una lección. Verifica que no haya errores 404 ni descargas de juegos ajenos al recorrido.

Inspecciona el HTML generado de cada ficha antes de ejecutar JavaScript. Verifica el título, la descripción, la URL canónica y la imagen para compartir. Prueba un enlace a un paso con y sin progreso previo. Tras un despliegue autorizado, repite la prueba en la URL publicada.

## Documentación y skills

Cuando cambien [AGENTS.md](../../AGENTS.md), sus guías, las skills o el archivo de bloqueo, valida desde la raíz del proyecto.

1. **Inventario.** Comprueba claves únicas y `computedHash` en [skills-lock.json](../../skills-lock.json). Contrasta cada nombre con [su carpeta](../skills/), el campo `name` de `SKILL.md` y [su enlace de Claude](../../.claude/skills/). Ejecuta `npx --offline skills list --json` e informa de estados distintos de `tracked`.
2. **Invocación.** Cuenta las asignaciones de skills en las tablas y listas de `AGENTS.md` y todas las guías de `.agents/references/` en conjunto. Cada nombre debe aparecer una vez. Contrasta la lista de invocación explícita con las cabeceras y los archivos `agents/openai.yaml`. Excluye comandos y ejemplos.
3. **Rutas.** Comprueba que cada guía esté enlazada desde el archivo principal. Resuelve enlaces y anclas desde el documento que los contiene. Tras asignar `PWCLI` como se indica arriba, ejecuta `test -f "$PWCLI" && test -x "$PWCLI"`.
