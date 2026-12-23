# Rent Now - Aplicación Web Cliente (rent-now-client-web)

> Aplicación web responsive (Mobile-First / PWA-ready) de **Rent Now** diseñada para que deportistas y clientes puedan descubrir complejos deportivos, explorar canchas en un mapa interactivo con geolocalización, consultar disponibilidad en tiempo real, reservar turnos y calificar sus experiencias.

---

## 📋 Tabla de Contenidos
- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Ejecución Local](#-instalación-y-ejecución-local)
- [Ejecución con Docker](#-ejecución-con-docker)
- [Variables de Entorno y Configuración](#-variables-de-entorno-y-configuración)
- [Estructura del Repositorio](#-estructura-del-repositorio)
- [Flujo de Reserva del Usuario](#-flujo-de-reserva-del-usuario)

---

## ✨ Características Principales

### 🏟️ Descubrimiento de Complejos Deportivos
- **Mapa Interactivo con Geolocalización**: Detecta la posición actual del usuario mediante HTML5 Geolocation y busca complejos deportivos en un radio configurable a través de la API.
- **Filtros Avanzados**: Búsqueda por deporte (Fútbol, Pádel, Básquet, Tenis, etc.) y selector dinámico de Provincia y Ciudad con autocompletado conectado a la API de datos geoespaciales de Argentina.
- **Tarjetas de Complejo con Valoraciones**: Muestra imágenes de portada, tipos de cancha disponibles, dirección y puntuación promedio de usuarios de la comunidad.

### 📅 Reserva y Disponibilidad en Tiempo Real
- **Configuración Dinámica de Turno**: Selección de tipo de cancha, fecha y duración (1h, 1:30h, 2h).
- **Selector de Franjas Horarias**: Carrusel horizontal interactivo que muestra horarios libres vs no disponibles en tiempo real.
- **Detalle de Canchas**: Ficha técnica con tipo de superficie/piso, infraestructura (techada, iluminación, césped sintético), capacidad de jugadores y precio por hora.
- **Confirmación con Recibo Digital**: Resumen detallado con fecha, horario, total calculado, contacto del complejo y método de pago en el local.

### ⭐ Perfil, Historial y Valoraciones
- **Panel de "Mis Reservas"**: Visualización del estado del turno con badges de color (`CONFIRMADA`, `CREADA`, `CANCELADA`, `FINALIZADA`).
- **Línea de Tiempo de Estados**: Historial y auditoría de cambios de estado del turno (solicitud, confirmación, motivo de cancelación si corresponde).
- **Cancelación Segura**: Opción de cancelación dentro del plazo que define cada complejo.
- **Calificación y Reseñas**: Sistema de estrellas (1 a 5) y comentarios para canchas y complejos utilizados.
- **Centro de Notificaciones**: Avisos consultados cada 30 segundos sobre turnos confirmados, cancelados o finalizados listos para valorar.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Versión |
| :--- | :--- | :--- |
| **Framework UI** | React | `^18.3.1` |
| **Lenguaje** | TypeScript (estricto) | `^5` |
| **Cliente de API** | openapi-typescript + openapi-fetch | |
| **Tests** | Vitest, Testing Library, MSW | |
| **Build Tooling** | Vite | `^5.4.3` |
| **Biblioteca de Componentes** | Material UI (MUI) | `^5.16.7` |
| **Motor de Estilos** | Emotion | `^11.13.3` |
| **Ruteo SPA** | React Router DOM | `^6.26.2` |
| **Backend REST API** | Java 21 + Spring Boot 3.3 | `3.3.3` |
| **Base de Datos** | PostgreSQL (Docker) | `16-alpine` |
| **Autenticación** | Spring Security + JWT Stateless | `0.12.6` |
| **Mapas & Geocodificación** | `@react-google-maps/api` | `^2.19.3` |
| **Formularios** | Formik | `^2.4.6` |
| **Manejo de Fechas** | Moment.js | `^2.30.1` |
| **Alertas & Modales** | SweetAlert2 | `^11.14.0` |
| **Contenedorización** | Docker (Multi-stage) + Nginx Alpine | `Node 20` / `Nginx Alpine` |


---

## 🚀 Instalación y Ejecución Local

La app necesita [rent-now-api](https://github.com/facuvillard/rent-now-api) levantada.

### 1. Clonar el repositorio:
```bash
git clone https://github.com/facuvillard/rent-now-client-web.git
cd rent-now-client-web
cp .env.example .env
```

### 2. Instalar dependencias:
```bash
npm install
```

### 3. Iniciar el servidor de desarrollo:
```bash
npm run dev
```
La aplicación estará disponible en: **`http://localhost:5174`** (o el puerto asignado por Vite con recarga instantánea HMR).

### Tests, tipos y contrato
```bash
npm test
npm run typecheck
npm run api:sync   # copia openapi.json de ../rent-now-api y regenera los tipos
```

### 4. Compilar para producción:
```bash
npm run build
```
Genera los bundles estáticos optimizados con chunk splitting en el directorio `dist/`.

---

## 🐳 Ejecución con Docker

El proyecto cuenta con un `Dockerfile` multi-stage optimizado que compila la aplicación en un contenedor de Node 20 y sirve los artefactos estáticos con Nginx Alpine con compresión gzip y fallback para Single Page Application.

### Ejecutar con Docker Compose:
```bash
docker compose up --build -d
```

- **URL de Producción:** **`http://localhost:3001`**
- **Healthcheck:** `http://localhost:3001/health`

### Detener el contenedor:
```bash
docker compose down
```

### Compilar y correr solo con Docker CLI:
```bash
# Construir la imagen
docker build -t rentnow-app:latest .

# Ejecutar el contenedor
docker run -d --name rentnow-app-prod -p 3001:80 rentnow-app:latest
```

---

## ⚙️ Variables de Entorno y Configuración

Se incrustan al compilar (en Docker son *build args*, tomados de `.env`). Cambiarlas requiere reconstruir.

| Variable | Uso |
| :--- | :--- |
| `VITE_API_URL` | URL de la API, con `/api` |
| `VITE_GOOGLE_CLIENT_ID` | Login con Google. Vacía: no se muestra el botón |
| `VITE_GOOGLE_MAPS_KEY` | Mapas. Restringirla por dominio: queda visible en el navegador |
| `VITE_ADMIN_URL` | Enlace al portal de administradores |
| `PORT` | Puerto publicado por Docker (`3001`) |

La API debe permitir el origen de la app en `CORS_ORIGINS`, y su `CLIENT_APP_URL` se usa en el enlace de recuperación de contraseña.

---

## 📂 Estructura del Repositorio

```text
openapi.json          # copia del contrato de la API
src/
├── api/              # cliente tipado (generated/ sale del contrato)
├── auth/             # sesión y rutas privadas
├── components/       # pantallas
├── constants/        # rutas, deportes, estados
├── utils/            # formato de fechas y montos
└── test/             # tests
```

---

## 🔄 Flujo de Reserva del Usuario

```mermaid
graph TD
    A[Inicio / Landing] --> B{¿Está logueado?}
    B -- No --> C[Login o Registro]
    C --> D[Explorar Complejos]
    B -- Sí --> D
    D --> E[Filtro por Deporte / Ubicación / Mapa]
    E --> F[Seleccionar Complejo Deportivo]
    F --> G[Elegir Deporte, Fecha y Duración]
    G --> H[Seleccionar Franja Horaria Disponible]
    H --> I[Elegir Cancha Disponible]
    I --> J[Confirmar Reserva con Resumen]
    J --> K[Revisión por el Complejo]
    K --> L[Turno Concretado y Calificación]
```

---

## 📄 Licencia
Este proyecto es propiedad de Rent Now. Todos los derechos reservados.
