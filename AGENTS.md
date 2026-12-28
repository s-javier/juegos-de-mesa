# Juegos de mesa

Trabaja en español salvo que el usuario indique otro idioma. Diseña cada juego para que la persona aprenda observando, probando y tomando decisiones. **Cada animación debe ayudar a entender una acción, su causa o su consecuencia.**

## Decisiones del proyecto

- **Stack base.** Usa React para la interfaz, TypeScript para estados y acciones, Vite para desarrollo y compilación y Tailwind CSS v4 para estilos compartidos. Elige las bibliotecas gráficas según el juego.
- **GitHub Pages.** El sitio es estático. Todo el recorrido debe funcionar en el navegador sin cuentas, backend ni servicios externos. Trata la compilación como pública y mantén las credenciales fuera de ella.
- **Juegos independientes.** Separa reglas, enseñanza, reproducción y representación. Diseña primero para móvil y conserva la accesibilidad con teclado, tacto y movimiento reducido.

## Antes de actuar

1. Responde las consultas de reglas en la conversación salvo que se pida otro entregable. Ajusta el ejemplo a la edición, la cantidad de jugadores y la experiencia del grupo.
2. Revisa las instrucciones y archivos afectados. Confirma las versiones y comandos en los manifiestos y scripts de la aplicación. Las dependencias de `.agents/skills/` pertenecen a las herramientas.
3. Respeta «Solo por invocación explícita». Lee `.agents/skills/<nombre>/SKILL.md` según la tarea y añade otra skill solo si resuelve una decisión distinta.
4. Antes de ejecutar comandos de una skill, revisa qué descargan, qué modifican y qué permisos requieren. Prefiere versiones verificadas frente a `@latest` y limita los permisos al comando necesario. Publica, crea commits o cambia la configuración del entorno solo cuando el encargo lo autorice.

## Guías según la tarea

Consulta solo las guías pertinentes. Para las tareas especializadas, busca la skill en la guía correspondiente.

| Cuando vayas a… | Consulta |
| --- | --- |
| Incorporar un juego, modelar reglas, organizar módulos, cargar contenido o recuperar el progreso | [Arquitectura](.agents/references/architecture.md) |
| Explicar un reglamento, ordenar lecciones, dar pistas o evaluar jugadas | [Aprendizaje](.agents/references/learning.md) |
| Diseñar tableros, controles y recursos gráficos o trabajar con HTML, CSS, JavaScript del navegador y accesibilidad | [Diseño e interacción](.agents/references/game-design.md) |
| Elegir tecnología gráfica, programar gestos, reproducir jugadas u optimizar la fluidez | [Animaciones](.agents/references/animations.md) |
| Crear fichas de juegos, enlaces, metadatos para buscadores o flujos de despliegue | [GitHub Pages](.agents/references/github-pages.md) |
| Probar reglas, JSON, interfaz o publicación, o revisar esta documentación y las skills | [Validación](.agents/references/validation.md) |

## Desarrollo y documentación

| Tarea | Skills según el objetivo |
| --- | --- |
| Aclarar decisiones | `grilling` para cuestionar un plan cuando se solicite, `research` para documentar fuentes primarias y `prototype` para resolver una duda con un prototipo descartable. |
| Implementar y depurar | `tdd` para avanzar prueba a prueba, `diagnosing-bugs` para reproducir y aislar fallos. |
| Revisar y entregar | `code-review` para contrastar los cambios con la especificación y las normas desde una base, `pr` para redactar la descripción. |
| Documentar | `writing-for-agents` para instrucciones y skills, `perfect-docs` para sitios de documentación. |
| Configurar herramientas | `git-guardrails-claude-code` para protecciones Git en Claude Code, `wizard` para guiar pasos que requieren intervención humana. |

## Solo por invocación explícita

Reserva estas skills para cuando el usuario las nombre. Incluye aquí cualquiera con `disable-model-invocation: true` en la cabecera de `SKILL.md` o con `policy.allow_implicit_invocation: false` en `agents/openai.yaml`.

- Orientación y aprendizaje — `ask-matt`, `teach`, `wait-what`, `ea`.
- Entrevistas y decisiones — `grill-me`, `grill-with-docs`, `to-questionnaire`, `wayfinder`.
- Especificación y ejecución — `to-spec`, `to-tickets`, `triage`, `implement`, `implement-spec`.
- Arquitectura y configuración — `improve-codebase-architecture`, `setup-matt-pocock-skills`, `setup-ts-deep-modules`.
- Automatización — `software-factory`, `loop-me`.
- Escritura — `writing-fragments`, `writing-beats`, `writing-shape`.
- Continuidad de sesiones — `handoff`, `claude-handoff`, `retro`.

## Antes de entregar

Ejecuta las comprobaciones disponibles del área modificada según la [guía de validación](.agents/references/validation.md). Resume los cambios y distingue las pruebas automáticas, la inspección visual y la interacción real. Indica qué quedó sin verificar y por qué.
