'use client';

import { useState, useEffect, useCallback } from 'react';
import { Asset, SwipeAction } from '@/types';
import Card from './Card';
import { motion, AnimatePresence } from 'framer-motion';
import { triggerConfetti } from '@/utils/confetti';

interface DeckProps {
  assets: Asset[];
  onSwipeComplete: (asset: Asset, action: SwipeAction) => void;
}

const Deck = ({ assets, onSwipeComplete }: DeckProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipedAssets, setSwipedAssets] = useState<Asset[]>([]);
  const [history, setHistory] = useState<{ asset: Asset; action: SwipeAction }[]>([]);

  const handleSwipe = useCallback((action: SwipeAction) => {
    if (currentIndex >= assets.length) return;

    const currentAsset = assets[currentIndex];
    setHistory([...history, { asset: currentAsset, action }]);
    setSwipedAssets([...swipedAssets, currentAsset]);
    
    // Trigger confetti for positive actions
    if (action === 'like' || action === 'superlike') {
      triggerConfetti(action);
    }
    
    onSwipeComplete(currentAsset, action);
    
    // Delay removal to allow exit animation
    setTimeout(() => {
      setCurrentIndex(currentIndex + 1);
    }, 300);
  }, [currentIndex, assets, history, swipedAssets, onSwipeComplete]);

  const handleRewind = useCallback(() => {
    if (history.length === 0) return;
    
    const lastSwipe = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setSwipedAssets(swipedAssets.slice(0, -1));
    setCurrentIndex(currentIndex - 1);
  }, [history, swipedAssets, currentIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleSwipe('like');
      } else if (e.key === 'ArrowLeft') {
        handleSwipe('nope');
      } else if (e.key === 'ArrowUp') {
        handleSwipe('superlike');
      } else if (e.key === 'Backspace') {
        handleRewind();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleSwipe, handleRewind]);

  const visibleCards = assets.slice(currentIndex, currentIndex + 3);
  const remaining = assets.length - currentIndex;

  if (remaining === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            All done! 🚀
          </h2>
          <p className="text-gray-600 mb-2">You've swiped through all available assets.</p>
          <p className="text-gray-500 text-sm">Come back tomorrow for more! 💎</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative w-full max-w-lg h-full">
        <AnimatePresence>
          {visibleCards.map((asset, idx) => (
            <Card
              key={asset.id}
              asset={asset}
              onSwipe={handleSwipe}
              index={idx}
              isTop={idx === 0}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Deck;

