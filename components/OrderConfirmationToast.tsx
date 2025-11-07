'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface OrderConfirmationToastProps {
  order: {
    side: 'buy' | 'sell';
    volume: number;
    ticker: string;
    price: number;
  } | null;
  isVisible: boolean;
  onClose: () => void;
  onViewPortfolio: () => void;
  onSetPriceAlert: () => void;
}

const OrderConfirmationToast = ({
  order,
  isVisible,
  onClose,
  onViewPortfolio,
  onSetPriceAlert,
}: OrderConfirmationToastProps) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!order) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 max-w-md w-full mx-4"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">🎉</span>
                <p className="text-sm font-semibold text-gray-900">
                  Order placed!
                </p>
              </div>
              <p className="text-xs text-gray-600">
                {order.side === 'buy' ? '🟢 Buy' : '🔴 Sell'} {order.volume} {order.ticker} @ ${order.price.toFixed(2)}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 ml-2"
            >
              ×
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onViewPortfolio}
              className="flex-1 text-xs font-medium text-blue-600 hover:text-blue-700 py-2 px-3 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-1"
            >
              <span>📊</span> View Portfolio
            </button>
            <button
              onClick={onSetPriceAlert}
              className="flex-1 text-xs font-medium text-purple-600 hover:text-purple-700 py-2 px-3 rounded-lg hover:bg-purple-50 transition-colors flex items-center justify-center gap-1"
            >
              <span>🔔</span> Price Alert
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OrderConfirmationToast;

