'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import styles from './HeroBanner.module.css';

const defaultContent = {
  title: 'Unlimited Entertainment',
  description: 'Watch anywhere. Cancel anytime. Dive into an endless array of movies, TV shows, and original content tailored just for you.',
  thumbnail_url: '/images/Image_1280x800.png',
  id: 'default'
};

export default function HeroBanner({ content }) {
  const slides = useMemo(() => {
    const items = Array.isArray(content) ? content : content ? [content] : [];
    const normalized = items.length > 0 ? items : [defaultContent];

    return normalized.map((item) => ({
      ...item,
      thumbnail_url: item.thumbnail_url || (item.youtube_id ? `https://img.youtube.com/vi/${item.youtube_id}/maxresdefault.jpg` : defaultContent.thumbnail_url)
    }));
  }, [content]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeActiveIndex = Math.min(activeIndex, slides.length - 1);
  const activeSlide = slides[safeActiveIndex] || slides[0];
  const hasMultipleSlides = slides.length > 1;

  useEffect(() => {
    if (!hasMultipleSlides) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [hasMultipleSlides, slides.length]);

  const goToSlide = (index) => {
    setActiveIndex((index + slides.length) % slides.length);
  };

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getModalUrl = (slideId) => {
    if (!slideId || slideId === 'default') return '/browse';
    const params = new URLSearchParams(searchParams.toString());
    params.set('show', slideId);
    return `${pathname}?${params.toString()}`;
  };

  return (
    <section className={styles.heroContainer} aria-label="Featured films">
      <div className={styles.sliderTrack} style={{ transform: `translateX(-${safeActiveIndex * 100}%)` }}>
        {slides.map((slide, index) => (
          <div
            key={slide.id || slide.title || index}
            className={`${styles.heroSlide} ${index === safeActiveIndex ? styles.activeSlide : ''}`}
            style={{ backgroundImage: `url(${slide.thumbnail_url})` }}
            aria-hidden={index !== safeActiveIndex}
          />
        ))}
      </div>
      <div className={styles.overlayBottom}></div>
      <div className={styles.overlayLeft}></div>
      <div className={styles.content} key={activeSlide.id || activeSlide.title}>
        <div className={styles.label}>
          <span className={styles.labelIcon}></span> FEATURED FILM
        </div>
        <h1 className={styles.title}>{activeSlide.title}</h1>
        <div className={styles.meta}>
          {activeSlide.year && <span>{activeSlide.year}</span>}
          {activeSlide.rating && <span>{activeSlide.rating}</span>}
          {(activeSlide.duration || activeSlide.season_info) && <span>{activeSlide.duration || activeSlide.season_info}</span>}
          {activeSlide.genre && <span>{activeSlide.genre}</span>}
        </div>
        <p className={styles.description}>{activeSlide.description}</p>
        <div className={styles.buttons}>
          <Link href={`/watch/${activeSlide.id}`} className={styles.playBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            Play
          </Link>
          <Link href={getModalUrl(activeSlide.id)} className={styles.infoBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            More Info
          </Link>
        </div>
      </div>

      {hasMultipleSlides && (
        <>
          <button type="button" className={`${styles.sideArrow} ${styles.leftArrow}`} onClick={() => goToSlide(safeActiveIndex - 1)} aria-label="Previous featured film">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" className={`${styles.sideArrow} ${styles.rightArrow}`} onClick={() => goToSlide(safeActiveIndex + 1)} aria-label="Next featured film">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
          </button>

          <div className={styles.dots} aria-label="Featured film slides">
            {slides.map((slide, index) => (
              <button
                type="button"
                key={slide.id || index}
                className={`${styles.dot} ${index === safeActiveIndex ? styles.activeDot : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Show ${slide.title}`}
                aria-current={index === safeActiveIndex ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
