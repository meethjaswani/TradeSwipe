'use client';

import { Asset, SwipeAction } from '@/types';
import { motion } from 'framer-motion';

interface WatchlistProps {
  likedAssets: Asset[];
  onRemove: (assetId: string) => void;
}

const Watchlist = ({ likedAssets, onRemove }: WatchlistProps) => {
  if (likedAssets.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📋</div>
        <p className="text-gray-600 text-lg">No assets in your watchlist yet.</p>
        <p className="text-gray-500 text-sm mt-2">Swipe right (→ ❤️) to add assets!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {likedAssets.map((asset) => (
        <motion.div
          key={asset.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-4 hover:bg-gray-50 transition-colors border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                {asset.ticker.substring(0, 2)}
              </div>
              <div>
                <h3 className="text-gray-900 font-semibold">{asset.name}</h3>
                <p className="text-gray-500 text-sm">${asset.ticker}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-gray-900 font-semibold">${asset.price.toFixed(2)}</div>
              <div
                className={`text-sm ${
                  asset.change24h >= 0 ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {asset.change24h >= 0 ? '+' : ''}
                {asset.change24h.toFixed(2)}%
              </div>
            </div>
            <button
              onClick={() => onRemove(asset.id)}
              className="ml-4 text-gray-400 hover:text-red-500 transition-colors text-2xl font-light"
            >
              ×
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Watchlist;

