FROM node:18


WORKDIR /developer/Flight-Service


COPY . .

RUN npm ci


ENV PORT=3000


EXPOSE 3000


CMD ["sh", "-c", "cd src && npx sequelize db:migrate && cd .. && npm run dev"]
