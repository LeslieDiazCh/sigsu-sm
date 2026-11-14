# Imagen del frontend. Etapa 1 compila con Vite; etapa 2 sirve los archivos estáticos con nginx,
# que además reenvía /api al backend (mismo origen, igual que en desarrollo y en Vercel).
FROM node:24-alpine AS construccion
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construccion /app/dist /usr/share/nginx/html
EXPOSE 80
