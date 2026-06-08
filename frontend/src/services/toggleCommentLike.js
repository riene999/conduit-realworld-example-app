import axios from "axios";
import errorHandler from "../helpers/errorHandler";

const toggleCommentLike = async (slug, commentId, isLiked) => {
  try {
    if (isLiked) {
      await axios.delete(`/api/articles/${slug}/comments/${commentId}/unlike`);
    } else {
      await axios.post(`/api/articles/${slug}/comments/${commentId}/like`);
    }
  } catch (error) {
    errorHandler(error);
  }
};

export default toggleCommentLike;