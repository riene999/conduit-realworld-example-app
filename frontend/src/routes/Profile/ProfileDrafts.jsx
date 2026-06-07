import React, { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ArticlePreview from '../../components/ArticlePreview';
import Pagination from '../../components/Pagination';
import useArticles from '../../hooks/useArticles';

const ProfileDrafts = () => {
  const { username } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { articles, isLoading, error, totalPages, fetchArticles } = useArticles('drafts', {
    page,
    author: username,
  });

  useEffect(() => {
    fetchArticles();
  }, [username, page, fetchArticles]);

  const handlePageChange = (newPage) => {
    setSearchParams({ page: newPage });
  };

  if (isLoading) {
    return (
      <div className="article-preview">
        <p>Loading drafts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="article-preview">
        <p className="error-messages">Failed to load drafts</p>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="article-preview">
        <p>No drafts are here yet.</p>
      </div>
    );
  }

  return (
    <>
      {articles.map((article) => (
        <ArticlePreview article={article} key={article.slug} />
      ))}
      <Pagination
        totalPages={totalPages}
        currentPage={page}
        onChange={handlePageChange}
      />
    </>
  );
};

export default ProfileDrafts;