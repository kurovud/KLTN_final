import React, { useState } from 'react';
import { formatPrice } from '../../utils/formatPrice';

export default function InstallmentCalculator({ price }) {
  const [prepayPercent, setPrepayPercent] = useState(0.3);
  const [termMonths, setTermMonths] = useState(6);
  const interestRate = 0.01;

  const prepayAmount = price * prepayPercent;
  const loanAmount = price - prepayAmount;
  const monthlyPrincipal = loanAmount / termMonths;
  const monthlyInterest = loanAmount * interestRate;
  const monthlyPayment = monthlyPrincipal + monthlyInterest;

  return (
    <div className='card p-5 mt-4 border border-surface-200'>
      <h3 className='font-bold mb-4 text-ink flex items-center gap-2'>
        Ước tính trả góp
      </h3>
      
      <div className='mb-4'>
        <p className='text-xs font-semibold text-ink-muted mb-2'>Tỷ lệ trả trước</p>
        <div className='flex gap-2'>
          {[0.3, 0.5, 0.7].map(p => (
            <button key={p} onClick={() => setPrepayPercent(p)} 
              className={`btn btn-sm flex-1 ${prepayPercent === p ? 'btn-primary' : 'btn-outline'}`}>
              {p * 100}%
            </button>
          ))}
        </div>
      </div>

      <div className='mb-4'>
        <p className='text-xs font-semibold text-ink-muted mb-2'>Kỳ hạn (Tháng)</p>
        <div className='flex gap-2'>
          {[6, 9, 12].map(m => (
            <button key={m} onClick={() => setTermMonths(m)} 
              className={`btn btn-sm flex-1 ${termMonths === m ? 'btn-primary' : 'btn-outline'}`}>
              {m} Tháng
            </button>
          ))}
        </div>
      </div>

      <div className='text-sm mt-3 border-t border-surface-200 pt-4 space-y-2'>
        <div className='flex justify-between'>
          <span className='text-ink-muted'>Giá sản phẩm:</span>
          <span className='font-medium text-ink'>{formatPrice(price)}</span>
        </div>
        <div className='flex justify-between'>
          <span className='text-ink-muted'>Cần trả trước ({prepayPercent * 100}%):</span>
          <span className='font-medium text-ink'>{formatPrice(prepayAmount)}</span>
        </div>
        <div className='flex justify-between items-center mt-2 pt-2 border-t border-dashed border-surface-200'>
          <span className='font-semibold text-ink'>Góp mỗi tháng:</span>
          <span className='text-brand text-xl font-black'>{formatPrice(monthlyPayment)}</span>
        </div>
      </div>
    </div>
  );
}
