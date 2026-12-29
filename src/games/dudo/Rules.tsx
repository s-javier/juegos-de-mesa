import { Die } from './Table'

export function Rules() {
  return (
    <div className="rules">
      <p>Jugamos Dudo chileno en una mesa de tres. Estas son las reglas básicas que usaremos.</p>
      <h3>Preparen los cachos</h3>
      <p>
        Repartan un cacho y cinco dados por persona. Cada uno lanza un dado. Empieza la pinta más alta (el as
        gana) y elige el sentido del juego. En caso de empate, repitan entre quienes empataron.
      </p>
      <p>
        Todos agitan a la vez y dejan el cacho boca abajo. Mira solo tus dados. Estas son las pintas y sus
        nombres en Chile.
      </p>
      <div className="d-glossary">
        {['As', 'Tonto', 'Tren', 'Cuadra', 'Quina', 'Sexto'].map((name, i) => (
          <span key={name}>
            <Die face={i + 1} />
            {name}
          </span>
        ))}
      </div>
      <h3>En tu turno</h3>
      <p>
        Al abrir, di una cantidad y una pinta del 2 al 6. «Tres cuatros» significa que hay al menos tres
        cuatros entre todos. Cada 1 también cuenta como un cuatro. Puedes mentir.
      </p>
      <p>
        Quien sigue puede <b>subir</b>, <b>dudar</b> o, si se cumplen las condiciones, <b>calzar</b>. Para
        subir, mantén la cantidad y aumenta la pinta, o aumenta la cantidad y elige cualquier pinta del 2 al
        6. Por ejemplo, de tres cuatros puedes ir a tres cincos o a cuatro doses.
      </p>
      <h3>¿Y los ases?</h3>
      <p>
        Para pasar a ases, toma la mitad de la cantidad, quita los decimales y suma uno. De seis cuatros pasas
        a cuatro ases como mínimo. Ahí solo cuentan los unos. Puedes aumentar los ases o volver a otra pinta
        con el doble más uno, en este caso nueve.
      </p>
      <h3>Cuando alguien duda</h3>
      <p>
        Revelen todos los dados. Si hay <b>menos</b> de lo cantado, pierde un dado quien cantó. Si hay{' '}
        <b>igual o más</b>, pierde un dado quien dudó.
      </p>
      <h3>¿Cuándo puedo decir «¡Calzo!»?</h3>
      <p>
        En tu turno, si crees que el último canto es <b>exacto</b>, puedes calzar. Debe quedar al menos la
        mitad de los dados iniciales. Aquí empezamos con 15, así que hacen falta 8 o más. Con 7 o menos, solo
        puede calzar quien tenga <b>un solo dado</b>.
      </p>
      <p>
        Levanten los cachos y cuenten como al dudar, incluidos los ases. Si el canto es de ases, solo cuentan
        los unos. Si aciertas, <b>ganas un dado</b>, incluso si ya tenías cinco. Si hay más o menos,{' '}
        <b>pierdes un dado</b>. Quien hizo el canto conserva sus dados.
      </p>
      <h3>La próxima ronda</h3>
      <p>
        Vuelvan a agitar. Empieza quien ganó o perdió un dado. Si ya no le quedan, sale y empieza la siguiente
        persona en juego. <b>Gana quien conserve el último dado.</b>
      </p>
      <h3>Acuerdos de mesa</h3>
      <p>
        En este tutorial jugamos sin pasar ni obligar. Antes de jugar en casa, acuerden si admitirán estas
        variantes y cómo redondearán al cambiar a ases.
      </p>
    </div>
  )
}
