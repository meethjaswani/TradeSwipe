'use client';

import { Asset } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface ExchangeExecutionModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (order: OrderData) => void;
}

interface OrderData {
  asset: Asset;
  side: 'buy' | 'sell';
  volume: number;
  price: number;
}

const ExchangeExecutionModal = ({ asset, isOpen, onClose, onConfirm }: ExchangeExecutionModalProps) => {
  const [volume, setVolume] = useState<string>('1');
  const [currentBid, setCurrentBid] = useState(0);
  const [currentAsk, setCurrentAsk] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset modal when opening/closing
  useEffect(() => {
    if (isOpen && asset) {
      // Reset form when modal opens
      setErrors({});
      
      // Load last used volume
      const lastVolume = localStorage.getItem('tradeswipe_last_volume');
      if (lastVolume) {
        setVolume(lastVolume);
      } else {
        setVolume('1');
      }
    }
  }, [isOpen, asset]);

  // Mock bid/ask from asset price (in real app, this would be live data)
  useEffect(() => {
    if (asset && isOpen) {
      const basePrice = asset.price;
      const spread = basePrice * 0.0002; // 0.02% spread
      const bid = basePrice - spread / 2;
      const ask = basePrice + spread / 2;
      setCurrentBid(bid);
      setCurrentAsk(ask);
    }
  }, [asset, isOpen]);

  // No live price updates - static prices

  // Calculate estimated cost
  const volumeNum = parseFloat(volume) || 0;
  const estimatedCost = volumeNum * currentAsk;
  const feeRate = 0.001; // 0.1% fee
  const estimatedCostWithFees = estimatedCost * (1 + feeRate);
  const availableBalance = 10000; // Mock balance

  // Validation
  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (volumeNum <= 0 || isNaN(volumeNum)) {
      newErrors.volume = 'Volume must be greater than 0';
    }

    if (estimatedCostWithFees > availableBalance) {
      newErrors.balance = 'Insufficient funds for this volume';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (isOpen) {
      validate();
    }
  }, [volume, currentAsk, isOpen]);

  const handleBuy = () => {
    if (!asset || !validate()) return;

    const order: OrderData = {
      asset,
      side: 'buy',
      volume: volumeNum,
      price: currentAsk,
    };

    // Save preferences
    localStorage.setItem('tradeswipe_last_volume', volume);

    onConfirm(order);
    onClose();
  };

  const handleSell = () => {
    if (!asset || !validate()) return;

    const order: OrderData = {
      asset,
      side: 'sell',
      volume: volumeNum,
      price: currentBid,
    };

    localStorage.setItem('tradeswipe_last_volume', volume);

    onConfirm(order);
    onClose();
  };

  const adjustVolume = (delta: number) => {
    const currentVolume = parseFloat(volume) || 0;
    const newVolume = Math.max(0, currentVolume + delta);
    const maxVolume = Math.floor(availableBalance / (currentAsk * (1 + feeRate)));
    setVolume(Math.min(newVolume, maxVolume).toString());
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string, numbers, and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setVolume(value);
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const isValid = Object.keys(errors).length === 0 && volumeNum > 0;

  if (!asset) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {asset.name} ({asset.ticker})
                    </h2>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-3xl font-bold text-gray-900">
                        {formatPrice(currentBid)} | {formatPrice(currentAsk)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div className="p-6 border-b border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => adjustVolume(-1)}
                    className="w-10 h-10 rounded-full border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center text-gray-600 font-bold"
                  >
                    −
                  </button>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={volume}
                    onChange={handleVolumeChange}
                    onBlur={() => {
                      // Ensure minimum value on blur
                      const num = parseFloat(volume);
                      if (isNaN(num) || num <= 0) {
                        setVolume('1');
                      } else {
                        setVolume(num.toString());
                      }
                    }}
                    className="text-2xl font-bold text-center w-32 border-0 focus:outline-none"
                  />
                  <button
                    onClick={() => adjustVolume(1)}
                    className="w-10 h-10 rounded-full border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center text-gray-600 font-bold"
                  >
                    +
                  </button>
                </div>
                {errors.volume && (
                  <p className="text-red-500 text-xs mt-1 text-center">{errors.volume}</p>
                )}
                {errors.balance && (
                  <p className="text-red-500 text-xs mt-1 text-center">{errors.balance}</p>
                )}
              </div>

              {/* Action Bar */}
              <div className="p-6 grid grid-cols-2 gap-4">
                <button
                  onClick={handleSell}
                  disabled={!isValid}
                  className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-gray-900 font-semibold py-4 rounded-xl transition-colors"
                >
                  <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                    <span>🔴</span> Sell
                  </div>
                  <div className="text-red-600 font-bold text-lg">{formatPrice(currentBid)}</div>
                </button>
                <button
                  onClick={handleBuy}
                  disabled={!isValid}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-colors"
                >
                  <div className="text-sm text-blue-100 flex items-center justify-center gap-1">
                    <span>🟢</span> Buy
                  </div>
                  <div className="font-bold text-lg">{formatPrice(currentAsk)}</div>
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ExchangeExecutionModal;

