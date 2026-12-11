# Build context: repository root. docker build -f apps/web/Dockerfile -t taxmate .
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/tax-rules/package.json packages/tax-rules/
COPY apps/web/package.json apps/web/
RUN npm ci --ignore-scripts || npm install --ignore-scripts
COPY tsconfig.base.json ./
COPY packages/tax-rules packages/tax-rules
COPY apps/web apps/web
# Optional: the feedback web app URL (docs/FEEDBACK.md). docker build --build-arg VITE_FEEDBACK_URL=...
ARG VITE_FEEDBACK_URL=""
ENV VITE_FEEDBACK_URL=$VITE_FEEDBACK_URL
RUN npm run build -w @taxmate/tax-rules && npm run build -w @taxmate/web

FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
