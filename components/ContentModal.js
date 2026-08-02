'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import styles from './ContentModal.module.css';

export default function ContentModal({ content, onClose }) {
  const dialogRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (content && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [content]);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.close();
    }
    const params = new URLSearchParams(searchParams.toString());
    params.delete('show');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    if (onClose) onClose();
  };

  if (!content) return null;

  const imageUrl = content.thumbnail_url || (content.youtube_id ? `https://img.youtube.com/vi/${content.youtube_id}/maxresdefault.jpg` : '/images/Image_1280x800.png');

  return (
    <dialog ref={dialogRef} className={styles.modal} onClose={handleClose}>
      <div className={styles.contentWrap}>
        <button className={styles.closeBtn} onClick={handleClose} aria-label="Close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        <div className={styles.header}>
          <img src={imageUrl} alt={content.title} className={styles.heroImage} />
          <div className={styles.headerGradient}></div>
        </div>
        <div className={styles.body}>
          <div className={styles.metaRow}>
            <span className={styles.year}>{content.year || '2024'}</span>
            <span className={styles.rating}>{content.rating || 'TV-MA'}</span>
            <span className={styles.genre}>{content.genre || 'Drama'}</span>
          </div>
          <h2 className={styles.title}>{content.title}</h2>
          <p className={styles.description}>{content.description}</p>
          
          <Link href={`/watch/${content.id}`} className={styles.playBtn} onClick={handleClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            Play Now
          </Link>
        </div>
      </div>
    </dialog>
  );
}
