import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import getArticles from "../services/getArticles";

function useArticles({ location, tabName, tagName, username }) {
  const [{ articles, articlesCount }, setArticlesData] = useState({
    articles: [],
    articlesCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const { headers } = useAuth();

  useEffect(() => {
    if (!headers && (tabName === "feed" || tabName === "drafts")) return;

    setLoading(true);

    const requestConfig = { headers };
    if (tabName === "drafts") {
      requestConfig.endpoint = "/api/articles/drafts";
    } else {
      Object.assign(requestConfig, { location, tabName, tagName, username });
    }

    getArticles(requestConfig)
      .then(setArticlesData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [headers, location, tabName, tagName, username]);

  return { articles, articlesCount, loading, setArticlesData };
}

export default useArticles;