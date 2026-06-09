import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import likeComment from '../../services/likeComment';
import unlikeComment from '../../services/unlikeComment';

const CommentLikeButton = ({ comment, slug }) => {
  const { headers } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.likeCount || 0);

  const handleToggleLike = async () => {
    if (loading) return;
    setLoading(true);
    try {
      let updatedComment;
      if (isLiked) {
        updatedComment = await unlikeComment(slug, comment.id);
      } else {
        updatedComment = await likeComment(slug, comment.id);
      }
      setIsLiked(updatedComment.isLiked ?? !isLiked);
      setLikeCount(updatedComment.likeCount);
    } catch (err) {
      // 全局errorHandler已处理异常
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="btn btn-sm btn-outline-primary"
      disabled={loading}
      onClick={handleToggleLike}
    >
      <i className={`fa ${isLiked ? 'fa-heart' : 'fa-heart-o'}`}></i>
      <span className="ml-1">{likeCount}</span>
    </button>
  );
};

export default CommentLikeButton;