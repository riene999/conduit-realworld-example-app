import axios from "axios";
import errorHandler from "../helpers/errorHandler";

export default async function likeComment(slug, commentId) {
  try {
    const response = await axios.post(`/api/articles/${slug}/comments/${commentId}/like`);
    return response.data.comment;
  } catch (error) {
    errorHandler(error);
  }
}