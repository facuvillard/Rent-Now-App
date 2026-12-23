# client-booking Specification

## Purpose

Permite al deportista encontrar un complejo, reservar un turno y seguirlo.

## Requirements

### Requirement: Exploración
La app SHALL mostrar complejos en mapa y lista con filtros, fotos, espacios y valoraciones.

#### Scenario: Exploración
- **WHEN** una búsqueda no tiene resultados
- **THEN** muestra un estado vacío

### Requirement: Reserva
La app SHALL mostrar turnos libres por fecha y duración y confirmar con el importe que devuelve la API.

#### Scenario: Reserva
- **WHEN** el turno se ocupó antes de confirmar
- **THEN** avisa y actualiza la disponibilidad

### Requirement: Mis reservas
La app SHALL mostrar estado e historial reales y permitir cancelar dentro del plazo del complejo.

#### Scenario: Mis reservas
- **WHEN** la API rechaza la cancelación
- **THEN** muestra el motivo y el estado no cambia

### Requirement: Valoración y avisos
La app SHALL permitir valorar una reserva finalizada y mostrar notificaciones actualizadas sin recargar.

#### Scenario: Valoración y avisos
- **WHEN** el dueño confirma una reserva con la app abierta
- **THEN** el aviso aparece en menos de un minuto
