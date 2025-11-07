'use client';

import { Asset } from '@/types';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState, useRef } from 'react';

interface CardProps {
  asset: Asset;
  onSwipe: (action: 'like' | 'nope' | 'superlike') => void;
  index: number;
  isTop: boolean;
}

const Card = ({ asset, onSwipe, index, isTop }: CardProps) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-15, 15]);
  
  // Overlay text based on swipe direction
  const likeOpacity = useTransform(x, [0, 150, 300], [0, 1, 1]);
  const nopeOpacity = useTransform(x, [0, -150, -300], [0, 1, 1]);
  const superlikeOpacity = useTransform(y, [0, -150, -300], [0, 1, 1]);

  const handleDragStart = () => {
    if (!isTop) return;
    setIsDragging(true);
    // Prevent scrolling when dragging starts
    if (scrollContainerRef.current && isUnlocked) {
      scrollContainerRef.current.style.overflowY = 'hidden';
    }
  };

  const handleDrag = (event: any, info: any) => {
    if (!isTop) return;
    
    // If unlocked and dragging primarily horizontally, prevent scroll interference
    if (isUnlocked && Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.style.overflowY = 'hidden';
      }
    }
  };

  const handleDragEnd = () => {
    if (!isTop) return;
    
    setIsDragging(false);
    const xValue = x.get();
    const yValue = y.get();

    // Re-enable scrolling if unlocked
    if (scrollContainerRef.current && isUnlocked) {
      scrollContainerRef.current.style.overflowY = 'auto';
    }

    // Only trigger swipe if primarily horizontal movement
    if (Math.abs(xValue) > Math.abs(yValue) || Math.abs(yValue) > 100) {
      if (Math.abs(yValue) > 100 && yValue < 0 && Math.abs(xValue) < 50) {
        // Swipe up = superlike
        x.set(0);
        y.set(-1000);
        onSwipe('superlike');
      } else if (xValue > 100 && Math.abs(yValue) < 100) {
        // Swipe right = like
        y.set(0);
        x.set(1000);
        onSwipe('like');
      } else if (xValue < -100 && Math.abs(yValue) < 100) {
        // Swipe left = nope
        y.set(0);
        x.set(-1000);
        onSwipe('nope');
      } else {
        // Reset position
        x.set(0);
        y.set(0);
      }
    } else {
      // Reset position if not enough movement
      x.set(0);
      y.set(0);
    }
  };

  const handleUnlock = () => {
    setIsUnlocked(!isUnlocked);
    if (!isUnlocked && scrollContainerRef.current) {
      scrollContainerRef.current.style.overflowY = 'auto';
      // Smooth scroll to show deep info
      setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: scrollContainerRef.current.scrollHeight, behavior: 'smooth' });
      }, 100);
    } else if (isUnlocked && scrollContainerRef.current) {
      // Scroll back to top when hiding
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.style.overflowY = 'hidden';
        }
      }, 300);
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return price.toFixed(2);
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Compact Sparkline component
  const Sparkline = ({ data }: { data: number[] }) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    
    const points = data.map((value, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    }).join(' ');

    const isPositive = asset.change24h >= 0;
    const strokeColor = isPositive ? '#10b981' : '#ef4444';

    return (
      <svg viewBox="0 0 100 100" className="w-full h-12" preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  };

  const zIndex = isTop ? 10 : 10 - index;
  const scale = isTop ? 1 : 1 - index * 0.05;
  const offsetY = isTop ? 0 : index * 6;

  return (
    <motion.div
      ref={cardRef}
      className="absolute w-full max-w-sm mx-auto"
      style={{
        zIndex,
        scale,
        x: isTop ? x : 0,
        y: isTop ? y : offsetY,
        rotate: isTop ? rotate : 0,
        opacity: isTop ? 1 : 0.95 - index * 0.05,
        height: '100%',
        left: 0,
        right: 0,
      }}
      drag={isTop}
      dragConstraints={false}
      dragElastic={0.2}
      dragDirectionLock={false}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0, x: 0, y: 0 }}
      transition={{ 
        type: 'spring',
        stiffness: 300,
        damping: 30,
        delay: index * 0.1 
      }}
    >
      <div className="relative w-full h-full bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 rounded-3xl shadow-2xl overflow-hidden no-select border-4 border-purple-300 max-h-[650px] backdrop-blur-sm" style={{ boxShadow: '0 20px 60px rgba(139, 92, 246, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)' }}>
        {/* Swipe Overlays */}
        {isTop && (
          <>
            <motion.div
              className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
              style={{ opacity: likeOpacity }}
            >
              <motion.div 
                className="text-green-600 text-6xl font-black border-8 border-green-500 rounded-3xl px-12 py-8 transform rotate-12 bg-gradient-to-br from-green-100 to-emerald-100 shadow-2xl"
                style={{ boxShadow: '0 0 50px rgba(34, 197, 94, 0.8), 0 0 100px rgba(34, 197, 94, 0.4)' }}
                animate={{ scale: [1, 1.1, 1], rotate: [12, 15, 12] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-7xl">❤️</span>
                  <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">LIKE</span>
                </div>
              </motion.div>
            </motion.div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
              style={{ opacity: nopeOpacity }}
            >
              <motion.div 
                className="text-red-600 text-6xl font-black border-8 border-red-500 rounded-3xl px-12 py-8 transform -rotate-12 bg-gradient-to-br from-red-100 to-rose-100 shadow-2xl"
                style={{ boxShadow: '0 0 50px rgba(239, 68, 68, 0.8), 0 0 100px rgba(239, 68, 68, 0.4)' }}
                animate={{ scale: [1, 1.1, 1], rotate: [-12, -15, -12] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-7xl">👎</span>
                  <span className="bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">NOPE</span>
                </div>
              </motion.div>
            </motion.div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
              style={{ opacity: superlikeOpacity }}
            >
              <motion.div 
                className="text-yellow-600 text-6xl font-black border-8 border-yellow-400 rounded-3xl px-12 py-8 bg-gradient-to-br from-yellow-100 via-orange-100 to-pink-100 shadow-2xl"
                style={{ boxShadow: '0 0 50px rgba(251, 191, 36, 0.8), 0 0 100px rgba(251, 191, 36, 0.4)' }}
                animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              >
                <div className="flex items-center gap-3">
                  <motion.span 
                    className="text-7xl"
                    animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    ⭐
                  </motion.span>
                  <span className="bg-gradient-to-r from-yellow-600 via-orange-600 to-pink-600 bg-clip-text text-transparent">SUPERLIKE</span>
                  <motion.span 
                    className="text-5xl"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  >
                    🚀
                  </motion.span>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          className="scrollable-content h-full"
          style={{ 
            overflowY: isUnlocked && !isDragging ? 'auto' : 'hidden',
            scrollBehavior: 'smooth',
            pointerEvents: isDragging ? 'none' : 'auto'
          }}
          onWheel={(e) => {
            // Allow scrolling when not dragging
            if (isUnlocked && !isDragging) {
              e.stopPropagation();
            }
          }}
        >
          {/* Above the Fold - News Focused */}
          <div className="min-h-full flex flex-col p-5">
            {/* News Headline - Primary Focus */}
            {asset.news && asset.news.length > 0 && (
              <motion.div 
                className="mb-4"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">📰 {asset.news[0].source}</span>
                  <span className="text-xs text-gray-500">{formatDate(asset.news[0].publishedAt)}</span>
                </div>
                <h2 className="text-2xl font-black text-gray-900 leading-tight mb-3">
                  {asset.news[0].headline}
                </h2>
              </motion.div>
            )}

            {/* Coin Info - Secondary */}
            <motion.div 
              className="flex items-center mb-4"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {asset.imageUrl ? (
                <motion.div className="relative">
                  <motion.img
                    src={asset.imageUrl}
                    alt={asset.name}
                    className="w-16 h-16 rounded-full object-cover shadow-lg border-2 border-gray-200"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                </motion.div>
              ) : null}
              <motion.div 
                className={`w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold shadow-lg border-2 border-gray-200 ${asset.imageUrl ? 'hidden' : ''}`}
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                {asset.ticker.substring(0, 2)}
              </motion.div>
              <div className="ml-3 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-gray-900">{asset.name}</h3>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">${asset.ticker}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold text-gray-900">
                    ${formatPrice(asset.price)}
                  </span>
                  <span className={`text-sm font-semibold ${
                    asset.change24h >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {asset.change24h >= 0 ? '📈' : '📉'} {formatChange(asset.change24h)}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* AI Summary - Quick Take */}
            <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-blue-700">💬 Quick Take</span>
              </div>
              <p className="text-gray-800 text-sm leading-snug">
                {asset.aiSummary}
              </p>
            </div>

            {/* Gamified Metric Bar */}
            <div className="mb-4 p-4 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 rounded-2xl border-2 border-purple-300 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💎</span>
                  <span className="text-sm font-black text-gray-800">SENTIMENT POWER</span>
                </div>
                <motion.span 
                  className="text-2xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {asset.sentiment}/100
                </motion.span>
              </div>
              <div className="relative w-full bg-gray-300 rounded-full h-6 shadow-inner border-2 border-gray-400 overflow-hidden">
                <motion.div
                  className="h-full rounded-full shadow-lg border-2 border-white relative overflow-hidden"
                  initial={{ width: 0 }}
                  animate={{ width: `${asset.sentiment}%` }}
                  transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                  style={{
                    background: asset.sentiment >= 70 
                      ? 'linear-gradient(90deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)'
                      : asset.sentiment >= 50
                      ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 50%, #fcd34d 100%)'
                      : 'linear-gradient(90deg, #ef4444 0%, #f87171 50%, #fca5a5 100%)',
                    boxShadow: asset.sentiment >= 70 
                      ? '0 0 20px rgba(16, 185, 129, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.3)'
                      : asset.sentiment >= 50
                      ? '0 0 20px rgba(245, 158, 11, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.3)'
                      : '0 0 20px rgba(239, 68, 68, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.3)'
                  }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </motion.div>
                {/* Level markers */}
                <div className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none">
                  {[0, 25, 50, 75, 100].map((marker) => (
                    <div key={marker} className="w-0.5 h-4 bg-white/50 rounded-full" />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold border-2 ${
                    asset.risk === 'Extreme'
                      ? 'bg-red-500 text-white border-red-700 shadow-md'
                      : 'bg-orange-500 text-white border-orange-700 shadow-md'
                  }`}>
                    ⚠️ {asset.risk} RISK
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-gray-600">TRENDING</span>
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="text-lg"
                  >
                    {asset.change24h >= 0 ? '🔥' : '❄️'}
                  </motion.span>
                </div>
              </div>
            </div>

            {/* More/Less Details Button */}
            <motion.button
              onClick={handleUnlock}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-auto mb-2 w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold text-sm shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              <span>{isUnlocked ? 'Less Details' : 'More Details'}</span>
              <motion.svg 
                className="w-4 h-4" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
                animate={isUnlocked ? { rotate: 180 } : { rotate: 0 }}
                transition={{ duration: 0.3 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </motion.svg>
            </motion.button>

            {/* Deep Info Section - Only visible when unlocked */}
            {isUnlocked && (
            <div className={`mt-4 pt-4 border-t-2 border-gray-300 transition-all duration-300`}>
              {/* All News Items */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-bold mb-3 text-base">📰 All News</h3>
                <div className="space-y-3">
                  {asset.news.map((newsItem, idx) => {
                    const date = new Date(newsItem.publishedAt);
                    const timeAgo = formatDate(newsItem.publishedAt);
                    return (
                      <div
                        key={idx}
                        className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded-full">{newsItem.source}</span>
                          <span className="text-xs text-gray-500">{timeAgo}</span>
                        </div>
                        <p className="text-gray-900 text-sm leading-relaxed font-medium">{newsItem.headline}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Insight */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-semibold mb-1 text-sm">💡 AI Insight</h3>
                <p className="text-gray-700 leading-relaxed text-xs">{asset.aiInsight}</p>
              </div>

              {/* Social Quotes */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-semibold mb-2 text-sm">💬 Social Buzz</h3>
                <div className="space-y-1.5">
                  {asset.socialQuotes.map((quote, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-lg p-2 text-gray-700 italic text-xs border border-gray-100"
                    >
                      "{quote}"
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Stats - Compact Grid */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-semibold mb-2 text-sm">📊 Key Stats</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div className="text-gray-600 text-xs mb-0.5">Market Cap</div>
                    <div className="text-gray-900 font-semibold text-xs">{asset.stats.marketCap}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div className="text-gray-600 text-xs mb-0.5">Volume (24h)</div>
                    <div className="text-gray-900 font-semibold text-xs">{asset.stats.volume24h}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div className="text-gray-600 text-xs mb-0.5">Volatility (7d)</div>
                    <div className="text-gray-900 font-semibold text-xs">{asset.stats.volatility7d}×</div>
                  </div>
                  {asset.stats.shortInterest && (
                    <div className="bg-gray-50 rounded-lg p-2 border border-gray-100">
                      <div className="text-gray-600 text-xs mb-0.5">Short Interest</div>
                      <div className="text-gray-900 font-semibold text-xs">{asset.stats.shortInterest}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Technicals */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-semibold mb-2 text-sm">📈 Technicals</h3>
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-gray-600 text-xs">RSI</span>
                    <span className="text-gray-900 font-semibold text-xs">{asset.technicals.rsi}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
                    <div
                      className={`h-1.5 rounded-full ${
                        asset.technicals.rsi > 70
                          ? 'bg-red-500'
                          : asset.technicals.rsi < 30
                          ? 'bg-green-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ width: `${asset.technicals.rsi}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 text-xs">Momentum</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        asset.technicals.momentum.includes('Bullish')
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : asset.technicals.momentum.includes('Bearish')
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : 'bg-gray-100 text-gray-700 border border-gray-300'
                      }`}
                    >
                      {asset.technicals.momentum}
                    </span>
                  </div>
                </div>
              </div>

              {/* Related Tickers */}
              <div className="mb-4">
                <h3 className="text-gray-900 font-semibold mb-2 text-sm">🔗 Related</h3>
                <div className="flex flex-wrap gap-1.5">
                  {asset.related.map((ticker) => (
                    <span
                      key={ticker}
                      className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-300"
                    >
                      {ticker}
                    </span>
                  ))}
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-center text-gray-500 text-xs mb-2">
                Updated {formatDate(asset.lastUpdated)}
              </div>
            </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Card;
