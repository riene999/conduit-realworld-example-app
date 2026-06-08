import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import dateFormatter from "../../helpers/dateFormatter";
import deleteComment from "../../services/deleteComment";
import getComments from "../../services/getComments";
import likeComment from "../../services/likeComment";
import unlikeComment from "../../services/unlikeComment";
import CommentAuthor from "./CommentAuthor";

function CommentList({ triggerUpdate, updateComments }) {
  const [comments, setComments] = useState([]);
  const { headers, isAuth, loggedUser } = useAuth();
  const { slug } = useParams();

  useEffect(() => {
    getComments({ slug }).then(setComments).catch(console.error);
  }, [slug, triggerUpdate]);

  const handleDeleteComment = (commentId) => {
    if (!isAuth) alert("You need to login first");

    const confirmation = window.confirm("Want to delete the comment?");
    if (!confirmation) return;

    deleteComment({ commentId, headers, slug })
      .then(updateComments)
      .catch(console.error);
  };

  const handleLikeToggle = async (commentId, currentIsLiked) => {
    if (!isAuth) {
      alert("You need to login first");
      return;
    }
    try {
      if (currentIsLiked) {
        await unlikeComment({ slug, commentId, headers });
        setComments(prev => prev.map(comment => {
          if (comment.id === commentId) {
            return { ...comment, likeCount: comment.likeCount - 1, isLiked: false };
          }
          return comment;
        }));
      } else {
        await likeComment({ slug, commentId, headers });
        setComments(prev => prev.map(comment => {
          if (comment.id === commentId) {
            return { ...comment, likeCount: comment.likeCount + 1, isLiked: true };
          }
          return comment;
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return comments?.length > 0 ? (
    comments.map(({ author, author: { username }, body, createdAt, id, likeCount = 0, isLiked = false }) => {
      return (
        <div className="card" key={id}>
          <div className="card-block">
            <p className="card-text">{body}</p>
          </div>
          <div className="card-footer">
            <CommentAuthor {...author} />
            <span className="date-posted">{dateFormatter(createdAt)}</span>
            <button
              className={`btn btn-sm ${isLiked ? 'btn-primary' : 'btn-outline-primary'} pull-xs-right`}
              onClick={() => handleLikeToggle(id, isLiked)}
              style={{ marginRight: '8px' }}
            >
              <i className="ion-heart"></i>
              <span style={{ marginLeft: '4px' }}>{likeCount}</span>
            </button>
            {isAuth && loggedUser.username === username && (
              <button
                className="btn btn-sm btn-outline-secondary pull-xs-right"
                onClick={() => handleDeleteComment(id)}
              >
                <i className="ion-trash-a"></i>
              </button>
            )}
          </div>
        </div>
      );
    })
  ) : (
    <div>There are no comments yet...</div>
  );
}

export default CommentList;