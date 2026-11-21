package pe.edu.unmsm.sigsu.demo;

import java.util.List;
import java.util.Map;

/**
 * Casos de ejemplo coherentes para la demostración: cada categoría con descripciones reales de la FISI, el tipo de
 * ambiente donde ocurren, si suelen impedir el uso del ambiente y cómo se resolvieron.
 */
final class EscenariosDemo {

    /** Tipo de ambiente, deducido del nombre de la ubicación. */
    enum Lugar { AULA, LABORATORIO, SSHH, OFICINA, AUDITORIO, COMUN }

    /** Un problema concreto. claseEnCurso: lo reporta quien está dictando o recibiendo clase en ese momento. */
    record Caso(String descripcion, List<Lugar> lugares, boolean claseEnCurso) {
    }

    record Escenario(String categoria, double probabilidadImpide, int peso, List<Caso> casos, List<String> soluciones,
            List<String> comentariosTecnico, List<String> comentariosSolicitante) {
    }

    private static Caso caso(String descripcion, boolean claseEnCurso, Lugar... lugares) {
        return new Caso(descripcion, List.of(lugares), claseEnCurso);
    }

    static final List<Escenario> ESCENARIOS = List.of(
            new Escenario("Proyector y multimedia", 0.65, 14, List.of(
                    caso("El proyector no enciende y estoy en plena clase; ya revisé que esté conectado al tomacorriente.", true, Lugar.AULA),
                    caso("El proyector muestra la imagen con colores alterados y se apaga a los pocos minutos.", false, Lugar.AULA, Lugar.LABORATORIO),
                    caso("El cable HDMI del aula no da señal con ninguna laptop; no puedo proyectar la presentación de la clase.", true, Lugar.AULA),
                    caso("Los parlantes del aula no suenan y necesitamos reproducir un video para la sesión de hoy.", true, Lugar.AULA, Lugar.AUDITORIO),
                    caso("El ecran está atascado y no baja; la imagen se proyecta sobre la pizarra y no se ve.", false, Lugar.AULA),
                    caso("El control remoto del proyector no funciona y no se puede cambiar la fuente de entrada.", false, Lugar.AULA, Lugar.LABORATORIO)),
                    List.of("Se reemplazó el cable HDMI dañado y se probó la proyección con la laptop del docente.",
                            "Se cambió la lámpara del proyector y se calibró la imagen; funciona correctamente.",
                            "Se reinició el proyector, se limpió el filtro de aire y se ajustó la fuente de entrada. Quedó probado con el docente.",
                            "Se reconectó el amplificador de los parlantes y se verificó el audio en todo el ambiente.",
                            "Se destrabó el mecanismo del ecran y se lubricó el rodillo."),
                    List.of("Voy en camino con un cable HDMI de repuesto, llego en 10 minutos.",
                            "Estoy revisando el proyector; parece la lámpara. Le aviso apenas termine.",
                            "¿Podría dejar el aula abierta en el receso para revisar el equipo sin interrumpir la clase?"),
                    List.of("Gracias, la clase termina a las 12; si pueden antes, mejor.", "Ya funciona, muchas gracias por la rapidez.")),
            new Escenario("Equipos de cómputo", 0.4, 13, List.of(
                    caso("La PC 12 del laboratorio no enciende; los estudiantes de esa fila no pueden hacer la práctica.", true, Lugar.LABORATORIO),
                    caso("Tres computadoras del laboratorio están muy lentas y se congelan al abrir el IDE.", false, Lugar.LABORATORIO),
                    caso("El monitor de la PC del docente parpadea y se apaga cada pocos minutos.", true, Lugar.LABORATORIO, Lugar.AULA),
                    caso("El teclado y el mouse de la estación 5 no responden aunque están conectados.", false, Lugar.LABORATORIO),
                    caso("La impresora de la oficina no imprime y muestra error de papel aunque tiene hojas.", false, Lugar.OFICINA),
                    caso("La PC de atención al público se reinicia sola varias veces al día.", false, Lugar.OFICINA)),
                    List.of("Se reemplazó la fuente de poder de la PC y se verificó el arranque.",
                            "Se liberó espacio en disco, se actualizaron los controladores y se reinstaló el IDE.",
                            "Se cambió el cable de video del monitor; funciona sin cortes.",
                            "Se reemplazaron el teclado y el mouse por unos nuevos del almacén.",
                            "Se retiró el papel atascado, se limpió el rodillo y se imprimió una página de prueba."),
                    List.of("Llevo una fuente de reemplazo; necesito 20 minutos con el equipo.",
                            "Voy a dejar el equipo en observación hasta mañana para ver si se repite el reinicio."),
                    List.of("¿Me avisan cuando quede lista? Tenemos práctica calificada el jueves.", "Gracias, ya pude trabajar.")),
            new Escenario("Red e Internet", 0.55, 11, List.of(
                    caso("No hay conexión a Internet en el laboratorio; ninguna PC navega y tenemos evaluación en línea.", true, Lugar.LABORATORIO),
                    caso("El Wi-Fi del aula se cae cada cinco minutos y no permite trabajar en la plataforma del curso.", true, Lugar.AULA),
                    caso("El punto de red de la mesa del docente no funciona.", false, Lugar.AULA, Lugar.LABORATORIO),
                    caso("La conexión en la oficina está muy lenta desde ayer; las páginas tardan varios minutos en cargar.", false, Lugar.OFICINA)),
                    List.of("Se reinició el switch del piso y se reconfiguró el puerto; la conexión quedó restablecida.",
                            "Se reemplazó el access point defectuoso; la señal es estable en toda el aula.",
                            "Se volvió a ponchar el cable del punto de red y se probó la conexión.",
                            "Se corrigió un bucle de red en el switch de la oficina; la velocidad volvió a la normalidad."),
                    List.of("Estoy en el cuarto de comunicaciones revisando el switch del piso.",
                            "Detectamos una falla del proveedor en el pabellón; se está coordinando."),
                    List.of("Pudimos rendir la evaluación, gracias.", "Sigue cayéndose de rato en rato.")),
            new Escenario("Electricidad e iluminación", 0.35, 9, List.of(
                    caso("No hay luz en el aula y los tomacorrientes no tienen energía; no se puede dictar la clase.", true, Lugar.AULA),
                    caso("Dos fluorescentes del fondo parpadean y molestan durante la clase.", false, Lugar.AULA, Lugar.LABORATORIO),
                    caso("El tomacorriente junto a la pizarra echa chispas al conectar el proyector.", false, Lugar.AULA),
                    caso("Se fue la luz en la mitad del laboratorio; parece que saltó la llave térmica.", true, Lugar.LABORATORIO)),
                    List.of("Se reemplazaron los fluorescentes y el arrancador.",
                            "Se cambió el tomacorriente dañado y se revisó el cableado del circuito.",
                            "Se rearmó la llave térmica y se redistribuyó la carga del circuito para evitar sobrecargas."),
                    List.of("Por seguridad no conecten nada en ese tomacorriente hasta que lo revise.",
                            "Voy con el electricista de turno."),
                    List.of("Gracias, ya hay luz.", "La clase es a las 6 p. m., ¿llegarán antes?")),
            new Escenario("Agua y gasfitería", 0.3, 8, List.of(
                    caso("Hay una fuga de agua en el lavadero que está mojando todo el piso.", false, Lugar.SSHH),
                    caso("El inodoro del fondo está atorado y rebalsa.", false, Lugar.SSHH),
                    caso("No sale agua de los caños de los servicios higiénicos desde la mañana.", false, Lugar.SSHH)),
                    List.of("Se cambió la llave del lavadero y se secó la zona.",
                            "Se desatoró el inodoro y se revisó la tubería de desagüe.",
                            "Se abrió la válvula de paso que había quedado cerrada tras un mantenimiento; el servicio quedó normal."),
                    List.of("Se colocó un cartel de \"fuera de servicio\" mientras llega el gasfitero."),
                    List.of("Gracias por la atención.")),
            new Escenario("Infraestructura de ambientes", 0.1, 6, List.of(
                    caso("El techo del aula tiene una filtración que gotea sobre las carpetas cuando llueve.", false, Lugar.AULA, Lugar.LABORATORIO),
                    caso("Una ventana tiene el vidrio rajado y puede caerse.", false, Lugar.AULA, Lugar.OFICINA),
                    caso("Hay una rajadura en la pared junto a la puerta que se está agrandando.", false, Lugar.AULA, Lugar.OFICINA)),
                    List.of("Se selló la filtración con impermeabilizante y se cambió la plancha dañada.",
                            "Se reemplazó el vidrio rajado.",
                            "Se evaluó la rajadura (no es estructural) y se resanó la pared."),
                    List.of("Se programó el trabajo para el sábado para no interrumpir las clases."),
                    List.of("Perfecto, gracias.")),
            new Escenario("Mobiliario y carpintería", 0.0, 7, List.of(
                    caso("Cinco carpetas tienen el tablero suelto y pueden causar un accidente.", false, Lugar.AULA),
                    caso("La puerta del aula no cierra y la cerradura está trabada.", false, Lugar.AULA, Lugar.LABORATORIO, Lugar.OFICINA),
                    caso("La pizarra acrílica está floja y se inclina al escribir.", false, Lugar.AULA)),
                    List.of("Se ajustaron los tableros y se reemplazaron los pernos.",
                            "Se cambió la cerradura y se calibró la bisagra de la puerta.",
                            "Se fijó la pizarra a la pared con nuevos anclajes."),
                    List.of("Necesito que el aula esté libre una hora; ¿qué horario le conviene?"),
                    List.of("Puede ser el miércoles de 1 a 2 p. m.")),
            new Escenario("Limpieza", 0.0, 6, List.of(
                    caso("Se necesita limpieza del auditorio después del evento de ayer.", false, Lugar.AUDITORIO),
                    caso("Los servicios higiénicos no tienen papel ni jabón desde la mañana.", false, Lugar.SSHH),
                    caso("El aula quedó con restos de comida y basura después de la actividad del tercio.", false, Lugar.AULA)),
                    List.of("Se realizó la limpieza completa del ambiente.",
                            "Se repuso papel y jabón y se reforzó la frecuencia de revisión.",
                            "Se recogieron los residuos y se colocó un tacho adicional."),
                    List.of("El personal de limpieza pasará en el siguiente turno."),
                    List.of("Gracias.")),
            new Escenario("Seguridad", 0.0, 4, List.of(
                    caso("Dejé olvidada mi laptop en el laboratorio y ya no está; solicito revisar las cámaras.", false, Lugar.LABORATORIO),
                    caso("Hay personas ajenas a la facultad ingresando al laboratorio sin control.", false, Lugar.LABORATORIO),
                    caso("La puerta de emergencia del pasillo está bloqueada con muebles.", false, Lugar.COMUN, Lugar.AULA)),
                    List.of("Se revisaron las cámaras con el área de seguridad y la laptop se encontró en objetos perdidos.",
                            "Se reforzó el control de acceso con un vigilante en horario de clases.",
                            "Se retiraron los muebles y se señalizó la ruta de evacuación."),
                    List.of("Coordinamos con el vigilante del pabellón para revisar las grabaciones."),
                    List.of("Muchas gracias, ya la recuperé.")),
            new Escenario("Cuentas y accesos", 0.0, 6, List.of(
                    caso("No puedo ingresar a mi correo institucional; no me llega el código de verificación.", false, Lugar.OFICINA),
                    caso("Mi usuario del SUM está bloqueado y necesito ver mis notas.", false, Lugar.OFICINA),
                    caso("Necesito acceso a la intranet docente para registrar las notas del parcial.", false, Lugar.OFICINA)),
                    List.of("Se restableció la verificación en dos pasos y se confirmó el acceso con el usuario.",
                            "Se desbloqueó la cuenta y se generó una contraseña temporal.",
                            "Se habilitó el perfil docente en la intranet."),
                    List.of("¿Me confirma su código de estudiante para validar la cuenta?"),
                    List.of("Ya pude ingresar, gracias.")),
            new Escenario("Reserva de ambientes", 0.0, 5, List.of(
                    caso("Solicito el auditorio para la charla de la escuela profesional el próximo viernes de 4 a 6 p. m.", false, Lugar.AUDITORIO),
                    caso("Necesito reservar el laboratorio para un taller de programación el sábado por la mañana.", false, Lugar.LABORATORIO)),
                    List.of("Reserva confirmada: el ambiente estará abierto y con el proyector listo a la hora indicada.",
                            "Reserva registrada; el personal de servicios abrirá el ambiente 15 minutos antes."),
                    List.of("¿Cuántos asistentes espera? Lo necesito para coordinar las sillas."),
                    List.of("Alrededor de 80 personas.")),
            new Escenario("Trámites y constancias", 0.0, 6, List.of(
                    caso("Solicito una constancia de estudios para postular a una beca; la necesito esta semana.", false, Lugar.OFICINA),
                    caso("Necesito el certificado de notas del ciclo pasado para mi traslado.", false, Lugar.OFICINA)),
                    List.of("La constancia está lista; puede recogerla en la Unidad de Matrícula con su DNI.",
                            "Se emitió el certificado y se envió a su correo institucional."),
                    List.of("Falta el pago del derecho de trámite; adjunte el voucher para continuar."),
                    List.of("Ya adjunté el voucher.")),
            new Escenario("Consulta administrativa", 0.0, 5, List.of(
                    caso("¿Cuáles son los requisitos y plazos para la reincorporación del próximo ciclo?", false, Lugar.OFICINA),
                    caso("¿Hasta qué fecha se puede hacer la rectificación de matrícula?", false, Lugar.OFICINA)),
                    List.of("Se respondió con los requisitos y el cronograma oficial publicado por la facultad.",
                            "La rectificación es hasta el viernes de la segunda semana de clases; se indicó el procedimiento."),
                    List.of(),
                    List.of("Gracias por la información.")));

