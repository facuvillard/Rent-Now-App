# Tasks

## 1. Base
- [x] 1.1 Corregir los re-exports rotos y declarar dependencias; verificar `npm run build` y que `npm run dev` carga la portada
- [x] 1.2 Agregar Vitest, Testing Library y MSW, reemplazar el test de ejemplo; verificar `npm test`
- [x] 1.3 Agregar TypeScript (`allowJs`) y `npm run typecheck`; verificar en verde
- [x] 1.4 Copiar `openapi.json`, generar tipos y cliente con manejo de 401 y errores; tests del cliente

## 2. Sesión
- [x] 2.1 Sesión, registro, datos extra y perfil tipados; tests
- [x] 2.2 Login con Google Identity Services y recuperación de contraseña con pantalla de nueva contraseña; tests

## 3. Reservas
- [x] 3.1 Mapa, lista, filtros y detalle de complejo y espacio sobre los modelos nuevos; tests de filtros y estado vacío
- [x] 3.2 Disponibilidad y confirmación, incluido el 409; tests
- [x] 3.3 Mis reservas con historial y cancelación; tests
- [x] 3.4 Valoraciones y notificaciones con consulta periódica; tests

## 4. Cierre
- [x] 4.1 Eliminar Firebase, alias en español, funciones de relleno y claves escritas en el código; verificar que buscar `firebase` en `src` no da resultados
- [x] 4.2 Convertir lo restante y activar `strict` sin `allowJs`; verificar `npm run typecheck`
- [x] 4.3 Pasar variables como build args en Dockerfile y compose, agregar `.env.example` y actualizar README; verificar que la imagen apunta a la URL configurada

## 5. Integración
- [x] 5.1 Recorrer contra la API real registro, búsqueda, reserva, cancelación y valoración
