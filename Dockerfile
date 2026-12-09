FROM node:24 AS test-env
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

FROM test-env AS test
CMD ["npm", "test", "--", "--watch=false"]

FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG API_URL
RUN sed -i "s|http://localhost:8599/api|$API_URL|g" src/environments/environment.prod.ts
RUN npm run build

FROM nginx:alpine
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid
USER nginx
COPY --from=build /app/dist/FE/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
