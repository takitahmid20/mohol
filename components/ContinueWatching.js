import React from 'react';
import Link from 'next/link';
import styles from './ContinueWatching.module.css';

export default function ContinueWatching({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Continue Watching</h2>
        <Link href="/continue" className={styles.viewAll}>View All</Link>
      </div>
      <div className={styles.scrollContainer}>
        {items.map((item, idx) => {
          const imageUrl = item.thumbnail_url || (item.youtube_id ? `https://img.youtube.com/vi/${item.youtube_id}/mqdefault.jpg` : '/images/Image_1280x800.png');
          const progress = item.watch_progress || 50;
          return (
            <Link href={`/watch/${item.id}`} key={item.id || idx} className={styles.cardWrap}>
              <div className={styles.card}>
                <img src={imageUrl} alt={item.title} className={styles.image} loading="lazy" />
                <div className={styles.overlay}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </div>
                <div className={styles.progressBarWrap}>
                  <div className={styles.progressBar} style={{ width: `${progress}%` }}></div>
                </div>
              </div>
              <div className={styles.info}>
                <div className={styles.textWrap}>
                  <h4 className={styles.itemTitle}>{item.title}</h4>
                  <p className={styles.seasonInfo}>{item.seasonInfo || 'S1 : E1'}</p>
                </div>
                <button className={styles.infoIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                </button>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
