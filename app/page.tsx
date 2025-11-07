'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Asset, SwipeAction } from '@/types';
import { mockAssets } from '@/data/mockData';
import Deck from '@/components/Deck';
import Watchlist from '@/components/Watchlist';
import SessionStats from '@/components/SessionStats';
import SideContent from '@/components/SideContent';
import ExchangeExecutionModal from '@/components/ExchangeExecutionModal';
import OrderConfirmationToast from '@/components/OrderConfirmationToast';
import CelebrationMessage from '@/components/CelebrationMessage';
import { triggerFireworks } from '@/utils/confetti';

interface OrderData {
  asset: Asset;
  side: 'buy' | 'sell';
  volume: number;
  price: number;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'swipe' | 'watchlist'>('swipe');
  const [likedAssets, setLikedAssets] = useState<Asset[]>([]);
  const [sessionStats, setSessionStats] = useState({
    likes: 0,
    nopes: 0,
    superlikes: 0,
    streak: 1,
    dailyCap: 20,
    swipesToday: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    side: 'buy' | 'sell';
    volume: number;
    ticker: string;
    price: number;
  } | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [celebration, setCelebration] = useState<{ message: string; emoji: string } | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const savedLikes = localStorage.getItem('tradeswipe_likes');
    const savedStats = localStorage.getItem('tradeswipe_stats');
    
    if (savedLikes) {
      setLikedAssets(JSON.parse(savedLikes));
    }
    
    if (savedStats) {
      const stats = JSON.parse(savedStats);
      const today = new Date().toDateString();
      if (stats.lastDate !== today) {
        // Reset daily count if it's a new day
        setSessionStats({
          ...stats,
          swipesToday: 0,
          lastDate: today,
        });
      } else {
        setSessionStats(stats);
      }
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('tradeswipe_likes', JSON.stringify(likedAssets));
  }, [likedAssets]);

  useEffect(() => {
    const today = new Date().toDateString();
    localStorage.setItem('tradeswipe_stats', JSON.stringify({
      ...sessionStats,
      lastDate: today,
    }));
  }, [sessionStats]);

  const handleSwipeComplete = (asset: Asset, action: SwipeAction) => {
    if (action === 'like' || action === 'superlike') {
      // Check if already in watchlist
      if (!likedAssets.find((a) => a.id === asset.id)) {
        setLikedAssets([...likedAssets, asset]);
      }
    }

    // Open modal on superlike
    if (action === 'superlike') {
      setSelectedAsset(asset);
      setIsModalOpen(true);
    }

    setSessionStats((prev) => {
      const newStats = {
        ...prev,
        [action === 'like' ? 'likes' : action === 'nope' ? 'nopes' : 'superlikes']:
          prev[action === 'like' ? 'likes' : action === 'nope' ? 'nopes' : 'superlikes'] + 1,
        swipesToday: prev.swipesToday + 1,
      };

      // Check for achievements
      const newLikes = action === 'like' ? prev.likes + 1 : prev.likes;
      const newSuperlikes = action === 'superlike' ? prev.superlikes + 1 : prev.superlikes;
      
      if (newLikes === 5) {
        setCelebration({ message: '5 Likes! Keep it up!', emoji: '🎯' });
      } else if (newLikes === 10) {
        setCelebration({ message: 'Like Master! 10 Likes!', emoji: '👑' });
        triggerFireworks();
      } else if (newSuperlikes === 3) {
        setCelebration({ message: 'Superliker! 3 Superlikes!', emoji: '⭐' });
      } else if (newSuperlikes === 5) {
        setCelebration({ message: 'Superstar! 5 Superlikes!', emoji: '🌟' });
        triggerFireworks();
      }

      return newStats;
    });
  };

  const handleOrderConfirm = (order: OrderData) => {
    // Show confirmation toast
    setOrderConfirmation({
      side: order.side,
      volume: order.volume,
      ticker: order.asset.ticker,
      price: order.price,
    });
    setShowToast(true);
    // In a real app, you would send this order to your API
    console.log('Order placed:', order);
  };

