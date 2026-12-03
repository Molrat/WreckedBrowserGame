# The Polygoniac relay. Build context: the repo root (docker build -f server/Dockerfile .).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run relay:build

FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/server/dist ./server/dist
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "server/dist/relay.mjs"]
