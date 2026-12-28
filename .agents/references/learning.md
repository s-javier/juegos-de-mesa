# Reglas y aprendizaje

Antes de diseñar un tutorial, define **qué podrá hacer y explicar la persona sin ayuda**. En una guía completa, cubre objetivo, preparación, turno, fin de partida, puntuación y desempates cuando correspondan. Para una duda puntual, muestra solo lo que cambia la decisión.

Identifica la edición, las expansiones activas y la cantidad de jugadores. Contrasta las reglas y sus excepciones con el reglamento y las aclaraciones oficiales. Registra la fuente y la sección o página pertinente. Distingue reglas, variantes de la mesa y consejos estratégicos. Si una fuente falta o hay discrepancias, indica qué queda por confirmar y qué supuesto usas.

## Progresión

1. Parte de una decisión observable. Introduce una regla nueva por paso cuando sea posible. Presenta la excepción cuando la situación permita distinguirla de la regla general.
2. Muestra un ejemplo y un contraejemplo cambiando una sola condición. Señala quién actúa, qué cambia y por qué. Deja visible el resultado antes de pasar al siguiente paso.
3. Permite consultar el reglamento sin perder el turno, la posición ni el foco. Al cerrarlo, vuelve al mismo paso. Deja saltar explicaciones conocidas y reconstruye la posición necesaria para continuar.
4. Termina con una posición nueva. Pide que la persona juegue y explique la consecuencia sin ayuda. Si necesita una pista, ofrece después otro caso equivalente para comprobar el aprendizaje.

## Modos de aprendizaje

Elige los modos que sirvan al objetivo del encargo.

- **Demostración automática.** Muestra la jugada y explica la consecuencia. Deja tiempo para observarla y ofrece [controles de reproducción](animations.md#controles-y-estado).
- **Tutorial guiado.** Propón una decisión por paso. Ajusta la pista al intento y retira la ayuda a medida que la persona resuelva decisiones similares.
- **Práctica libre.** Permite explorar cualquier jugada legal y consultar sus efectos sin obligar a seguir la secuencia de la demostración.
- **Desafío.** Cambia una condición relevante y pide elegir o explicar la siguiente acción. Acepta todas las soluciones válidas. Reserva la respuesta hasta el intento, también en los resaltados y las etiquetas accesibles.

## Cómo responder a una decisión

| Situación | Respuesta |
| --- | --- |
| Acción ilegal | Conserva la posición. Señala la restricción y ofrece una pista que permita reintentar. |
| Acción legal fuera de la consigna | Reconoce que la regla la permite. En el tutorial, aclara el objetivo antes de avanzar. |
| Solución válida | Acepta todas las alternativas que satisfagan la consigna y muestra sus efectos. |
| Recomendación estratégica | Explica qué ventaja persigue y en qué condiciones. Mantén disponibles las demás opciones legales en práctica libre. |

**Ejemplo.** Si hay que avanzar exactamente tres casillas desde la 4, la 7 es válida y la 6 queda corta. Ante ese error, marca el primer paso en la 5. Si dos fichas pueden avanzar tres casillas y la consigna permite elegir, acepta ambas. Para cerrar, cambia la posición inicial y pide anticipar el destino antes de mover.

## Skills

| Si el encargo es… | Usa | Comprueba el resultado |
| --- | --- | --- |
| Ordenar un tutorial | `learning-progression-builder` | Cada paso parte de algo que la persona ya conoce y termina en una acción observable. |
| Crear desafíos de repaso | `retrieval-practice-generator` | Presenta una posición nueva y deja intentar la jugada antes de mostrar la solución. |
| Adaptar la ayuda a una jugada | `formative-assessment-loop-designer` | Distingue acierto, comprensión parcial y error de regla. Ofrece una pista concreta y un reintento cuando corresponda. |
| Generar una estructura de archivos para ejercicios y soluciones | `scaffold-exercises` | Comprueba que el formato solicitado sea compatible con la skill. |
