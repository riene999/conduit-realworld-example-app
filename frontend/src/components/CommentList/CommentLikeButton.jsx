import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toggleCommentLike from "../../services/toggleCommentLike";

const CommentLikeButton = ({ comment }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(comment.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(comment.likeCount ?? 0);

  const handleClick = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await toggleCommentLike(comment.id, isLiked);
      setIsLiked(!isLiked);
      setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`btn btn-sm ${isLiked ? "btn-primary" : "btn-outline-primary"}`}
      onClick={handleClick}
      disabled={loading}
    >
      <i className="ion-heart"></i> {likeCount}
    </button>
  );
};

export default CommentLikeButton;