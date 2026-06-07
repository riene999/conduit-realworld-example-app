'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('articles', 'status', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'published',
      validate: {
        isIn: [['draft', 'published']]
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('articles', 'status');
  }
};