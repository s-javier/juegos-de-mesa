# Póker en casa

Tutorial en español para cuatro personas que quieren aprender Texas Hold’em sin límite con fichas sin dinero. Hay una mano guiada, tres retos de comparación y dos casos interactivos de all-in. Abre «All-in» para practicar la devolución de una apuesta sin igualar y el reparto de un bote secundario. En ambos casos se iguala con las últimas 8 fichas en el river. Las apuestas de ejemplo tienen importes predeterminados.

## Turnos y apuestas

Desde cualquier paso, abre «Turnos y apuestas» en la barra superior. Al volver al tutorial se recupera la mano anterior. Practica el orden tocando los asientos, pasa la D entre manos, ajusta el total de una subida y compara una mesa de cuatro con una partida de dos. Los importes se pueden escribir o ajustar con los botones de suma y resta.

## Uso

Con Node.js 24 y npm, ejecuta `npm ci` y después `npm run dev`. Para generar la versión sin conexión, ejecuta `npm run build` y abre `dist/index.html` en el navegador. Puedes copiar ese archivo a otro equipo. El progreso se guarda en el navegador y no viaja con el archivo.

`npm test` comprueba la lección, el orden de los turnos, las cartas visibles, los saldos, las apuestas y los resultados. La compilación también comprueba los tipos y ejecuta las pruebas.

## Publicación en GitHub Pages

En **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions** una sola vez. Con cada envío a `prod`, [el flujo de publicación](.github/workflows/deploy.yml) instala las dependencias con `npm ci` y ejecuta `npm run build`. Si todo pasa, publica únicamente el contenido de `dist/` en [GitHub Pages](https://s-javier.github.io/juegos-de-mesa/).

## Reglas y recursos

- [PokerStars, Texas Hold’em](https://www.pokerstars.es/poker/texas-holdem), secciones sobre ciegas, rondas, apuestas sin límite y confrontación.
- [PokerStars, clasificación de manos](https://www.pokerstars.es/poker/games/rules/hand-rankings/), combinaciones tradicionales y cartas de desempate.
- [Pagat, Texas Hold’em](https://www.pagat.com/poker/variants/texasholdem.html), reparto, descarte previo a cada calle y orden de juego.
- [Poker TDA, reglas 36, 44, 45, 49 y 50](https://www.pokertda.com/view-poker-tda-rules/), posición del botón en el mano a mano, subidas y límites.
- [Pagat, apuestas de póker](https://www.pagat.com/poker/rules/betting.html), sección «All-in call» sobre apuestas sin cubrir y botes secundarios.
- El saldo de 100, las ciegas de 1 y 2, el número de manos y los valores de las fichas son acuerdos de esta mesa de ejemplo.

Las ilustraciones de la mesa, animales, cartas y fichas son SVG originales. Las tipografías Lilita One, Nunito y Kalam proceden de Fontsource (SIL OFL 1.1). Los iconos de interfaz proceden de Lucide (ISC y MIT). La compilación incorpora las licencias al HTML.
