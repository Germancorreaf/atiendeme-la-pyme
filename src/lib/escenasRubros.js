// src/lib/escenasRubros.js
// Lo que se ve en cada página de rubro (vertical-pages.js):
//  - `fono`: la conversación de la pantalla del teléfono 3D de la apertura. Es una imagen:
//    si cambia, hay que regenerarla con `npm run rubros` (landing3d/rubros.mjs).
//  - `vis`: el dibujo de cada tarjeta de "Qué hace", en el orden de `solves`.
//    [tipo, color de la tarjeta, datos]; los tipos están en lib/bloques.js.
// Los negocios son los ficticios de /demo, con sus mismos precios y horarios.
// En `fono`: h = fecha, y = cliente, b = asistente.

export const ESCENAS = {
  'chatbot-ia-para-clinicas-dentales': {
    fono: { hora: '22:16', nombre: 'Clínica Dental Sonrisa', canal: 'WhatsApp', ini: 'CD', msgs: [['h', 'Hoy, 22:14'], ['y', 'Se me salió una tapadura y me duele'], ['b', 'Hola, soy la asistente de IA de la clínica. Las urgencias se atienden el mismo día si hay cupo, desde $25.000.'], ['b', '¿Te busco la primera hora de mañana?'], ['y', 'Sí, por favor'], ['b', 'Hay cupo a las 9:00 y a las 9:30.'], ['y', 'A las 9'], ['b', 'Listo, te esperamos mañana a las 9:00.']] },
    vis: [
      ['agenda', 'dur', [['9:00', 'Control', 'Paula'], ['10:00', 'Evaluación', 'Rodrigo'], ['11:00', 'Limpieza', 'Camila', 1], ['12:30', 'Ortodoncia', 'Antonia']]],
      ['chat', 'mar', ['¿Atienden con bono Fonasa?', 'La atención es particular. Te damos boleta para pedir reembolso a tu isapre o seguro.']],
      ['chat', 'ne', ['Me duele mucho una muela', 'Las urgencias se atienden el mismo día si hay cupo. ¿Te busco una hora?']],
      ['ficha', '', [['Paciente', 'Camila Soto'], ['Motivo', 'Limpieza dental'], ['Es', 'Primera vez'], ['Hora', 'Jueves, 11:00']]]
    ]
  },
  'chatbot-ia-para-veterinarias': {
    fono: { hora: '21:37', nombre: 'Patitas del Valle', canal: 'WhatsApp', ini: 'PV', msgs: [['h', 'Hoy, 21:35'], ['y', '¿Cuánto sale bañar y cortar el pelo a un poodle?'], ['b', 'Hola, soy la asistente de IA de la veterinaria. La peluquería parte en $15.000, según tamaño y pelaje.'], ['b', 'Incluye baño, corte y uñas. ¿Te busco una hora?'], ['y', 'Para el sábado'], ['b', 'El sábado hay a las 10:30 y a las 15:00. ¿Cómo se llama?'], ['y', 'Milo, a las 10:30'], ['b', 'Listo, Milo quedó para el sábado a las 10:30.']] },
    vis: [
      ['agenda', 'dur', [['10:00', 'Vacuna', 'Luna', 1], ['10:30', 'Peluquería', 'Milo'], ['12:00', 'Control', 'Simón'], ['16:00', 'Consulta', 'Nala']]],
      ['chat', 'mar', ['¿Cuánto cuesta la vacuna antirrábica?', 'Cuesta $12.000. Atendemos de lunes a sábado, de 10:00 a 20:00.']],
      ['chat', 'ne', ['Mi perro comió chocolate', 'Llévalo ahora a un servicio de urgencia. Te envío la dirección y el teléfono que atiende a esta hora.']],
      ['ficha', '', [['Mascota', 'Luna, gata'], ['Tutor', 'Andrés Vidal'], ['Motivo', 'Vacuna'], ['Hora', 'Mañana, 10:00']]]
    ]
  },
  'chatbot-ia-para-centros-medicos': {
    fono: { hora: '20:49', nombre: 'Los Aromos', canal: 'WhatsApp', ini: 'LA', msgs: [['h', 'Hoy, 20:47'], ['y', 'Necesito hora con pediatra, ¿atienden Fonasa?'], ['b', 'Hola, soy la asistente de IA del centro. Sí, con bono en modalidad libre elección.'], ['b', 'La consulta particular de pediatría cuesta $35.000. ¿Te busco una hora?'], ['y', 'Sí, el viernes'], ['b', 'El viernes hay a las 9:30 y a las 17:00.'], ['y', '17:00'], ['b', 'Listo, quedaste para el viernes a las 17:00.']] },
    vis: [
      ['agenda', 'dur', [['9:00', 'Medicina general', 'Rodrigo'], ['9:40', 'Nutrición', 'Paula'], ['11:00', 'Pediatría', 'Martina', 1], ['12:00', 'Ginecología', 'Antonia']]],
      ['chat', 'mar', ['¿Tengo que ir en ayunas al examen de sangre?', 'Sí, de 8 horas. La toma de muestras es de 7:30 a 10:00, sin pedir hora.']],
      ['chat', 'ne', ['Mi papá tiene un dolor fuerte en el pecho', 'Llama al 131 (SAMU) o anda ahora al servicio de urgencia más cercano.']],
      ['aviso', '', ['Una persona te necesita', 'Paula pregunta por un convenio que no está en la información. Quedó anotado su teléfono.']]
    ]
  },
  'chatbot-ia-para-centros-esteticos': {
    fono: { hora: '22:52', nombre: 'Piel Serena', canal: 'Instagram', ini: 'PS', cls: 'ig', msgs: [['h', 'Hoy, 22:50'], ['y', 'Hola! cuánto sale la depilación láser de axilas?'], ['b', 'Hola, soy la asistente de IA del centro. Axilas cuesta $20.000 por sesión.'], ['b', 'El pack de 6 sesiones tiene 20% de descuento. La evaluación es gratis y dura 15 minutos.'], ['y', 'Quiero la evaluación'], ['b', '¿Te acomoda el martes a las 11:00 o a las 18:30?'], ['y', '18:30'], ['b', 'Listo, te esperamos el martes a las 18:30.']] },
    vis: [
      ['chat', 'mar', ['¿Qué hago antes de la depilación láser?', 'No tomes sol los 15 días previos y ven con la zona rasurada.']],
      ['agenda', 'dur', [['10:00', 'Limpieza facial', 'Camila', 1], ['11:30', 'Lifting de pestañas', 'Paula'], ['13:00', 'Evaluación', 'Antonia'], ['16:00', 'Masaje reductor', 'Isidora']]],
      ['lista', 'ne', [['Camila', 'Limpieza facial'], ['Paula', 'Depilación láser, pack'], ['Isidora', 'Masaje reductor']]],
      ['aviso', '', ['Una persona te necesita', 'Antonia quiere hablar con una especialista antes de reservar. Quedó anotado su teléfono.']]
    ]
  },
  'chatbot-ia-para-peluquerias-y-barberias': {
    fono: { hora: '22:17', nombre: 'Tijera Feliz', canal: 'Instagram', ini: 'TF', cls: 'ig', msgs: [['h', 'Hoy, 22:15'], ['y', 'Hola! hacen mechas?'], ['b', 'Hola, soy la asistente de IA de la peluquería. Sí, desde $45.000 según el largo.'], ['b', 'Primero hacemos una evaluación gratis de 10 minutos.'], ['y', 'Puede ser el sábado?'], ['b', 'Con Cata hay a las 11:00 y a las 16:30.'], ['y', '16:30'], ['b', 'Listo, el sábado a las 16:30 con Cata.']] },
    vis: [
      ['agenda', 'dur', [['10:00', 'Corte de mujer', 'Paula'], ['11:00', 'Corte y barba', 'Diego'], ['12:00', 'Color de raíz', 'Antonia'], ['18:30', 'Corte y barba', 'Matías', 1]]],
      ['chat', 'mar', ['¿Cuánto sale corte y barba?', 'Corte y barba juntos cuestan $15.000. Atendemos de martes a sábado, de 10:00 a 20:00.']],
      ['lista', 'ne', [['Cata', 'Sábado, 11:00 y 16:30'], ['Nico', 'Sábado, 12:00 y 18:00']]],
      ['ficha', '', [['Cliente', 'Matías Rojas'], ['Pidió', 'Corte y barba'], ['Canal', 'Instagram'], ['Hora', 'Mañana, 18:30']]]
    ]
  },
  'chatbot-ia-para-kinesiologos': {
    fono: { hora: '21:08', nombre: 'Movimiento Sur', canal: 'WhatsApp', ini: 'MS', msgs: [['h', 'Hoy, 21:06'], ['y', '¿Cuánto cuesta la sesión? Es por el hombro'], ['b', 'Hola, soy la asistente de IA de la consulta. La evaluación inicial cuesta $25.000 y cada sesión, $22.000.'], ['b', 'También hay un pack de 10 sesiones por $190.000.'], ['y', 'Quiero partir con la evaluación'], ['b', 'Hay hora mañana a las 8:00 o a las 19:00.'], ['y', 'A las 19:00'], ['b', 'Listo, te esperamos mañana a las 19:00.']] },
    vis: [
      ['agenda', 'dur', [['8:00', 'Sesión 4 de 10', 'Rodrigo'], ['9:00', 'Primera sesión', 'Camila', 1], ['10:00', 'Sesión 2 de 10', 'Paula'], ['18:00', 'Evaluación', 'Diego']]],
      ['chat', 'mar', ['¿Necesito orden médica?', 'Para usar bono Fonasa o pedir reembolso, sí. Si pagas particular, no es obligatoria.']],
      ['ficha', 'ne', [['Paciente', 'Camila Soto'], ['Motivo', 'Rodilla, postoperatorio'], ['Orden médica', 'Sí'], ['Hora', 'Miércoles, 18:00']]],
      ['aviso', '', ['Una persona te necesita', 'Rodrigo pregunta si puede volver a correr. Quedó anotado para que le respondas tú.']]
    ]
  },
  'chatbot-ia-para-psicologos': {
    fono: { hora: '23:12', nombre: 'Brújula', canal: 'WhatsApp', ini: 'BR', msgs: [['h', 'Hoy, 23:10'], ['y', 'Hola, ¿hacen terapia de pareja?'], ['b', 'Hola, soy la asistente de IA del centro. Sí, la sesión dura 60 minutos y cuesta $45.000.'], ['b', 'La primera es de evaluación y tiene el mismo valor. ¿Te busco una hora?'], ['y', 'Sí, en la tarde'], ['b', 'Hay hora el lunes a las 19:00 o el miércoles a las 20:00.'], ['y', 'El lunes'], ['b', 'Listo, quedó para el lunes a las 19:00.']] },
    vis: [
      ['chat', 'mar', ['¿Tienen sesiones online?', 'Sí, por videollamada. La sesión dura 50 minutos y cuesta $35.000.']],
      ['agenda', 'dur', [['17:00', 'Sesión', 'P. R.'], ['18:00', 'Sesión online', 'A. V.'], ['19:00', 'Primera sesión', 'C. S.', 1], ['20:00', 'Sesión', 'D. M.']]],
      ['chat', 'ne', ['¿Tengo que contar por qué voy?', 'No. Para agendar basta con tu nombre y un teléfono. Lo demás lo conversas en la sesión.']],
      ['aviso', '', ['Una persona te necesita', 'Alguien pregunta qué tipo de terapia le conviene. Quedó anotado para que respondas tú.']]
    ]
  },
  'chatbot-ia-para-spa-y-masajes': {
    fono: { hora: '22:33', nombre: 'Spa Agua Tibia', canal: 'Instagram', ini: 'AT', cls: 'ig', msgs: [['h', 'Hoy, 22:31'], ['y', 'Hola! tienen masaje en pareja?'], ['b', 'Hola, soy la asistente de IA del spa. Sí, en dos camillas y la misma sala.'], ['b', 'Dura 60 minutos y cuesta $60.000. ¿Para qué día?'], ['y', 'El domingo'], ['b', 'El domingo hay a las 12:00 y a las 17:30.'], ['y', '17:30, es un regalo'], ['b', 'Listo, los esperamos el domingo a las 17:30.']] },
    vis: [
      ['chat', 'mar', ['¿Cuánto dura el de piedras calientes?', 'Dura 75 minutos y cuesta $40.000. Atendemos de martes a domingo, de 11:00 a 21:00.']],
      ['agenda', 'dur', [['11:00', 'Facial hidratante', 'Paula'], ['12:30', 'Masaje en pareja', 'Diego'], ['16:00', 'Descontracturante', 'Camila', 1], ['18:00', 'Relajación', 'Antonia']]],
      ['chat', 'ne', ['¿Tienen gift cards?', 'Sí, de cualquier servicio. Se envían el mismo día y duran 6 meses.']],
      ['aviso', '', ['Una persona te necesita', 'Isidora quiere reservar para un grupo de ocho. Quedó anotado su teléfono.']]
    ]
  },
  'chatbot-ia-para-nutricionistas': {
    fono: { hora: '21:24', nombre: 'Raíz', canal: 'Instagram', ini: 'RZ', cls: 'ig', msgs: [['h', 'Hoy, 21:22'], ['y', 'Hola! cuánto sale la primera consulta?'], ['b', 'Hola, soy la asistente de IA de la consulta. La primera consulta cuesta $35.000 e incluye bioimpedancia.'], ['b', 'Dura 60 minutos y también puede ser online. ¿Te busco una hora?'], ['y', 'Sí, el sábado'], ['b', 'El sábado hay a las 9:00 y a las 11:00.'], ['y', 'A las 11'], ['b', 'Listo, te esperamos el sábado a las 11:00.']] },
    vis: [
      ['agenda', 'dur', [['9:00', 'Control', 'Paula'], ['10:00', 'Control online', 'Diego'], ['11:00', 'Primera consulta', 'Camila', 1], ['12:00', 'Control', 'Antonia']]],
      ['chat', 'mar', ['¿Tienen planes de controles?', 'Sí, el plan de 3 controles cuesta $65.000. Cada control dura 40 minutos.']],
      ['ficha', 'ne', [['Paciente', 'Camila Soto'], ['Motivo', 'Nutrición deportiva'], ['Modalidad', 'Presencial'], ['Hora', 'Sábado, 11:00']]],
      ['aviso', '', ['Una persona te necesita', 'Diego pregunta qué puede comer con su diabetes. Quedó anotado para que le respondas tú.']]
    ]
  },
  'chatbot-ia-para-podologos': {
    fono: { hora: '20:58', nombre: 'Paso Firme', canal: 'WhatsApp', ini: 'PF', msgs: [['h', 'Hoy, 20:56'], ['y', '¿Atienden a domicilio? Es para mi mamá'], ['b', 'Hola, soy la asistente de IA de la podología. Sí, en Providencia, Ñuñoa y Las Condes.'], ['b', 'La atención a domicilio cuesta $25.000. ¿Qué día les acomoda?'], ['y', 'El jueves en la mañana'], ['b', 'El jueves hay a las 9:00 y a las 11:30.'], ['y', 'A las 9'], ['b', 'Listo, quedó agendada el jueves a las 9:00.']] },
    vis: [
      ['agenda', 'dur', [['9:00', 'Domicilio, Ñuñoa', 'Rosa', 1], ['10:30', 'Uña encarnada', 'Diego'], ['12:00', 'Atención completa', 'Paula'], ['16:00', 'Pie diabético', 'Jorge']]],
      ['chat', 'mar', ['¿Cuánto sale la atención completa?', 'Cuesta $18.000 y dura 45 minutos. Incluye corte de uñas y durezas.']],
      ['ficha', 'ne', [['Paciente', 'Rosa Muñoz'], ['Atención', 'A domicilio'], ['Comuna', 'Ñuñoa'], ['Hora', 'Jueves, 9:00']]],
      ['aviso', '', ['Una persona te necesita', 'Jorge tiene una herida en el pie que no cicatriza. Quedó anotado su teléfono.']]
    ]
  },
  'chatbot-ia-para-fonoaudiologos-y-terapeutas': {
    fono: { hora: '21:47', nombre: 'Crecer', canal: 'WhatsApp', ini: 'CR', msgs: [['h', 'Hoy, 21:45'], ['y', 'Hola, mi hijo de 4 años habla poco, ¿lo pueden evaluar?'], ['b', 'Hola, soy la asistente de IA del centro. Sí, atendemos niños desde los 2 años.'], ['b', 'La evaluación dura 60 minutos y cuesta $30.000. ¿Te busco una hora?'], ['y', 'Sí, en la tarde'], ['b', 'Hay hora el martes a las 17:00 o el miércoles a las 18:00.'], ['y', 'El martes'], ['b', 'Listo, los esperamos el martes a las 17:00.']] },
    vis: [
      ['agenda', 'dur', [['9:00', 'Sesión de voz', 'Paula'], ['15:00', 'Integración sensorial', 'Tomás'], ['17:00', 'Evaluación', 'Benja', 1], ['18:00', 'Sesión de lenguaje', 'Sofi']]],
      ['chat', 'mar', ['¿Hacen informes para el colegio?', 'Sí, después de la evaluación. Se piden con una semana de anticipación.']],
      ['ficha', 'ne', [['Paciente', 'Benjamín, 4 años'], ['Apoderada', 'Camila Soto'], ['Motivo', 'Evaluación de lenguaje'], ['Hora', 'Martes, 17:00']]],
      ['aviso', '', ['Una persona te necesita', 'Paula pregunta si su hija necesita terapia ocupacional. Quedó anotado para que le respondas tú.']]
    ]
  },
  'chatbot-ia-para-estudios-de-pilates-y-yoga': {
    fono: { hora: '22:05', nombre: 'Equilibrio', canal: 'Instagram', ini: 'EQ', cls: 'ig', msgs: [['h', 'Hoy, 22:03'], ['y', 'Hola! tienen clase de prueba de reformer?'], ['b', 'Hola, soy la asistente de IA del estudio. Sí, la clase de prueba cuesta $8.000.'], ['b', 'Dura 50 minutos, en grupos de hasta 6 personas. ¿Para qué día?'], ['y', 'Mañana en la tarde'], ['b', 'Mañana hay a las 18:00 y a las 19:00.'], ['y', 'A las 19'], ['b', 'Listo, quedaste agendada mañana a las 19:00.']] },
    vis: [
      ['chat', 'mar', ['¿Cuánto sale el plan de 8 clases?', 'El plan mensual de 8 clases de reformer cuesta $90.000.']],
      ['agenda', 'dur', [['8:00', 'Sesión privada', 'Paula'], ['18:00', 'Clase de prueba', 'Diego'], ['19:00', 'Clase de prueba', 'Camila', 1], ['20:00', 'Sesión privada', 'Antonia']]],
      ['lista', 'ne', [['Camila', 'Clase de prueba'], ['Paula', 'Plan 8 clases'], ['Isidora', 'Yoga, clase suelta']]],
      ['aviso', '', ['Una persona te necesita', 'Antonia está embarazada y pregunta qué clase le conviene. Quedó anotado para que le respondas tú.']]
    ]
  },
  'agendar-horas-por-whatsapp': {
    fono: { hora: '23:04', nombre: 'Barbería Norte', canal: 'WhatsApp', ini: 'BN', msgs: [['h', 'Hoy, 23:02'], ['y', 'Hola, ¿tienen hora mañana para corte?'], ['b', 'Hola, soy la asistente de IA de la barbería. Mañana hay a las 11:00, 15:30 o 18:00.'], ['y', 'A las 18'], ['b', 'Perfecto. ¿A nombre de quién la dejo? Si quieres, te envío un recordatorio por correo el día antes.'], ['y', 'Tomás, sin correo'], ['b', 'Listo, Tomás. Quedaste mañana a las 18:00 para corte.']] },
    vis: [
      ['agenda', 'dur', [['11:00', 'Corte', 'Diego'], ['15:30', 'Corte y barba', 'Matías'], ['18:00', 'Corte', 'Tomás', 1], ['19:00', 'Barba', 'Nico']]],
      ['ficha', 'mar', [['Nombre', 'Tomás Pérez'], ['Servicio', 'Corte'], ['Canal', 'WhatsApp'], ['Hora', 'Mañana, 18:00']]],
      ['chat', 'ne', ['¿Tienen hora hoy a las 13:30?', 'A esa hora estamos en colación. Hoy hay a las 15:00 o a las 16:30, ¿te sirve alguna?']],
      ['aviso', '', ['Recordatorio de tu hora', 'Mañana jueves a las 11:00 tienes hora en Barbería Norte.']]
    ]
  },
  'chatbot-instagram-para-negocios': {
    fono: { hora: '22:41', nombre: 'Uñas Malva', canal: 'Instagram', ini: 'UM', cls: 'ig', msgs: [['h', 'Hoy, 22:39'], ['y', 'Hola!'], ['y', 'precio de las uñas acrílicas?'], ['b', 'Hola, soy la asistente de IA de Uñas Malva. Las acrílicas cuestan $22.000 y el retiro, $6.000.'], ['b', 'Duran unas 2 horas. ¿Te busco una hora?'], ['y', 'Sí, el viernes'], ['b', 'El viernes hay a las 10:00 y a las 16:00.'], ['y', '16:00'], ['b', 'Listo, te esperamos el viernes a las 16:00.']] },
    vis: [
      ['chat', 'mar', ['Hola! precio?', 'Hola, soy la asistente de IA del local. Las acrílicas cuestan $22.000 y el esmaltado permanente, $14.000.']],
      ['lista', 'ne', [['22:41', 'Hola'], ['22:41', 'quería consultar'], ['22:42', '¿hacen diseño en las uñas?']]],
      ['agenda', 'dur', [['10:00', 'Esmaltado permanente', 'Paula'], ['12:00', 'Acrílicas', 'Camila'], ['16:00', 'Acrílicas', 'Isidora', 1], ['18:00', 'Retiro', 'Antonia']]],
      ['humano', 'mar', ['Claro, le aviso a la dueña ahora.', 'Respondes tú. El asistente está en pausa.', 'Hola Isidora, soy Fran. Te cuento yo.']],
      ['aviso', '', ['Una persona te necesita', 'Antonia quiere cotizar uñas para un matrimonio de seis personas. Quedó anotado su mensaje.']]
    ]
  },
  'atencion-fuera-de-horario': {
    fono: { hora: '23:28', nombre: 'Kine Activa', canal: 'WhatsApp', ini: 'KA', msgs: [['h', 'Sábado, 23:26'], ['y', '¿Atienden mañana domingo?'], ['b', 'Hola, soy la asistente de IA de la consulta. Los domingos está cerrado.'], ['b', 'El lunes hay hora a las 8:00 o a las 18:30. ¿Te sirve alguna?'], ['y', 'El lunes a las 8'], ['b', '¿A nombre de quién la dejo?'], ['y', 'Javiera'], ['b', 'Listo, Javiera. Te esperamos el lunes a las 8:00.']] },
    vis: [
      ['chat', 'mar', ['¿Atienden mañana domingo?', 'Los domingos está cerrado. El lunes hay hora desde las 8:00, ¿te busco una?']],
      ['agenda', 'dur', [['8:00', 'Evaluación', 'Javiera', 1], ['9:00', 'Sesión 3 de 10', 'Diego'], ['10:00', 'Sesión 6 de 10', 'Paula'], ['18:30', 'Evaluación', 'Camila']]],
      ['aviso', 'ne', ['Una persona te necesita', 'Diego pregunta por un convenio que no está en la información. Quedó anotado su teléfono.']],
      ['lista', '', [['23:26', 'Javiera, agendó para el lunes'], ['00:12', 'Diego, consulta por convenio'], ['07:40', 'Paula, preguntó el precio']]]
    ]
  },
  'chatbot-whatsapp-para-pymes': {
    fono: { hora: '21:42', nombre: 'Lavandería Espuma', canal: 'WhatsApp', ini: 'LE', msgs: [['h', 'Hoy, 21:40'], ['y', '¿Retiran a domicilio? Tengo dos plumones'], ['b', 'Hola, soy la asistente de IA de la lavandería. Sí, el retiro en Providencia y Ñuñoa es gratis desde $20.000.'], ['b', 'Dos plumones de dos plazas son $24.000.'], ['y', '¿Pueden venir mañana?'], ['b', 'Mañana pasamos entre 10:00 y 12:00 o entre 17:00 y 19:00.'], ['y', 'En la tarde'], ['b', 'Listo, quedó el retiro para mañana en la tarde.']] },
    vis: [
      ['chat', 'mar', ['¿Hacen despacho a Ñuñoa?', 'Sí, a todo Santiago por $3.000. Si pides antes de las 12:00, llega hoy.']],
      ['voz', 'ne', ['¿Tienen hora el sábado en la mañana?', 'Sí, a las 10:00 o a las 11:30. ¿Cuál te acomoda?']],
      ['agenda', 'dur', [['10:00', 'Atención', 'Paula'], ['11:30', 'Atención', 'Camila', 1], ['12:30', 'Atención', 'Diego'], ['16:00', 'Atención', 'Antonia']]],
      ['humano', 'mar', ['Claro, le aviso al equipo ahora.', 'Respondes tú. El asistente está en pausa.', 'Hola Camila, soy Andrea. Te ayudo yo.']],
      ['aviso', '', ['Una persona te necesita', 'Diego quiere cotizar un pedido grande. Quedó anotado su mensaje y su teléfono.']]
    ]
  }
};
