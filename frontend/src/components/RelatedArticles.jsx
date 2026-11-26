import React, { useState, useEffect, useRef } from "react";
import { getApiUrl } from "../utils/api";
import { Clock } from "lucide-react";
import ArticleCardImage from "./ArticleCardImage";

/**
 * RelatedArticles
 * - default variant: "grid" (existing behavior)
 * - sidebar variant: "sidebar" (vertical list for Layout B)
 */
const RelatedArticles = ({ articleId, onArticleClick, variant = "grid", limit = 4, onResultsChange }) => {
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef(onResultsChange);
  reportRef.current = onResultsChange;

  useEffect(() => {
    let active = true;
    const report = (items, pending) => {
      if (!active) return;
      setRelated(items);
      setLoading(pending);
      reportRef.current?.(items, { articleId, loading: pending });
    };
    report([], Boolean(articleId));
    async function fetchRelatedArticles() {
      try {
        const API_URL = getApiUrl();
        const response = await fetch(
          `${API_URL}/api/related-articles/${encodeURIComponent(articleId)}?limit=${limit}`
        );
        if (!response.ok) throw new Error("Related articles unavailable");
        const data = await response.json();
        report(Array.isArray(data) ? data : [], false);
      } catch (error) {
        if (!active) return;
        console.error("Error fetching related articles:", error);
        report([], false);
      }
    }
    if (articleId) fetchRelatedArticles();
    return () => { active = false; };
  }, [articleId, limit]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  if (loading) {
    if (variant === "sidebar") {
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Related Articles</h3>
          {Array.from({ length: limit }, (_, i) => i + 1).map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="bg-gray-200 dark:bg-gray-700 h-14 w-20 rounded-lg" />
              <div className="flex-1">
                <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded mb-2" />
                <div className="bg-gray-200 dark:bg-gray-700 h-3 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="mt-8 pt-8 border-t">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Related Articles</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: limit }, (_, i) => i + 1).map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-24 rounded-lg mb-2"></div>
              <div className="bg-gray-200 h-4 rounded mb-1"></div>
              <div className="bg-gray-200 h-3 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!related || related.length === 0) return null;

  if (variant === "sidebar") {
    return (
      <div className="space-y-3">
        {related.map((article) => (
          <div
            key={article.id}
            onClick={() => onArticleClick(article)}
            className="cursor-pointer group flex gap-3"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") onArticleClick(article);
            }}
          >
            {article.image ? (
                <ArticleCardImage
                  frameClassName="relative w-20 overflow-hidden rounded-lg flex-shrink-0 bg-slate-100 dark:bg-gray-800"
                  src={article.image}
                  imageDimensions={article.image_dimensions}
                  alt={article.title}
                  className="h-14 w-20 transition-transform duration-300"
                  coverClassName="group-hover:scale-105"
                />
            ) : null}

            <div className="min-w-0">

              <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {article.title}
              </h4>

              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
                <Clock className="h-3 w-3 mr-1" />
                {formatDate(article.publishedDate || article.published_at || article.created_at)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
// default: grid (existing behavior)
  return (
    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Related Articles</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {related.map((article) => (
          <div
            key={article.id}
            onClick={() => onArticleClick(article)}
            className="cursor-pointer group"
          >
              <ArticleCardImage
                frameClassName="relative overflow-hidden rounded-lg mb-2 bg-slate-100 dark:bg-gray-800"
                src={article.image}
                imageDimensions={article.image_dimensions}
                alt={article.title}
                className="w-full h-24 transition-transform duration-300"
                coverClassName="group-hover:scale-105"
              />
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {article.title}
            </h4>
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
              <Clock className="h-3 w-3 mr-1" />
              {formatDate(article.publishedDate || article.published_at || article.created_at)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedArticles;
