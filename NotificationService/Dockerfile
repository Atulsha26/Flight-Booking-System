FROM node:18

WORKDIR /developer/Notification-Service



COPY . .

RUN npm ci


ENV PORT=3002


EXPOSE 3002

CMD ["sh", "-c", "cd src && npx sequelize db:migrate && cd .. && npm run dev"]
