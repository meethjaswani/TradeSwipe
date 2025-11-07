'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface CelebrationMessageProps {
  message: string;
  emoji: string;
  isVisible: boolean;
  onClose: () => void;
}

const CelebrationMessage = ({ message, emoji, isVisible, onClose }: CelebrationMessageProps) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -50 }}
          className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 text-white rounded-2xl px-8 py-4 shadow-2xl border-4 border-white"
        >
          <div className="flex items-center gap-3">
            <span className="text-4xl">{emoji}</span>
            <div>
              <p className="text-xl font-bold">{message}</p>
            </div>
            <span className="text-4xl">{emoji}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CelebrationMessage;

