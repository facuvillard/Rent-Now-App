# client-session Specification

## Purpose

Permite al deportista registrarse, ingresar y mantener su perfil desde la app.

## Requirements

### Requirement: Acceso
La app SHALL permitir ingresar con email y contraseña o con Google, y registrar todos los datos del perfil.

#### Scenario: Acceso
- **WHEN** alguien nuevo entra con Google
- **THEN** completa los datos faltantes y quedan guardados en el servidor

### Requirement: Recuperación real
La app SHALL solicitar y completar el restablecimiento de contraseña, informando errores reales.

#### Scenario: Recuperación real
- **WHEN** la API no responde
- **THEN** muestra un error y no un mensaje de éxito

### Requirement: Sesión vencida
La app SHALL cerrar la sesión y volver al login ante un token inválido.

#### Scenario: Sesión vencida
- **WHEN** la API responde 401
- **THEN** se muestra el login y luego vuelve a la pantalla pedida
