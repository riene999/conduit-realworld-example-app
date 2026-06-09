import axios from "axios";
import errorHandler from "../helpers/errorHandler";

const unlikeComment = async (slug, commentId) => {
  try {
    const res = await axios.delete(`/api/articles/${slug}/comments/${commentId}/like`);
    return res.data.comment;
  } catch (err) {
    errorHandler(err);
  }
};

export default unlikeComment;