# Rent Now - Web de clientes (rent-now-client-web)

Web para reservar canchas: lista de complejos con filtro por ciudad y deporte, horarios libres por cancha, confirmación
y "Mis reservas" (cancelar hasta 2 horas antes). El catálogo se ve sin cuenta; se pide ingresar al confirmar.

React 18, TypeScript, Vite, Material UI, openapi-fetch, Vitest.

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

## ⚙️ Variables de entorno

| Variable | Uso |
| :--- | :--- |
| `VITE_API_URL` | URL de la API, con `/api` (se incrusta al compilar) |
| `VITE_MAP_TILES_URL` | Teselas del mapa; por defecto, OpenStreetMap ([solo poco tráfico](https://operations.osmfoundation.org/policies/tiles/)) |
| `PORT` | Puerto publicado por Docker (`3001`) |

La API debe permitir el origen de la app en `CORS_ORIGINS`, y su `CLIENT_APP_URL` se usa en el enlace de recuperación de contraseña.
