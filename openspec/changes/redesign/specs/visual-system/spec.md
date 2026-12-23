## ADDED Requirements

### Requirement: Apariencia común
La web SHALL usar el tema común a los dos frontends para colores y tipografía, con una sola familia tipográfica, incluidos los mapas y los campos nativos.

#### Scenario: Misma identidad
- **WHEN** se abren las dos webs
- **THEN** comparten paleta, letra, barra superior y pantalla de ingreso

### Requirement: Precio por turno
La web SHALL mostrar el precio del turno completo de cada cancha junto a su duración.

#### Scenario: Turno de 90 minutos
- **WHEN** una cancha cuesta $1.000 por hora y su turno dura 90 minutos
- **THEN** se muestra $1.500 por 90 min

### Requirement: Filtro de deporte a un toque
La lista SHALL permitir filtrar por deporte con un toque y SHALL ofrecer el filtro de ciudad solo cuando hay más de una.

#### Scenario: Elegir un deporte
- **WHEN** el visitante toca un deporte
- **THEN** solo ve complejos que lo ofrecen
