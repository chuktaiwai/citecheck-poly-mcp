FROM node:20-alpine

WORKDIR /app

COPY package.json index.mjs LICENSE ./

RUN chown -R node:node /app

USER node

ENTRYPOINT ["node", "index.mjs"]
