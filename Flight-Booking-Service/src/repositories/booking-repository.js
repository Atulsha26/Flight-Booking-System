const { StatusCodes } = require('http-status-codes');
const { Booking, PassengerDetails } = require('../models');
const CrudRepository = require('./crud-repository');
const { Op } = require('sequelize');
const AppError = require('../utils/errors/app-error');
const { ENUMS } = require('../utils/common');
const { CANCELLED, BOOKED } = ENUMS.Booking_Status;

class BookingRepository extends CrudRepository {
  constructor() {
    super(Booking);
  }

  async createBooking(data, transaction) {
    return await Booking.create(data, { transaction });
  }

  async getBookingById(bookingId) {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        {
          model: PassengerDetails,
          attributes: ['name', 'age', 'gender'],
        },
      ],
    });

    if (!booking) {
      throw new AppError('Booking not found', StatusCodes.NOT_FOUND);
    }
    return booking;
  }

  async getAllBookingsByUser(userId) {
    const bookings = await Booking.findAll({
      where: { userId },
      include: [
        {
          model: PassengerDetails,
          attributes: ['name', 'age', 'gender'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return bookings;
  }

  async cancleOldBookings(timestamp) {
    const response = await this.model.update(
      { status: CANCELLED },
      {
        where: {
          [Op.and]: [
            { createdAt: { [Op.lt]: timestamp } },
            { status: { [Op.ne]: BOOKED } },
            { status: { [Op.ne]: CANCELLED } },
          ],
        },
        returning: true,
      }
    );
    return response;
  }
}

module.exports = BookingRepository;
