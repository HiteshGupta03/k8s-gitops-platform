FROM node:24-alpine

ENV NODE_ENV=production
ENV PORT=5003

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node app.js server.js ./
COPY --chown=node:node src ./src

USER node

EXPOSE 5003

CMD ["node", "server.js"]
