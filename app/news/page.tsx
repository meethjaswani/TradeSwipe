'use client';

import { useState, useEffect } from 'react';
import { Asset, NewsItem } from '@/types';
import { mockAssets } from '@/data/mockData';
import Link from 'next/link';

export default function NewsPage() {
  const [allNews, setAllNews] = useState<Array<NewsItem & { asset: Asset }>>([]);
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);

  useEffect(() => {
    // Flatten all news from all assets
    const newsItems: Array<NewsItem & { asset: Asset }> = [];
    mockAssets.forEach((asset) => {
      asset.news.forEach((newsItem) => {
        newsItems.push({ ...newsItem, asset });
      });
    });

    // Sort by published date (newest first)
    newsItems.sort((a, b) => {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

    setAllNews(newsItems);
  }, []);

  const filteredNews = selectedAsset
    ? allNews.filter((item) => item.asset.ticker === selectedAsset)
    : allNews;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const uniqueAssets = Array.from(
    new Set(mockAssets.map((asset) => asset.ticker))
  ).sort();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                📰 LongBridge News
              </h1>
              <p className="text-gray-600">
                Traditional news format for meme coin updates
              </p>
            </div>
            <Link
              href="/"
              className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
            >
              ← Back to Swipe
            </Link>
          </div>

          {/* Filter by Asset */}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-gray-700 font-semibold">Filter by:</span>
            <button
              onClick={() => setSelectedAsset(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedAsset === null
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All News
            </button>
            {uniqueAssets.map((ticker) => (
              <button
                key={ticker}
                onClick={() => setSelectedAsset(ticker)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedAsset === ticker
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {ticker}
              </button>
            ))}
          </div>
        </div>

        {/* News Articles */}
        <div className="space-y-6">
          {filteredNews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No news found for this filter.</p>
            </div>
          ) : (
            filteredNews.map((newsItem, index) => (
              <article
                key={`${newsItem.asset.id}-${index}`}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {newsItem.asset.imageUrl && (
                      <img
                        src={newsItem.asset.imageUrl}
                        alt={newsItem.asset.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-bold text-gray-900">
                          {newsItem.headline}
                        </h2>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                          {newsItem.asset.ticker}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="font-semibold">{newsItem.source}</span>
                        <span>•</span>
                        <span>{formatDate(newsItem.publishedAt)}</span>
                        <span>•</span>
                        <span className="font-medium">{newsItem.asset.name}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Asset Info Card */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Price</div>
                      <div className="text-lg font-bold text-gray-900">
                        ${newsItem.asset.price.toLocaleString('en-US', {
                          minimumFractionDigits: newsItem.asset.price < 1 ? 8 : 2,
                          maximumFractionDigits: newsItem.asset.price < 1 ? 8 : 2,
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">24h Change</div>
                      <div
                        className={`text-lg font-bold ${
                          newsItem.asset.change24h >= 0
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {newsItem.asset.change24h >= 0 ? '+' : ''}
                        {newsItem.asset.change24h.toFixed(2)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Market Cap</div>
                      <div className="text-lg font-bold text-gray-900">
                        {newsItem.asset.stats.marketCap}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Sentiment</div>
                      <div className="text-lg font-bold text-gray-900">
                        {newsItem.asset.sentiment}/100
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Summary */}
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-blue-700">🤖 AI Summary</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{newsItem.asset.aiSummary}</p>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>Showing {filteredNews.length} article{filteredNews.length !== 1 ? 's' : ''}</p>
        </div>
      </div>
    </div>
  );
}

