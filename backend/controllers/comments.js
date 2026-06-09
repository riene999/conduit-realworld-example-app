const {
  NotFoundError,
  UnauthorizedError,
  FieldRequiredError,
  ForbiddenError,
} = require("../helper/customErrors");
const { appendFollowers } = require("../helper/helpers");
const { Article, Comment, User, CommentLike } = require("../models");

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

//* Toggle Comment Like
const toggleCommentLike = async (req, res, next) => {
  try {
    const { loggedUser } = req;
    if (!loggedUser) throw new UnauthorizedError();

    const { commentId } = req.params;

    const comment = await Comment.findByPk(commentId, {
      include: [
        { model: User, as: "author", attributes: { exclude: ["email"] } },
      ],
    });
    if (!comment) throw new NotFoundError("Comment");

    if (req.method === "POST") {
      try {
        await CommentLike.create({
          userId: loggedUser.id,
          commentId: comment.id,
        });
        comment.likeCount += 1;
        await comment.save();
      } catch (err) {
        if (err.name !== "SequelizeUniqueConstraintError") {
          throw err;
        }
      }
    } else if (req.method === "DELETE") {
      const deletedCount = await CommentLike.destroy({
        where: {
          userId: loggedUser.id,
          commentId: comment.id,
        },
      });
      if (deletedCount > 0) {
        comment.likeCount = Math.max(0, comment.likeCount - 1);
        await comment.save();
      }
    }

    await appendFollowers(loggedUser, comment);
    res.json({ comment });
  } catch (error) {
    next(error);
  }
};

module.exports = { allComments, createComment, deleteComment, toggleCommentLike };