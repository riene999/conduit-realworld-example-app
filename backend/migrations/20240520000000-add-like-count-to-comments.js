'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('comments', 'likeCount', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '评论点赞总数'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('comments', 'likeCount');
  }
};