## ADDED Requirements

### Requirement: Map of complexes
The web SHALL offer a map view of the filtered complexes that have a location, without requiring a session.

#### Scenario: Open from the map
- **WHEN** a visitor taps a pin and then its name
- **THEN** that complex page opens

#### Scenario: Complexes without location
- **WHEN** some filtered complexes have no location
- **THEN** the map says how many are only in the list

### Requirement: Open map link
The complex page SHALL link to OpenStreetMap at the saved location, or to an address search when there is none.

#### Scenario: With location
- **WHEN** the visitor follows "Ver en el mapa"
- **THEN** OpenStreetMap opens with a marker on the complex

### Requirement: No Google requests
The web SHALL NOT load fonts, scripts or maps from Google, or link to Google Maps.

#### Scenario: Page load
- **WHEN** any screen loads
- **THEN** no request goes to a Google domain
