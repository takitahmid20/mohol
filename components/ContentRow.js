'use client';
import React, { useRef, useState, useEffect } from 'react';
import ContentCard from './ContentCard';
import styles from './ContentRow.module.css';

export default function ContentRow({ title, items, cardType = 'poster' }) {
  const rowRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth);
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [items]);

  const scroll = (direction) => {
    if (rowRef.current) {
      const { clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth + 100 : clientWidth - 100;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className={styles.rowContainer}>
      <h2 className={styles.rowTitle}>
        {title} <span className={styles.chevronIcon}>›</span>
      </h2>
      <div className={styles.sliderWrap}>
        {showLeftArrow && (
          <button className={`${styles.arrow} ${styles.leftArrow}`} onClick={() => scroll('left')} aria-label="Scroll left">
            ‹
          </button>
        )}
        <div className={styles.scrollContainer} ref={rowRef} onScroll={handleScroll}>
          {items.map((item, idx) => (
            <ContentCard key={item.id || idx} content={item} variant={cardType} />
          ))}
        </div>
        {showRightArrow && (
          <button className={`${styles.arrow} ${styles.rightArrow}`} onClick={() => scroll('right')} aria-label="Scroll right">
            ›
          </button>
        )}
      </div>
    </div>
  );
}
