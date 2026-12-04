# Imagen del addon. Requiere `dist/` ya compilado (lo hace el workflow de CI).
FROM node:22-alpine
WORKDIR /app
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev
COPY server ./server
COPY dist ./dist
ENV NODE_ENV=production STATIC_DIR=/app/dist
EXPOSE 3000
CMD ["node", "server/index.js"]
