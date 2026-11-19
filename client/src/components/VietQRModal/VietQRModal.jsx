import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, Copy, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPrice } from '../../utils/formatPrice.js';

export default function VietQRModal({ isOpen, onClose, order }) {
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !order) return null;

  // Assuming specific banking info, normally from env or settings
  const BANK_ID = 'mbbank';
  const ACCOUNT_NO = '1234567890';
  const ACCOUNT_NAME = 'LAPTOPAI VN';
  const amount = order.totalPrice;
  const description = `Thanh toan don hang ${order.id}`;

  // VietQR generation endpoint via vietqr.io
  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast('success', `Đã copy ${label}`);
  };

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-2 text-ink-muted hover:bg-surface-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50">
              <QrCode className="h-6 w-6 text-brand" />
            </div>
            <h2 className="text-xl font-black text-ink">Thanh toán chuyển khoản</h2>
            <p className="mt-1 text-sm text-ink-muted">Quét mã QR qua ứng dụng ngân hàng hoặc MoMo</p>
          </div>

          <div className="mb-6 flex justify-center">
            <div className="overflow-hidden rounded-2xl border-4 border-brand p-2 shadow-lg">
              <img src={qrUrl} alt="VietQR" className="h-48 w-48 object-contain" />
            </div>
          </div>

          <div className="space-y-3 rounded-xl bg-surface-50 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Ngân hàng:</span>
              <span className="font-semibold text-ink">MB Bank</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Chủ tài khoản:</span>
              <span className="font-semibold text-ink">{ACCOUNT_NAME}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Số tài khoản:</span>
              <div className="flex items-center gap-2">
                <span className="font-black text-brand">{ACCOUNT_NO}</span>
                <button onClick={() => copyToClipboard(ACCOUNT_NO, 'Số tài khoản')} className="text-ink-faint hover:text-brand">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Số tiền:</span>
              <span className="font-bold text-red-500">{formatPrice(amount)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-surface-200 pt-2">
              <span className="text-ink-muted">Nội dung CK:</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink">{description}</span>
                <button onClick={() => copyToClipboard(description, 'Nội dung CK')} className="text-ink-faint hover:text-brand">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          
          <button onClick={onClose} className="btn btn-primary mt-6 w-full justify-center">
            <CheckCircle2 className="h-4 w-4" /> Tôi đã thanh toán
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
