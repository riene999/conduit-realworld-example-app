const { Model, DataTypes } = require("sequelize");

class CommentLike extends Model {
  static associate(models) {
    CommentLike.belongsTo(models.User, {
      foreignKey: "userId",
      onDelete: "CASCADE"
    });
    CommentLike.belongsTo(models.Comment, {
      foreignKey: "commentId",
      onDelete: "CASCADE"
    });
  }
}

module.exports = (sequelize) => {
  CommentLike.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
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
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["userId", "commentId"]
        }
      ]
    }
  );
  return CommentLike;
};