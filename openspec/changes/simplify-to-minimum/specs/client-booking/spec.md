## MODIFIED Requirements

### Requirement: Exploración
La app SHALL mostrar, sin exigir sesión, la lista de complejos con filtro por ciudad y deporte, y cada complejo con su dirección y canchas.

#### Scenario: Exploración
- **WHEN** entra sin sesión
- **THEN** ve la lista y los horarios

### Requirement: Reserva
La app SHALL mostrar los turnos libres por cancha y fecha y confirmar con el importe que devuelve la API.

#### Scenario: Reserva
- **WHEN** elige un turno y confirma
- **THEN** se le pide ingresar y vuelve a ese complejo

### Requirement: Mis reservas
La app SHALL mostrar las reservas propias, confirmadas o canceladas, y permitir cancelar hasta 2 horas antes.

#### Scenario: Mis reservas
- **WHEN** faltan menos de 2 horas
- **THEN** no se ofrece cancelar

## REMOVED Requirements

### Requirement: Valoración y avisos
**Reason**: Se saca para dejar solo lo necesario para reservar y ver la agenda.
**Migration**: Los avisos llegan por correo.

