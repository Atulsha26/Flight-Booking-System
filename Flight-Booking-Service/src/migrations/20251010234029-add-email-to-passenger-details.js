'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('PassengerDetails', 'email', {
      type: Sequelize.STRING,
      allowNull: false
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('PassengerDetails', 'email');
  }
};
