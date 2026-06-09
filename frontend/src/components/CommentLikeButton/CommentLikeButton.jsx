import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toggleCommentLike from "../../services/toggleCommentLike";

const CommentLikeButton = ({ comment, slug, onCommentUpdate }) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleToggleLike = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await toggleCommentLike(comment.id, comment.isLiked);
      onCommentUpdate?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`btn btn-sm ${comment.isLiked ? "btn-primary" : "btn-outline-primary"}`}
      onClick={handleToggleLike}
      disabled={loading}
    >
      <i className="ion-heart"></i> {comment.likeCount}
    </button>
  );
};

export default CommentLikeButton;