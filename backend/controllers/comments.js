const {
  NotFoundError,
  UnauthorizedError,
  FieldRequiredError,
  ForbiddenError,
} = require("../helper/customErrors");
const { appendFollowers } = require("../helper/helpers");
const { Article, Comment, User, sequelize } = require("../models");

//? All Comments for Article
const allComments = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    const { slug } = req.params;

    const article = await Article.findOne({ where: { slug: slug } });
    if (!article) throw new NotFoundError("Article");

    const comments = await article.getComments({
      include: [
        { model: User, as: "author", attributes: { exclude: ["email"] } },
      ],
    });

    for (const comment of comments) {
      await appendFollowers(loggedUser, comment);
    }

    res.json({ comments });
  } catch (error) {
    next(error);
  }
};

//* Create Comment for Article
const createComment = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    if (!loggedUser) throw new UnauthorizedError();

    const { body } = req.body.comment;
    if (!body) throw new FieldRequiredError("Comment body");

    const { slug } = req.params;
    const article = await Article.findOne({ where: { slug: slug } });
    if (!article) throw new NotFoundError("Article");

    const comment = await Comment.create({
      body: body,
      articleId: article.id,
      userId: loggedUser.id,
    });

    delete loggedUser.dataValues.token;
    comment.dataValues.author = loggedUser;
    await appendFollowers(loggedUser, loggedUser);

    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
};

//* Like Comment
const commentLike = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    if (!loggedUser) throw new UnauthorizedError();

    const { slug, commentId } = req.params;

    const comment = await Comment.findByPk(commentId, {
      include: [
        { model: Article, as: "article", where: { slug } },
        { model: User, as: "author", attributes: { exclude: ["email"] } },
      ],
    });
    if (!comment) throw new NotFoundError("Comment");

    // 事务保证关联记录和计数操作原子性，避免数据不一致
    await sequelize.transaction(async (t) => {
      const alreadyLiked = await comment.hasLiker(loggedUser, { transaction: t });
      if (!alreadyLiked) {
        await comment.addLiker(loggedUser, { transaction: t });
        // 原子递增避免并发计数异常
        await comment.increment('likeCount', { by: 1, transaction: t });
        // 刷新获取最新评论数据
        await comment.reload({ transaction: t });
      }
    });

    await appendFollowers(loggedUser, comment);
    res.json({ comment });
  } catch (error) {
    next(error);
  }
};

//* Unlike Comment
const commentUnlike = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    if (!loggedUser) throw new UnauthorizedError();

    const { slug, commentId } = req.params;

    const comment = await Comment.findByPk(commentId, {
      include: [
        { model: Article, as: "article", where: { slug } },
        { model: User, as: "author", attributes: { exclude: ["email"] } },
      ],
    });
    if (!comment) throw new NotFoundError("Comment");

    // 事务保证关联记录和计数操作原子性，避免数据不一致
    await sequelize.transaction(async (t) => {
      const alreadyLiked = await comment.hasLiker(loggedUser, { transaction: t });
      if (alreadyLiked) {
        await comment.removeLiker(loggedUser, { transaction: t });
        // 原子递减避免并发计数异常，最低为0
        await comment.decrement('likeCount', { by: 1, transaction: t });
        // 刷新获取最新评论数据
        await comment.reload({ transaction: t });
        // 兜底防止计数为负
        if (comment.likeCount < 0) await comment.update({ likeCount: 0 }, { transaction: t });
      }
    });

    await appendFollowers(loggedUser, comment);
    res.json({ comment });
  } catch (error) {
    next(error);
  }
};

//* Delete Comment for Article
const deleteComment = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    if (!loggedUser) throw new UnauthorizedError();

    const { slug, commentId } = req.params;

    const comment = await Comment.findByPk(commentId);
    if (!comment) throw new NotFoundError("Comment");

    if (loggedUser.id !== comment.userId) {
      throw new ForbiddenError("comment");
    }

    await comment.destroy();

    res.json({ message: { body: ["Comment deleted successfully"] } });
  } catch (error) {
    next(error);
  }
};

module.exports = { allComments, createComment, commentLike, commentUnlike, deleteComment };