import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ArticleEditorForm from "../components/ArticleEditorForm";
import ContainerRow from "../components/ContainerRow";
import agent from '../agent';
import { useAuth } from '../contexts/auth';

function ArticleEditor() {
  const { user } = useAuth();
  const { slug } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [body, setBody] = useState('');
  const [tagList, setTagList] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (slug) {
      agent.Articles.get(slug).then(res => {
        setTitle(res.article.title);
        setDescription(res.article.description);
        setBody(res.article.body);
        setTagList(res.article.tagList);
      });
    }
  }, [slug]);

  const submit = async (status) => {
    try {
      const article = {
        title,
        description,
        body,
        tagList,
        status
      };
      let res;
      if (slug) {
        res = await agent.Articles.update(slug, { article });
      } else {
        res = await agent.Articles.create({ article });
      }
      navigate(`/editor/${res.article.slug}`);
    } catch (err) {
      setErrors(err.response.data.errors);
    }
  };

  return (
    <div className="editor-page">
      <ContainerRow type="page">
        <div className="col-md-10 offset-md-1 col-xs-12">
          <ArticleEditorForm
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
            body={body}
            setBody={setBody}
            tagList={tagList}
            setTagList={setTagList}
            errors={errors}
          >
            <button
              className="btn btn-lg btn-primary pull-xs-right"
              onClick={() => submit('published')}
              type="button"
            >
              发布文章
            </button>
            <button
              className="btn btn-lg btn-outline-secondary pull-xs-right mr-2"
              onClick={() => submit('draft')}
              type="button"
            >
              保存草稿
            </button>
          </ArticleEditorForm>
        </div>
      </ContainerRow>
    </div>
  );
}

export default ArticleEditor;