import React, { useState, useEffect } from 'react';
import { IconComponents } from './IconComponents';

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  category?: string;
  searchQuery?: string;
}

interface NewsSelectorProps {
  onSelectNews: (news: NewsArticle) => void;
}

export const NewsSelector: React.FC<NewsSelectorProps> = ({ onSelectNews }) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNews, setShowNews] = useState(false);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/news`);
      
      if (!response.ok) {
        throw new Error('Yangiliklar yuklanmadi');
      }
      
      const data = await response.json();
      setNews(data.articles || []);
      setShowNews(true);
    } catch (err) {
      console.error('Yangiliklar olishda xato:', err);
      setError('Yangiliklar yuklanmadi. Qayta urinib ko\'ring.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewsSelect = (article: NewsArticle) => {
    onSelectNews(article);
    setShowNews(false);
  };

  return (
    <div className="space-y-4">
      {!showNews ? (
        <button
          onClick={fetchNews}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-semibold rounded-md shadow-md hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900 transition disabled:bg-emerald-800 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <IconComponents.LoaderIcon className="w-5 h-5 animate-spin" />
              Yuklanmoqda...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <path d="M4 11a9 9 0 0 1 9 9"></path>
                <path d="M4 4a16 16 0 0 1 16 16"></path>
                <circle cx="5" cy="19" r="1"></circle>
              </svg>
              Bugungi Yangiliklar
            </>
          )}
        </button>
      ) : (
        <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg border border-slate-700 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-cyan-400">Bugungi Yangiliklar</h3>
            <button
              onClick={() => setShowNews(false)}
              className="text-slate-400 hover:text-white transition"
              aria-label="Yopish"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          
          {error ? (
            <div className="text-red-400 p-4 bg-red-900/20 rounded-md">
              {error}
            </div>
          ) : (
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {news.map((article, index) => (
                <button
                  key={index}
                  onClick={() => handleNewsSelect(article)}
                  className="flex gap-4 p-4 bg-slate-900/50 rounded-lg hover:bg-slate-900 transition text-left border border-slate-700 hover:border-emerald-500"
                >
                  {article.urlToImage && (
                    <img
                      src={article.urlToImage}
                      alt={article.title}
                      className="w-24 h-24 object-cover rounded-md flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.src = 'https://picsum.photos/96/96?random=' + index;
                      }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-white line-clamp-2 flex-1">
                        {article.title}
                      </h4>
                      {(article.category || article.searchQuery) && (
                        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                          article.category === 'sports' || article.searchQuery === 'football' 
                            ? 'bg-green-900/50 text-green-300' 
                            : article.category === 'technology' || article.searchQuery === 'artificial intelligence'
                            ? 'bg-blue-900/50 text-blue-300'
                            : 'bg-purple-900/50 text-purple-300'
                        }`}>
                          {article.searchQuery || article.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2">
                      {article.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      {new Date(article.publishedAt).toLocaleDateString('uz-UZ')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
