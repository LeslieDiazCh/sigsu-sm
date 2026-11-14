// Guion de la demostración en vivo (EXP-03): lo que se dice y, entre paréntesis, dónde hacer clic.
import { join } from 'node:path'
import { guardarDocx, h1, h2, lista, p, portada, t, tabla } from './formato.mjs'

const CLAVE = 'Sanmarcos2026'

/** Paso de la demostración: lo que se dice y, entre paréntesis, lo que se hace. */
function paso(titulo, ventana, acciones) {
  const out = [h2(`${titulo} · ${ventana}`)]
  for (const [tipo, txt] of acciones) {
    out.push(
      tipo === 'hacer'
        ? p([t(`(${txt})`, { italics: true })], { parrafo: { indent: { left: 360 } } })
        : p([t('Decir: ', { bold: true }), t(txt)]),
    )
  }
  return out
}

export async function guionDemostracion(carpeta) {
  const hijos = [
    ...portada('Guion de la demostración'),
    h1('1. Preparación antes de exponer'),
    p('Cada ventana mantiene una sesión distinta: la sesión se guarda por navegador y por dirección, por eso se combinan Edge, Chrome normal, Chrome incógnito, localhost y 127.0.0.1.'),
    ...lista([
      'Encender Docker Desktop y, en la carpeta del proyecto, ejecutar: docker compose up -d',
      'En otra terminal: cd backend y luego ./mvnw spring-boot:run (esperar el mensaje "Started").',
      'En otra terminal: cd frontend y luego npm run dev.',
      `Abrir las cinco ventanas de la tabla e iniciar sesión en las ventanas 2, 3 y 4 (contraseña de todas las cuentas: ${CLAVE}).`,
      'Dejar las ventanas en el orden 1 a 5 para pasar de una a otra con Alt + Tab.',
    ], true),
    tabla(['Ventana', 'Navegador y dirección', 'Cuenta', 'Dejar abierta en'], [
      ['1', 'Edge · http://localhost:5173', 'Ninguna (se ingresa en vivo con valeria.castro@unmsm.edu.pe)', 'Pantalla de acceso'],
      ['2', 'Chrome · http://localhost:5173', 'jorge.salazar@unmsm.edu.pe (supervisor)', 'Por evaluar'],
      ['3', 'Chrome, ventana nueva · http://127.0.0.1:5173', 'ana.torres@unmsm.edu.pe (técnica)', 'Mi bandeja'],
      ['4', 'Chrome incógnito (Ctrl + Mayús + N) · http://localhost:5173', 'admin@unmsm.edu.pe (administrador)', 'Usuarios'],
      ['5', 'Edge, ventana nueva · dos pestañas', 'Ninguna', 'http://localhost:8080/swagger-ui.html y http://localhost:8025'],
    ], [10, 34, 32, 24]),

    h1('2. Recorrido'),
    ...paso('Paso 1. Pantalla de acceso', 'Ventana 1', [
      ['decir', 'Esta es la pantalla de acceso. Cada persona entra con su correo institucional; quien no tiene cuenta puede crearla y debe confirmarla desde su correo.'],
      ['hacer', 'Escribir valeria.castro@unmsm.edu.pe y la contraseña; clic en "Ingresar".'],
      ['decir', 'El sistema valida las credenciales y abre el inicio que corresponde al rol, en este caso una estudiante.'],
    ]),
    ...paso('Paso 2. Registrar una solicitud', 'Ventana 1', [
      ['hacer', 'Clic en "Registrar solicitud" en el menú de la izquierda.'],
      ['decir', 'El registro se hace en tres pasos. Primero se elige qué se necesita; las categorías están agrupadas por el área que las atiende.'],
      ['hacer', 'En el grupo Soporte Informático, clic en la tarjeta "Red e Internet". Si aparece el aviso "Ya hay una solicitud abierta parecida", clic en "Es otro problema, continuar".'],
      ['hacer', 'Sede: Ciudad Universitaria · Edificio o pabellón: Facultad de Ingeniería de Sistemas e Informática · Piso: Piso 2 · Ambiente: Laboratorio 3.'],
      ['hacer', 'En "Describe el problema" escribir: El wifi del laboratorio se desconecta cada pocos minutos y no se puede dictar la clase. Marcar "Impide usar el ambiente o trabajar". Clic en "Continuar".'],
      ['decir', 'Los datos se validan en el formulario y otra vez en el servidor. Al indicar que impide usar el ambiente, la prioridad sugerida sube a Alta.'],
      ['hacer', 'Revisar el resumen y clic en "Registrar solicitud".'],
      ['decir', 'La solicitud se guardó en MySQL y recibió un código único con el formato SOL, año y número.'],
      ['hacer', 'Leer el código en voz alta y anotarlo.'],
    ]),
    ...paso('Paso 3. Consultar la solicitud', 'Ventana 1', [
      ['hacer', 'Clic en "Ver solicitud".'],
      ['decir', 'En el detalle se ven los datos, el estado Registrada y la línea de tiempo con los pasos que faltan. La solicitante sigue el avance sin tener que preguntar.'],
    ]),
    ...paso('Paso 4. Evaluar y asignar', 'Ventana 2, supervisor', [
      ['hacer', 'Pasar a la ventana 2 y presionar F5. En "Por evaluar", clic en el código anotado y luego en el botón "Evaluar y asignar".'],
      ['decir', 'El supervisor del área revisa la solicitud, confirma la prioridad y elige al técnico. Cada técnico muestra cuántas solicitudes tiene pendientes, para repartir la carga.'],
      ['hacer', 'Dejar la prioridad sugerida. En "Técnico responsable" elegir Ana Torres. Clic en "Asignar".'],
      ['decir', 'La solicitud pasó a Asignada. El servidor verifica que el paso esté permitido y que lo haga el rol correcto; además se notificó a la técnica y a la solicitante.'],
    ]),
    ...paso('Paso 5. Atender y resolver', 'Ventana 3, técnica', [
      ['hacer', 'Pasar a la ventana 3 y presionar F5. En "Mi bandeja", clic en el código anotado.'],
      ['hacer', 'Clic en "Iniciar atención".'],
      ['decir', 'La técnica indica que empezó a trabajar; el estado cambia a En atención.'],
      ['hacer', 'Clic en "Registrar solución". Escribir: Se reinició el punto de acceso y se cambió el canal del wifi del laboratorio. Clic en "Marcar como resuelta".'],
      ['decir', 'La solicitud queda Resuelta, pero todavía no se cierra: la solicitante debe confirmar que el problema se solucionó.'],
    ]),
    ...paso('Paso 6. Confirmar y cerrar', 'Ventana 1, solicitante', [
      ['hacer', 'Pasar a la ventana 1 y presionar F5. Clic en la campana de arriba a la derecha para mostrar los avisos; luego cerrarla.'],
      ['hacer', 'En el bloque "¿Se solucionó tu problema?", clic en "Sí, está solucionado". Elegir 5 estrellas y clic en "Sí, está solucionado".'],
      ['decir', 'La solicitud quedó Cerrada. La línea de tiempo muestra cada paso, quién lo hizo y cuándo: esa es la trazabilidad que se buscaba.'],
    ]),
    ...paso('Paso 7. Indicadores', 'Ventana 2, supervisor', [
      ['hacer', 'Pasar a la ventana 2. Clic en "Dashboard" en el menú. Cambiar el periodo a "7 días" y luego volver a "30 días". Pasar el mouse sobre una barra.'],
      ['decir', 'El dashboard muestra los nueve indicadores pedidos: registradas, pendientes, atendidas, vencidas, tiempo promedio, porcentaje de resueltas, por categoría, por prioridad y por responsable. Cada indicador abre las solicitudes que lo componen.'],
    ]),
    ...paso('Paso 8. Administración', 'Ventana 4, administrador', [
      ['hacer', 'Pasar a la ventana 4. Mostrar "Usuarios"; luego clic en "Categorías" y después en "Auditoría".'],
      ['decir', 'El administrador gestiona usuarios, roles, categorías, prioridades, áreas y ubicaciones, y en la auditoría queda registrada cada acción importante.'],
    ]),
    ...paso('Paso 9. API y correos', 'Ventana 5', [
      ['hacer', 'Pestaña de Swagger: desplegar el grupo de solicitudes.'],
      ['decir', 'La API REST está documentada con OpenAPI: aquí están los endpoints con sus parámetros y códigos de respuesta.'],
      ['hacer', 'Cambiar a la pestaña de Mailpit.'],
      ['decir', 'En desarrollo, los correos que envía el sistema llegan a este buzón de prueba: verificación de cuenta y avisos de cada cambio.'],
    ]),

    h1('3. Si algo falla'),
    ...lista([
      'Una vista no se actualiza: presionar F5.',
      'Una ventana pide iniciar sesión: volver a ingresar con la cuenta de la tabla.',
      'La contraseña no funciona: en la ventana 4, abrir el usuario en "Usuarios" y usar "Restablecer contraseña".',
      'El backend no responde: revisar su terminal y, si se detuvo, volver a ejecutar ./mvnw spring-boot:run.',
      'Como respaldo, el informe parcial tiene capturas de cada paso del recorrido.',
    ]),
  ]
  await guardarDocx(join(carpeta, 'EXP-03_Guion_de_demostracion.docx'), hijos)
}
