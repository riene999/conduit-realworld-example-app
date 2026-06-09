const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CommentLike extends Model {
    static associate(models) {
      this.belongsTo(models.User, { foreignKey: "userId" });
      this.belongsTo(models.Comment, { foreignKey: "commentId" });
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
      tableName: "CommentLikes",
      timestamps: true
    }
  );

  return CommentLike;
};