FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
RUN npx tsc --version >/dev/null 2>&1 || true
EXPOSE 4000
CMD ["npx", "tsx", "src/server.ts"]
