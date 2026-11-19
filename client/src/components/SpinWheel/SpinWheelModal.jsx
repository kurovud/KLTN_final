import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

const VOUCHERS = ['LAPTOP10', 'NEWUSER', 'SUMMER20', '100k Point', 'LAPTOP10', 'NEWUSER'];

export default function SpinWheelModal({ isOpen, onClose }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !spinning) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, spinning]);

  const handleSpin = () => {
    if (spinning || result) return;
    setSpinning(true);
    
    // Random spin between 5 to 10 full rotations
    const spins = Math.floor(Math.random() * 5) + 5;
    const randomVoucherIndex = Math.floor(Math.random() * VOUCHERS.length);
    const sliceAngle = 360 / VOUCHERS.length;
    
    const finalAngle = spins * 360 + (randomVoucherIndex * sliceAngle);
    
    setRotation(rotation + finalAngle);

    setTimeout(() => {
      setSpinning(false);
      setResult(VOUCHERS[VOUCHERS.length - 1 - randomVoucherIndex]);
      showToast('success', `Bạn nhận được Voucher: ${VOUCHERS[VOUCHERS.length - 1 - randomVoucherIndex]}`);
    }, 4000);
  };

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => !spinning && onClose()}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-2xl z-10 border border-transparent dark:border-slate-700"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            disabled={spinning}
            className="absolute right-4 top-4 rounded-full p-2 text-ink-muted dark:text-slate-400 hover:bg-surface-100 dark:hover:bg-slate-700 hover:text-ink dark:hover:text-white transition-colors disabled:opacity-30"
          >
            <X className="h-5 w-5" />
          </button>
          
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-brand flex items-center justify-center gap-2">
              <Gift className="h-6 w-6" /> Vòng Quay May Mắn
            </h2>
            <p className="text-sm text-ink-muted dark:text-slate-300 mt-1">Quay ngay nhận quà khủng!</p>
          </div>

          <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-full border-4 border-brand shadow-lg">
            <motion.div
              className="h-full w-full rounded-full"
              style={{
                background: `conic-gradient(
                  #3b82f6 0deg 60deg,
                  #ef4444 60deg 120deg,
                  #10b981 120deg 180deg,
                  #f59e0b 180deg 240deg,
                  #8b5cf6 240deg 300deg,
                  #ec4899 300deg 360deg
                )`
              }}
              animate={{ rotate: rotation }}
              transition={{ duration: 4, ease: "circOut" }}
            />
            {/* Pointer */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -mt-2 h-6 w-6 rotate-45 border-r-4 border-b-4 border-white bg-red-500 shadow-sm" />
            
            {/* Center circle */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white dark:bg-slate-900 shadow-inner flex items-center justify-center">
              <span className="text-xl font-bold text-brand">GO</span>
            </div>
          </div>

          <div className="mt-8 text-center">
            {result ? (
              <div className="animate-bounce">
                <p className="text-sm text-ink-muted dark:text-slate-300">Chúc mừng bạn trúng:</p>
                <p className="text-2xl font-black text-amber-500">{result}</p>
              </div>
            ) : (
              <button
                onClick={handleSpin}
                disabled={spinning}
                className="btn btn-primary w-full justify-center text-lg shadow-brand-md"
              >
                {spinning ? 'Đang quay...' : 'Thử vận may ngay'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
