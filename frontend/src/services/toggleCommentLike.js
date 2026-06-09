import axios from "axios";
import errorHandler from "../helpers/errorHandler";

export default async function toggleCommentLike(slug, commentId, isLiked) {
  const method = isLiked ? "DELETE" : "POST";
  try {
    const { data } = await axios[method.toLowerCase()](`/api/articles/${slug}/comments/${commentId}/like`);
    return data.comment;
  } catch (error) {
    errorHandler(error);
  }
}