    /** Comentarios internos (solo personal) que dan contexto a la gestión. */
    static final List<String> INTERNOS = List.of(
            "Se necesita un repuesto; ya lo pedí a almacén.",
            "Es la segunda vez en la semana en este ambiente; revisar la instalación completa.",
            "Prioricen esta: hay clase en ese ambiente toda la tarde.",
            "El repuesto llega mañana a primera hora.");

    /** Motivos de calificación baja (obligatorios con 2 estrellas o menos). */
    static final List<String> QUEJAS = List.of(
            "Tardaron más de lo indicado y tuve que volver a llamar.",
            "Lo arreglaron, pero nadie me avisó cuándo vendrían.",
            "El problema volvió a aparecer al día siguiente.");

    static final List<String> MOTIVOS_RECHAZO = List.of(
            "El problema volvió a aparecer al día siguiente; sigue fallando igual.",
            "Funcionó un rato, pero hoy en la mañana volvió a fallar.");

    static final List<String> IMPROCEDENTES = List.of(
            "El ambiente ya está reservado para esa fecha por la dirección de escuela; elija otro horario.",
            "Este trámite se realiza directamente en la plataforma de la universidad; se indicó el enlace al solicitante.");

    static final Map<Lugar, List<String>> PISTAS = Map.of(
            Lugar.AULA, List.of("aula"),
            Lugar.LABORATORIO, List.of("laboratorio"),
            Lugar.SSHH, List.of("servicios higiénicos"),
            Lugar.OFICINA, List.of("unidad", "decanato", "escuela", "unayoe", "biblioteca"),
            Lugar.AUDITORIO, List.of("auditorio", "salón del tercio"),
            Lugar.COMUN, List.of("cancha", "entrenamiento"));

    private EscenariosDemo() {
    }
}
