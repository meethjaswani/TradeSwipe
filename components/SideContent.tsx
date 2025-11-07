'use client';

import { motion } from 'framer-motion';
import { Asset } from '@/types';

interface SideContentProps {
  assets: Asset[];
}

const SideContent = ({ assets }: SideContentProps) => {
  // Get trending news from all assets
  const allNews = assets.flatMap((asset) =>
    asset.news.map((newsItem) => ({ ...newsItem, asset }))
  );

  // Sort by date - get all news for continuous scroll
  const trendingNews = allNews
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Duplicate for seamless scroll
  const duplicatedNews = [...trendingNews, ...trendingNews];
  const duplicatedAssets = [...assets, ...assets];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <>
      {/* Left Side - Trending News */}
      <div className="hidden lg:block fixed left-6 top-1/2 -translate-y-1/2 w-64 z-30 max-h-[500px] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border-2 border-purple-300 shadow-2xl"
          style={{ boxShadow: '0 10px 30px rgba(139, 92, 246, 0.2)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">🔥</span>
            <h3 className="text-base font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              TRENDING NEWS
            </h3>
          </div>
          <div className="overflow-hidden h-[420px]">
            <motion.div
              className="space-y-3"
              animate={{
                y: [0, -50 * trendingNews.length],
              }}
              transition={{
                duration: trendingNews.length * 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              {duplicatedNews.map((item, idx) => (
                <div
                  key={`${item.asset.id}-${item.headline}-${idx}`}
                  className="p-2.5 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200 hover:border-purple-400 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    {item.asset.imageUrl && (
                      <img
                        src={item.asset.imageUrl}
                        alt={item.asset.name}
                        className="w-6 h-6 rounded-full object-cover border-2 border-white shadow-md"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <span className="text-xs font-bold text-blue-700">{item.asset.ticker}</span>
                    <span className="text-xs text-gray-500">{formatDate(item.publishedAt)}</span>
                  </div>
                  <p className="text-xs font-semibold text-gray-800 leading-tight group-hover:text-purple-700 transition-colors line-clamp-2">
                    {item.headline}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      item.asset.change24h >= 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {item.asset.change24h >= 0 ? '📈' : '📉'} {item.asset.change24h >= 0 ? '+' : ''}{item.asset.change24h.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Top Meme Coins */}
      <div className="hidden lg:block fixed right-6 top-1/2 -translate-y-1/2 w-64 z-30 max-h-[500px] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border-2 border-pink-300 shadow-2xl"
          style={{ boxShadow: '0 10px 30px rgba(236, 72, 153, 0.2)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">💎</span>
            <h3 className="text-base font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              TOP MEME COINS
            </h3>
          </div>
          <div className="overflow-hidden h-[420px]">
            <motion.div
              className="space-y-2.5"
              animate={{
                y: [0, -60 * assets.length],
              }}
              transition={{
                duration: assets.length * 2.5,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              {duplicatedAssets.map((asset, idx) => (
                <div
                  key={`${asset.id}-${idx}`}
                  className="p-2.5 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200 hover:border-purple-400 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    {asset.imageUrl && (
                      <img
                        src={asset.imageUrl}
                        alt={asset.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-lg"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-xs font-bold text-gray-900 truncate">{asset.name}</span>
                        <span className="text-xs font-semibold text-gray-600">${asset.ticker}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-gray-900 truncate">
                          ${asset.price.toLocaleString('en-US', {
                            minimumFractionDigits: asset.price < 1 ? 6 : 2,
                            maximumFractionDigits: asset.price < 1 ? 6 : 2,
                          })}
                        </span>
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                          asset.change24h >= 0
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {asset.change24h >= 0 ? '📈' : '📉'} {asset.change24h >= 0 ? '+' : ''}{asset.change24h.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-20 h-20 rounded-full opacity-10"
            style={{
              background: i % 3 === 0
                ? 'linear-gradient(135deg, #a855f7, #ec4899)'
                : i % 3 === 1
                ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)'
                : 'linear-gradient(135deg, #ec4899, #f59e0b)',
              left: `${10 + (i * 12)}%`,
              top: `${15 + (i * 10)}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 20, 0],
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 8 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </>
  );
};

export default SideContent;

