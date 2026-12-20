FROM alpine:3.25 AS build
RUN apk add --no-cache nodejs npm
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build

FROM alpine:3.25
RUN apk add --no-cache nodejs \
	&& addgroup -S -g 1000 node \
	&& adduser -S -D -u 1000 -G node node
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.output ./.output
RUN mkdir /app/.data && chown node:node /app/.data
VOLUME ["/app/.data"]
USER node
EXPOSE 3000
HEALTHCHECK CMD ["node", "-e", "const port = process.env.NITRO_PORT || process.env.PORT || 3000; fetch(`http://127.0.0.1:${port}/api/health`).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["node", ".output/server/index.mjs"]