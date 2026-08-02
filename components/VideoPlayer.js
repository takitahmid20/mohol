'use client';
import React, { useEffect } from 'react';
import styles from './VideoPlayer.module.css';

export default function VideoPlayer({ contentId, youtubeId, title }) {
  useEffect(() => {
    if (!contentId) return;

    // Report initial watching progress (e.g. 10%) to register in Continue Watching
    fetch(`/api/content/${contentId}/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ progress: 10 })
    }).catch(err => console.error('Failed to update progress:', err));
  }, [contentId]);

  if (!youtubeId) return <div className={styles.fallback}>No video available</div>;
  
  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`;

  return (
    <div className={styles.container}>
      <div className={styles.aspectRatioWrapper}>
        <iframe
          src={embedUrl}
          title={title || 'Video Player'}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={styles.iframe}
        ></iframe>
      </div>
    </div>
  );
}
