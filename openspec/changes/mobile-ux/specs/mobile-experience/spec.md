## ADDED Requirements

### Requirement: Elegir día
La página del complejo SHALL ofrecer los próximos 14 días en una tira y permitir elegir cualquier otra fecha futura.

#### Scenario: Mañana
- **WHEN** toca "Mañana"
- **THEN** ve los horarios libres de ese día y la fecha queda en la dirección de la página

#### Scenario: Fecha lejana
- **WHEN** elige "Otra fecha"
- **THEN** ve los horarios de la fecha elegida

### Requirement: Horarios agrupados
La página SHALL agrupar los horarios libres de cada cancha en Mañana, Tarde y Noche y omitir los grupos vacíos.

#### Scenario: Solo de noche
- **WHEN** una cancha solo tiene turnos desde las 19
- **THEN** muestra únicamente "Noche"

#### Scenario: Después de medianoche
- **WHEN** un turno del día empieza pasada la medianoche
- **THEN** aparece en "Noche", al final

### Requirement: Uso en el teléfono
La web SHALL mostrarse en una columna a 360 px sin desplazamiento horizontal de la página, con controles de al menos 44 px y la confirmación anclada abajo.

#### Scenario: Confirmar
- **WHEN** toca un horario en el teléfono
- **THEN** la confirmación aparece desde abajo con el botón a todo el ancho

### Requirement: Complejos reconocibles
Cada complejo de la lista SHALL mostrar su foto o, si no tiene, una imagen del deporte, junto con nombre, dirección y deportes.

#### Scenario: Sin foto
- **WHEN** un complejo no tiene fotos
- **THEN** la tarjeta muestra la imagen de uno de sus deportes

### Requirement: Identidad común
La web SHALL usar la misma paleta y tipografía que el panel, y SHALL NOT mostrar texto amarillo sobre fondo claro.

#### Scenario: Enlaces
- **WHEN** hay un enlace o botón de texto sobre fondo claro
- **THEN** se ve en color oscuro
