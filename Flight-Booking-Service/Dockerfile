FROM node:18

WORKDIR /developer/Flight-Booking-Service


COPY . .

RUN npm ci

ENV PORT=4000

EXPOSE 4000

CMD ["sh", "-c", "cd src && npx sequelize db:migrate && cd .. && npm run dev"]
