"use strict";
const { Model, DataTypes } = require("sequelize");
module.exports = (sequelize) => {
  class Article extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, Tag, Comment }) {
      // define association here

      // Users
      this.belongsTo(User, { foreignKey: "userId", as: "author" });

      // Comments
      this.hasMany(Comment, { foreignKey: "articleId", onDelete: "cascade" });

      // Tag list
      this.belongsToMany(Tag, {
        through: "TagList",
        as: "tagList",
        foreignKey: "articleId",
        timestamps: false,
        onDelete: "cascade",
      });

      // Favorites
      this.belongsToMany(User, {
        through: "Favorites",
        foreignKey: "articleId",
        timestamps: false,
      });
    }

    toJSON() {
      return {
        ...this.get(),
        id: undefined,
        userId: undefined,
        _statusRaw: undefined,
      };
    }
  }
  Article.init(
    {
      slug: DataTypes.STRING,
      title: DataTypes.STRING,
      description: DataTypes.TEXT,
      body: DataTypes.TEXT,
      // 底层持久化存储字段
      _statusRaw: {
        type: DataTypes.ENUM('draft', 'published'),
        defaultValue: 'published',
        allowNull: false,
        comment: '文章状态存储值：draft草稿，published已发布'
      },
      // 对外暴露的虚拟status字段，仅支持draft/published两个枚举值
      status: {
        type: DataTypes.VIRTUAL(DataTypes.STRING),
        get() {
          const rawStatus = this.get('_statusRaw');
          return ['draft', 'published'].includes(rawStatus) ? rawStatus : 'published';
        },
        set(val) {
          if (['draft', 'published'].includes(val)) {
            this.set('_statusRaw', val);
          }
        }
      },
      likeCount: {
        type: DataTypes.VIRTUAL(DataTypes.INTEGER),
        get() {
          const comments = this.get("comments") || [];
          const totalLikes = comments.reduce((sum, comment) => {
            const commentLikes = comment.get("commentLikes") || [];
            return sum + (Array.isArray(commentLikes) ? commentLikes.length : 0);
          }, 0);
          return Math.max(0, totalLikes);
        },
      },
    },
    {
      sequelize,
      modelName: "Article",
      // 默认作用域自动过滤草稿，满足普通列表不展示草稿需求
      defaultScope: {
        where: {
          _statusRaw: 'published'
        }
      },
      // 自定义作用域用于查询草稿
      scopes: {
        drafts: {
          where: {
            _statusRaw: 'draft'
          }
        },
        includeAllStatus: {}
      }
    },
  );
  return Article;
};