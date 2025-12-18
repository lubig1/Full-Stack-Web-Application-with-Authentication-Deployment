FROM node:20-alpine

WORKDIR /app
COPY package.json .
COPY vite.config.ts tsconfig.json index.html ./
COPY src ./src

RUN npm install
EXPOSE 5173
CMD ["npm", "run", "dev"]
