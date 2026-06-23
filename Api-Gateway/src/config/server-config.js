const dotenv = require('dotenv');

dotenv.config();

module.exports = {
    PORT: process.env.PORT,
    SECRET_KEY: process.env.SECRET_KEY,
    FLIGHT_SERVICE_URL: process.env.FLIGHT_SERVICE_URL,
   BOOKING_SERVICE_URL: process.env.BOOKING_SERVICE_URL
}