# Stage 1: Build the Vite React application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy source code and config
COPY . .

# Vite incrusta estas variables en el bundle al compilar
ARG VITE_API_URL=http://localhost:8080/api
ARG VITE_MAP_TILES_URL=
ENV VITE_API_URL=$VITE_API_URL VITE_MAP_TILES_URL=$VITE_MAP_TILES_URL

# Build production bundle
RUN npm run build

# Stage 2: Production runner with Nginx
FROM nginx:alpine AS runner

# Remove default nginx HTML files
RUN rm -rf /usr/share/nginx/html/*

# Copy compiled files from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration for SPA routing & gzip
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O - http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
