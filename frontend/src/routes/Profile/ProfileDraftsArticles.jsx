import { useState, useEffect } from 'react';
import { get } from '../../utils/request';
import { useAuth } from '../../contexts/AuthContext';
import ArticlesPreview from '../../components/Articles/ArticlesPreview';
import ArticlesPagination from '../../components/Articles/ArticlesPagination';
import Spinner from '../../components/Common/Spinner';

const ProfileDraftsArticles = () => {
  const { currentUser } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    const fetchUserDrafts = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const response = await get('/articles/drafts', {
          params: {
            page: currentPage,
            limit: pageSize
          }
        });
        setArticles(response.articles || []);
        setTotalPages(Math.ceil((response.articlesCount || 0) / pageSize));
      } catch (error) {
        console.error('Failed to load draft articles:', error);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUserDrafts();
  }, [currentUser, currentPage]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg font-medium">暂无草稿文章</p>
        <p className="mt-2 text-sm">你可以前往创作中心开始撰写第一篇内容</p>
      </div>
    );
  }

  return (
    <div className="profile-drafts-container">
      <div className="space-y-6">
        {articles.map((article) => (
          <ArticlesPreview key={article.slug} article={article} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-8">
          <ArticlesPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default ProfileDraftsArticles;