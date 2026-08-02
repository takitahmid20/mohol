import React from 'react';
import Link from 'next/link';
import styles from './OriginalsGrid.module.css';

export default function OriginalsGrid({ items }) {
  if (!items || items.length < 4) return null;

  const [large, medium, small1, small2] = items;

  const renderCard = (item, className, showBadge = false) => {
    const imageUrl = item.thumbnail_url || (item.youtube_id ? `https://img.youtube.com/vi/${item.youtube_id}/maxresdefault.jpg` : '/images/Image_1280x800.png');
    return (
      <Link href={`/watch/${item.id}`} className={`${styles.card} ${className}`}>
        <img src={imageUrl} alt={item.title} className={styles.image} loading="lazy" />
        <div className={styles.gradient}></div>
        <div className={styles.content}>
          {showBadge && <span className={styles.badge}>NEW SEASON</span>}
          <h3 className={styles.title}>{item.title}</h3>
          {item.description && <p className={styles.description}>{item.description}</p>}
        </div>
      </Link>
    );
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>Mohol Originals</h2>
      <div className={styles.grid}>
        {renderCard(large, styles.largeCard, true)}
        {renderCard(medium, styles.mediumCard)}
        {renderCard(small1, styles.smallCard1)}
        {renderCard(small2, styles.smallCard2)}
      </div>
    </div>
  );
}
