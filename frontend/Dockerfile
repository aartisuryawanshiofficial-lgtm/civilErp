# Civil ERP web app: production image (used by Coolify on srv-1).
# Build context: frontend/
# VITE_* values are baked into the bundle at build time, so pass them as
# build arguments (in Coolify: mark them "Build Variable").
FROM node:22-alpine AS build
WORKDIR /app
ARG VITE_API_BASE_URL
ARG VITE_ERP_HOST
ARG VITE_SITE_API_KEY=
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_ERP_HOST=$VITE_ERP_HOST \
    VITE_SITE_API_KEY=$VITE_SITE_API_KEY
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
