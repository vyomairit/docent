# syntax=docker/dockerfile:1
FROM node:26-alpine AS build
WORKDIR /ui
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine
COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 8080;
    root /usr/share/nginx/html;

    location / {
        try_files $uri /index.html;
    }

    # Buffering is off so streamed agent progress reaches the browser at once
    location /api/ {
        proxy_pass http://api:8000;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }
}
EOF
COPY --from=build /ui/dist /usr/share/nginx/html
EXPOSE 8080
