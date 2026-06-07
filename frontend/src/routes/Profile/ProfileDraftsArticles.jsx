import React, { useState, useEffect } from 'react';
import agent from '../../agent';
import ArticlesPreview from '../../components/ArticlesPreview';
import ArticlesPagination from '../../components/ArticlesPagination';

const ProfileDraftsArticles = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [articlesCount, setArticlesCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setLoading(true);
    agent.Articles.drafts(currentPage, pageSize)
      .then(response => {
        setArticles(response.articles);
        setArticlesCount(response.articlesCount);
      })
      .finally(() => setLoading(false));
  }, [currentPage]);

  if (loading) {
    return <div className="article-preview">Loading your drafts...</div>;
  }

  if (articles.length === 0) {
    return (
      <div className="article-preview">
        You don't have any draft articles yet.
      </div>
    );
  }

  return (
    <>
      {articles.map(article => (
        <ArticlesPreview article={article} key={article.slug} />
      ))}
      <ArticlesPagination
        total={articlesCount}
        currentPage={currentPage}
        pageSize={pageSize}
        onChangePage={setCurrentPage}
      />
    </>
  );
};

export default ProfileDraftsArticles;