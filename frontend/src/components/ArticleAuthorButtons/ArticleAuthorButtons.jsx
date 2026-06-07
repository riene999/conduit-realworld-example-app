import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import deleteArticle from "../../services/deleteArticle";
import updateArticle from "../../services/updateArticle";

function ArticleAuthorButtons({ body, description, slug, tagList, title, status }) {
  const { headers, isAuth } = useAuth();
  const navigate = useNavigate();

  const handleClick = () => {
    if (!isAuth) return alert("You need to login first");

    const confirmation = window.confirm("Want to delete the article?");
    if (!confirmation) return;

    deleteArticle({ headers, slug })
      .then(() => navigate("/"))
      .catch(console.error);
  };

  const handleTurnToDraft = () => {
    if (!isAuth) return alert("You need to login first");
    const confirmation = window.confirm("Confirm to turn this article to draft?");
    if (!confirmation) return;
    updateArticle({ headers, slug, article: { status: 'draft' } })
      .then(() => window.location.reload())
      .catch(console.error);
  };

  return (
    <>
      <button
        className="btn btn-sm"
        style={{ color: "#d00" }}
        onClick={handleClick}
      >
        <i className="ion-trash-a"></i> Delete Article
      </button>{" "}
      <button className="btn btn-sm" style={{ color: "#777" }}>
        <Link
          className="nav-link"
          state={{ body, description, tagList, title }}
          to={`/editor/${slug}`}
        >
          <i className="ion-edit"></i> Edit Article
        </Link>
      </button>{" "}
      {status === 'published' && (
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={handleTurnToDraft}
        >
          <i className="ion-ios-document"></i> Turn to Draft
        </button>
      )}
    </>
  );
}

export default ArticleAuthorButtons;