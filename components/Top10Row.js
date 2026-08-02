import React from 'react';
import Link from 'next/link';
import styles from './Top10Row.module.css';

export default function Top10Row({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className={styles.section}>
      <h2 className={styles.title}>Top 10 in your country today</h2>
      <div className={styles.scrollContainer}>
        {items.slice(0, 10).map((item, idx) => {
          const rank = idx + 1;
          const imageUrl = item.thumbnail_url || (item.youtube_id ? `https://img.youtube.com/vi/${item.youtube_id}/mqdefault.jpg` : '/images/Image_1280x800.png');
          return (
            <div key={item.id || idx} className={styles.itemWrap}>
              <div className={styles.rankNumber}>{rank}</div>
              <Link href={`/watch/${item.id}`} className={styles.card}>
                <img src={imageUrl} alt={item.title} className={styles.image} loading="lazy" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
