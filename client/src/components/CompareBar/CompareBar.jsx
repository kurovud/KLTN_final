import React from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../../context/CompareContext';
import './CompareBar.css';

const CompareBar = () => {
  const { compareList, removeCompare, clearCompare } = useCompare();

  if (compareList.length === 0) return null;

  return (
    <div className="compare-bar">
      <div className="compare-bar-content">
        <div className="compare-items">
          {compareList.map((item) => (
            <div key={item._id} className="compare-item">
              <img src={item.image || (item.images && item.images[0]?.url) || 'placeholder.jpg'} alt={item.name} />
              <div className="compare-item-info">
                <span>{item.name}</span>
                <button onClick={() => removeCompare(item._id)}>X</button>
              </div>
            </div>
          ))}
        </div>
        <div className="compare-actions">
          <button onClick={clearCompare} className="btn-clear">Xóa tất cả</button>
          <Link to="/compare" className="btn-compare-now">So sánh ngay</Link>
        </div>
      </div>
    </div>
  );
};

export default CompareBar;
