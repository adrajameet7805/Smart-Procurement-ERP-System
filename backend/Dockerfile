FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

RUN npm run build
RUN npm run db:generate

EXPOSE 5000

CMD ["npm", "run", "start"]
