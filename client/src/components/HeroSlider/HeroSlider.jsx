import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HeroSlider.css';

const banners = [
  { id: 1, title: 'Gaming Laptops Sale', image: '/images/banner1.jpg' },
  { id: 2, title: 'New Arrival: MacBooks', image: '/images/banner2.jpg' },
  { id: 3, title: 'Back to School Deals', image: '/images/banner3.jpg' }
];

const HeroSlider = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrent(current === banners.length - 1 ? 0 : current + 1);
  const prevSlide = () => setCurrent(current === 0 ? banners.length - 1 : current - 1);

  return (
    <div className="hero-slider">
      {banners.map((slide, index) => (
        <div key={slide.id} className={index === current ? 'slide active' : 'slide'}>
          {index === current && (
            <div className="slide-content" style={{ backgroundImage: `url(${slide.image})` }}>
              <div className="slider-overlay">
                <h2>{slide.title}</h2>
                <Link to="/shop" className="btn-explore">Khám phá ngay</Link>
              </div>
            </div>
          )}
        </div>
      ))}
      <button className="slider-arrow prev" onClick={prevSlide}>&#10094;</button>
      <button className="slider-arrow next" onClick={nextSlide}>&#10095;</button>
      <div className="slider-dots">
        {banners.map((_, index) => (
          <span key={index} className={index === current ? 'dot active' : 'dot'} onClick={() => setCurrent(index)}></span>
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
