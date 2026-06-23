'use strict';
const { Model } = require('sequelize');
const { ENUMS } = require('../utils/common');
const { BOOKED, CANCELLED, INITIATED, PENDING } = ENUMS.Booking_Status;

module.exports = (sequelize, DataTypes) => {
  class Booking extends Model {
    static associate(models) {
      // A booking can have multiple passengers
      Booking.hasMany(models.PassengerDetails, {
        foreignKey: 'bookingId',
        onDelete: 'CASCADE'
      });
    }
  }

  Booking.init(
    {
      flightId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM(BOOKED, CANCELLED, INITIATED, PENDING),
        defaultValue: INITIATED,
        allowNull: false
      },
      noOfSeats: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      totalCost: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: 'Booking',
    }
  );

  return Booking;
};
