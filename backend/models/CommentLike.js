const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class CommentLike extends Model {
    static associate(models) {
      CommentLike.belongsTo(models.User, { foreignKey: "userId", as: "user" });
      CommentLike.belongsTo(models.Comment, { foreignKey: "commentId", as: "comment" });
    }
  }

  CommentLike.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      commentId: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: "CommentLike",
      timestamps: true
    }
  );

  return CommentLike;
};