  const handleViewPortfolio = () => {
    setShowToast(false);
    setActiveTab('watchlist');
    // In a real app, navigate to portfolio view
  };

  const handleSetPriceAlert = () => {
    setShowToast(false);
    // In a real app, open price alert modal
    alert('Price alert feature coming soon!');
  };

  const handleRemoveFromWatchlist = (assetId: string) => {
    setLikedAssets(likedAssets.filter((a) => a.id !== assetId));
  };

  return (
    <div className="min-h-screen bg-green-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.h1 
            className="text-6xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-3"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            💎 TradeSwipe 🚀
          </motion.h1>
          <p className="text-gray-700 text-lg font-semibold mb-4">Swipe through meme coin news! 📈</p>
        </div>

        {/* Tabs - Gamified */}
        <div className="flex justify-center gap-4 mb-8">
          <motion.button
            onClick={() => setActiveTab('swipe')}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`px-8 py-4 rounded-2xl font-black text-lg transition-all border-4 ${
              activeTab === 'swipe'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-2xl border-white'
                : 'bg-white/80 text-gray-700 hover:bg-white border-gray-300 shadow-lg'
            }`}
            style={activeTab === 'swipe' ? { boxShadow: '0 10px 30px rgba(139, 92, 246, 0.5)' } : {}}
          >
            🎯 Swipe
          </motion.button>
          <motion.button
            onClick={() => setActiveTab('watchlist')}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`px-8 py-4 rounded-2xl font-black text-lg transition-all relative border-4 ${
              activeTab === 'watchlist'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-2xl border-white'
                : 'bg-white/80 text-gray-700 hover:bg-white border-gray-300 shadow-lg'
            }`}
            style={activeTab === 'watchlist' ? { boxShadow: '0 10px 30px rgba(37, 99, 235, 0.5)' } : {}}
          >
            ⭐ Watchlist
            {likedAssets.length > 0 && (
              <motion.span 
                className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm rounded-full w-8 h-8 flex items-center justify-center shadow-lg border-2 border-white font-bold"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {likedAssets.length}
              </motion.span>
            )}
          </motion.button>
          <motion.a
            href="/news"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 rounded-2xl font-black text-lg transition-all bg-white/80 text-gray-700 hover:bg-white border-4 border-gray-300 shadow-lg"
          >
            📰 News
          </motion.a>
        </div>

        {/* Side Content - Desktop Only */}
        {activeTab === 'swipe' && <SideContent assets={mockAssets} />}

        {/* Main Content */}
        <div className="flex justify-center relative z-10">
          {/* Main Swipe/Watchlist Area - Centered */}
          <div className="w-full max-w-2xl">
            {activeTab === 'swipe' ? (
              <div className="h-[700px] mx-auto relative">
                <Deck assets={mockAssets} onSwipeComplete={handleSwipeComplete} />
              </div>
            ) : (
              <div className="max-w-2xl mx-auto">
                <Watchlist likedAssets={likedAssets} onRemove={handleRemoveFromWatchlist} />
              </div>
            )}
          </div>
        </div>

        {/* Session Stats - Fixed Bottom Right */}
        {activeTab === 'swipe' && (
          <div className="fixed bottom-6 right-6 z-40">
            <SessionStats {...sessionStats} />
          </div>
        )}
      </div>

      {/* Exchange Execution Modal */}
      <ExchangeExecutionModal
        asset={selectedAsset}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAsset(null);
        }}
        onConfirm={handleOrderConfirm}
      />

      {/* Order Confirmation Toast */}
      <OrderConfirmationToast
        order={orderConfirmation}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
        onViewPortfolio={handleViewPortfolio}
        onSetPriceAlert={handleSetPriceAlert}
      />

      {/* Celebration Messages */}
      {celebration && (
        <CelebrationMessage
          message={celebration.message}
          emoji={celebration.emoji}
          isVisible={!!celebration}
          onClose={() => setCelebration(null)}
        />
      )}
    </div>
  );
}

