import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import getArticle from "../../services/getArticle";
import setArticle from "../../services/setArticle";
import FormFieldset from "../FormFieldset";

const emptyForm = { title: "", description: "", body: "", tagList: "" };

function ArticleEditorForm() {
  const { state } = useLocation();
  const [{ title, description, body, tagList }, setForm] = useState(
    state || emptyForm,
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const { isAuth, headers, loggedUser } = useAuth();

  const navigate = useNavigate();
  const { slug } = useParams();

  useEffect(() => {
    const redirect = () => navigate("/", { replace: true, state: null });
    if (!isAuth) return redirect();

    if (state || !slug) return;

    getArticle({ headers, slug })
      .then(({ author: { username }, body, description, tagList, title }) => {
        if (username !== loggedUser.username) redirect();

        setForm({ body, description, tagList, title });
      })
      .catch(console.error);

    return () => setForm(emptyForm);
  }, [headers, isAuth, loggedUser.username, navigate, slug, state]);

  const inputHandler = (e) => {
    const type = e.target.name;
    const value = e.target.value;

    setForm((form) => ({ ...form, [type]: value }));
  };

  const tagsInputHandler = (e) => {
    const value = e.target.value;

    setForm((form) => ({ ...form, tagList: value.split(/,| /).filter(tag => tag.trim()) }));
  };

  const formSubmit = async (e, isDraft = false) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    
    try {
      const submitTagList = Array.isArray(tagList) 
        ? tagList.filter(tag => tag.trim()) 
        : tagList.split(/,| /).filter(tag => tag.trim());

      const newSlug = await setArticle({
        headers,
        slug,
        body,
        description,
        tagList: submitTagList,
        title,
        status: isDraft ? 'draft' : 'published'
      });

      if (isDraft) {
        setSuccessMessage("草稿保存成功");
        if (!slug) {
          navigate(`/editor/${newSlug}`, { replace: true });
        }
      } else {
        navigate(`/article/${newSlug}`);
      }
    } catch (err) {
      setErrorMessage(err);
    }
  };

  return (
    <form onSubmit={(e) => formSubmit(e, false)}>
      <fieldset>
        {errorMessage && <span className="error-messages text-danger d-block mb-3">{errorMessage}</span>}
        {successMessage && <span className="success-messages text-success d-block mb-3">{successMessage}</span>}
        <FormFieldset
          placeholder="Article Title"
          name="title"
          required
          value={title}
          handler={inputHandler}
        ></FormFieldset>

        <FormFieldset
          normal
          placeholder="What's this article about?"
          name="description"
          required
          value={description}
          handler={inputHandler}
        ></FormFieldset>

        <fieldset className="form-group">
          <textarea
            className="form-control"
            rows="8"
            placeholder="Write your article (in markdown)"
            name="body"
            required
            value={body}
            onChange={inputHandler}
          ></textarea>
        </fieldset>

        <FormFieldset
          normal
          placeholder="Enter tags"
          name="tags"
          value={Array.isArray(tagList) ? tagList.join(', ') : tagList}
          handler={tagsInputHandler}
        >
          <div className="tag-list"></div>
        </FormFieldset>

        <button 
          className="btn btn-lg btn-outline-secondary mr-2 pull-xs-right" 
          type="button"
          onClick={(e) => formSubmit(e, true)}
        >
          保存草稿
        </button>
        <button className="btn btn-lg pull-xs-right btn-primary" type="submit">
          {slug ? "Update Article" : "Publish Article"}
        </button>
      </fieldset>
    </form>
  );
}

export default ArticleEditorForm;