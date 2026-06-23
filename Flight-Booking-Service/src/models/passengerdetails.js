'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PassengerDetails extends Model {
    static associate(models) {
      // Each passenger belongs to a booking
      PassengerDetails.belongsTo(models.Booking, {
        foreignKey: 'bookingId',
        onDelete: 'CASCADE'
      });
    }
  }

  PassengerDetails.init(
    {
      bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      age: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isEmail: true
        }
      }
    },
    {
      sequelize,
      modelName: 'PassengerDetails',
    }
  );

  return PassengerDetails;
};
