FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG API_URL
RUN sed -i "s|http://localhost:8080/api|$API_URL|g" src/environments/environment.prod.ts
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/FE/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
