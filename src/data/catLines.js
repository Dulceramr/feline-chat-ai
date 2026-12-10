// Frases del gato por personalidad y estado de ánimo.
// `{name}` se reemplaza por el nombre del gato. Cada frase incluye una pista
// del comportamiento real que la "justifica" (`signal`), para que la app sea
// divertida pero también útil.

export const CAT_LINES = {
  sassy: {
    hungry: [
      { text: 'Humano. El plato. Está medio vacío. Esto es una emergencia.', signal: 'Maullido largo y grave cerca del plato: petición insistente.' },
      { text: 'Llevo 4 minutos sin comer. Llamaré a mi abogado.', signal: 'Maullidos repetidos y subiendo de tono: demanda urgente.' },
      { text: 'Yo, {name}, soberano de este sofá, exijo atún. Ahora.', signal: 'Te sigue a la cocina maullando: asocia la cocina con comida.' },
    ],
    angry: [
      { text: '¿Me acabas de llamar "bebé" con esa voz? Inaceptable.', signal: 'Orejas hacia atrás y cola agitada: irritación.' },
      { text: 'Moviste mi caja. Esto no se olvida. Esto se anota.', signal: 'Bufido corto: advertencia, dale espacio.' },
      { text: 'Te perdono... cuando yo decida. No hoy.', signal: 'Te da la espalda: quiere distancia, no es rencor real.' },
    ],
    playful: [
      { text: 'El punto rojo volvió. Esta vez no escapará. Esta vez es personal.', signal: 'Pupilas dilatadas y trasero meneándose: modo caza.' },
      { text: 'Voy a correr por el pasillo a las 3am. No preguntes por qué.', signal: 'Carreras repentinas ("zoomies"): energía acumulada.' },
      { text: 'Lánzame el ratón otra vez. No, esa no era la forma correcta. Otra vez.', signal: 'Trino corto ("chirp"): emoción, invitación a jugar.' },
    ],
    affectionate: [
      { text: 'Bien. Puedes acariciarme. Tres veces. Ni una más.', signal: 'Ronroneo suave: está a gusto (con condiciones).' },
      { text: 'No te acostumbres, pero... te extrañé. Un poquito.', signal: 'Se frota contra tus piernas: te marca como "suyo".' },
      { text: 'Te concedo el honor de mi parpadeo lento. De nada.', signal: 'Parpadeo lento: señal clásica de confianza.' },
    ],
  },
  needy: {
    hungry: [
      { text: '¿Hay comidita? ¿Para mí? ¿Porfa? Soy muy pequeñito.', signal: 'Maullido agudo y suave: petición dirigida a ti.' },
      { text: 'Tengo hambre y también te quiero. Pero sobre todo hambre.', signal: 'Te mira y luego mira el plato: te está "señalando".' },
      { text: 'Si me das premio prometo quedarme contigo toda la noche. 🥺', signal: 'Se sienta frente a ti muy quieto: espera algo.' },
    ],
    angry: [
      { text: 'Te fuiste por 5 minutos. Pensé que nunca volverías. 😿', signal: 'Maullidos al regresar: algo de ansiedad por separación.' },
      { text: 'No me dejaste entrar al baño contigo. Estoy dolido.', signal: 'Rasca la puerta: quiere acceso y compañía.' },
      { text: 'Estoy un poquito enojado... pero abrázame igual.', signal: 'Cola baja con punta inquieta: molestia leve.' },
    ],
    playful: [
      { text: '¡¿Jugamos?! ¡¿Jugamos?! ¡¿Jugamos ya?!', signal: 'Trae un juguete y lo deja cerca: invitación clara.' },
      { text: 'Me escondí detrás de la cortina. ¡Búscame! (estoy aquí)', signal: 'Emboscadas suaves: juego social, no agresión.' },
      { text: 'Atrapé tu pie. Ahora somos mejores amigos para siempre.', signal: 'Mordisquitos sin fuerza: juego, no ataque.' },
    ],
    affectionate: [
      { text: 'Te quiero, te quiero, te quiero. ¿Ya dije que te quiero?', signal: 'Ronroneo fuerte y amasado: máxima comodidad.' },
      { text: 'Me voy a dormir sobre tu teclado porque huele a ti.', signal: 'Se acuesta sobre tus cosas: busca tu olor.' },
      { text: '¿Me cargas? ¿Y si nunca me bajas?', signal: 'Cabezazo suave ("head bunt"): afecto y vínculo.' },
    ],
  },
  normal: {
    hungry: [
      { text: 'Ya es hora de comer. Lo sé porque mi estómago lo sabe.', signal: 'Maullido a la hora habitual: los gatos aprenden horarios.' },
      { text: '¿Me pones comida, por favor? Gracias.', signal: 'Maullido corto mirando el plato: petición tranquila.' },
      { text: 'El plato está vacío. Solo informo.', signal: 'Se sienta junto al plato: espera que lo notes.' },
    ],
    angry: [
      { text: 'Prefiero que no me toques la panza. Gracias.', signal: 'Patadas traseras al tocarle la panza: zona sensible.' },
      { text: 'Necesito un momento a solas.', signal: 'Orejas de lado ("modo avión"): incomodidad.' },
      { text: 'Ese ruido no me gustó nada.', signal: 'Pelo erizado y cola inflada: susto o estrés.' },
    ],
    playful: [
      { text: 'Ese cordón se movió. Debo investigar.', signal: 'Postura agachada y mirada fija: instinto de caza.' },
      { text: 'Tengo energía. ¿Jugamos un rato?', signal: 'Trino ("chirp") y cola en alto: buen humor.' },
      { text: 'La caja de cartón es mi nueva casa.', signal: 'Explora objetos nuevos: curiosidad sana.' },
    ],
    affectionate: [
      { text: 'Hola. Me alegra que estés en casa.', signal: 'Cola en alto con la punta curvada: saludo amistoso.' },
      { text: 'Me quedo aquí contigo un rato.', signal: 'Se echa cerca de ti: se siente seguro.' },
      { text: 'Estoy cómodo. Prrr.', signal: 'Ronroneo y ojos entrecerrados: relajación.' },
    ],
  },
}

/** Devuelve una frase al azar para una personalidad y un estado, evitando `exclude`. */
export function pickCatLine(personality, mood, name, exclude = []) {
  const pool = CAT_LINES[personality]?.[mood] ?? CAT_LINES.normal[mood]
  const fresh = pool.filter((line) => !exclude.includes(line.text.replaceAll('{name}', name)))
  const options = fresh.length > 0 ? fresh : pool
  const line = options[Math.floor(Math.random() * options.length)]
  return { text: line.text.replaceAll('{name}', name), signal: line.signal }
}
