'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import styles from './ContentCard.module.css';

export default function ContentCard({ content, variant = 'poster' }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { id, title, thumbnail_url, youtube_id } = content;
  const imageUrl = thumbnail_url || (youtube_id ? `https://img.youtube.com/vi/${youtube_id}/mqdefault.jpg` : '/images/Image_1280x800.png');
  
  // Build query parameter URL to open modal, keeping search/filter states
  const params = new URLSearchParams(searchParams.toString());
  params.set('show', id);
  const modalUrl = `${pathname}?${params.toString()}`;

  // If on the watch page, click triggers direct playback instead of detailed modal
  const isWatchPage = pathname && pathname.startsWith('/watch');
  const cardUrl = isWatchPage ? `/watch/${id || 'default'}` : modalUrl;

  return (
    <Link href={cardUrl} className={`${styles.card} ${styles[variant]}`}>
      <img src={imageUrl} alt={title || 'Content'} className={styles.image} loading="lazy" />
      <div className={styles.overlay}>
        <div className={styles.playIconWrapper}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
        {title && <h3 className={styles.title}>{title}</h3>}
      </div>
    </Link>
  );
}
