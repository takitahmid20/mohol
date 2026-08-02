'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = searchParams.get('category');
  const query = searchParams.get('q') || '';

  const [isSearchOpen, setIsSearchOpen] = useState(!!query);
  const [searchVal, setSearchVal] = useState(query);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep search input value in sync with URL queries
  useEffect(() => {
    setSearchVal(query);
    if (query) {
      setIsSearchOpen(true);
    }
  }, [query]);

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);

    // Live search when already on the browse page
    if (pathname === '/browse') {
      const params = new URLSearchParams(searchParams.toString());
      if (val) {
        params.set('q', val);
      } else {
        params.delete('q');
      }
      // Remove specific show modal if search changes
      params.delete('show');
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (pathname !== '/browse') {
      if (searchVal.trim()) {
        router.push(`/browse?q=${encodeURIComponent(searchVal)}`);
      } else {
        router.push('/browse');
      }
    }
  };

  const handleSearchIconClick = () => {
    if (isSearchOpen && searchVal.trim() && pathname !== '/browse') {
      // Trigger search submit if search is already open and has value
      router.push(`/browse?q=${encodeURIComponent(searchVal)}`);
    } else {
      setIsSearchOpen(!isSearchOpen);
    }
  };

  // Determine active links
  const isHomeActive = pathname === '/';
  const isTVActive = pathname === '/browse' && category === 'tvshow';
  const isMovieActive = pathname === '/browse' && category === 'movie';
  const isNewActive = pathname === '/browse' && !category && !query;
  const isMyListActive = pathname === '/browse' && category === 'mylist';

  return (
    <nav className={`${styles.navbar} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={styles.left}>
        <Link href="/" className={styles.logo}>
          <img src="/images/Mohol_Logo_40x40.png" alt="Mohol Logo" width="40" height="40" />
        </Link>
        <div className={`${styles.navLinks} ${isMobileMenuOpen ? styles.mobileOpen : ''}`}>
          <Link href="/" className={`${styles.link} ${isHomeActive ? styles.active : ''}`}>Home</Link>
          <Link href="/browse?category=tvshow" className={`${styles.link} ${isTVActive ? styles.active : ''}`}>TV Shows</Link>
          <Link href="/browse?category=movie" className={`${styles.link} ${isMovieActive ? styles.active : ''}`}>Movies</Link>
          <Link href="/browse" className={`${styles.link} ${isNewActive ? styles.active : ''}`}>New & Popular</Link>
          <Link href="/browse?category=mylist" className={`${styles.link} ${isMyListActive ? styles.active : ''}`}>My List</Link>
        </div>
      </div>
      <div className={styles.right}>
        <form onSubmit={handleSearchSubmit} className={`${styles.searchForm} ${isSearchOpen ? styles.open : ''}`}>
          <button type="button" className={styles.iconBtn} onClick={handleSearchIconClick} aria-label="Search">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          <input
            ref={searchInputRef}
            type="text"
            className={`${styles.searchInput} ${isSearchOpen ? styles.inputOpen : ''}`}
            placeholder="Titles, genres..."
            value={searchVal}
            onChange={handleSearchChange}
          />
        </form>

        <button className={styles.iconBtn} aria-label="Notifications">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
        </button>
        
        <Link href="/admin">
          <div className={styles.avatar} title="Admin Dashboard"></div>
        </Link>

        <button className={styles.mobileMenuBtn} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      {/* Mobile Bottom Navigation Bar (Netflix & Amazon style) */}
      <div className={styles.bottomNav}>
        <Link href="/" className={`${styles.bottomNavLink} ${pathname === '/' ? styles.bottomNavLinkActive : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>Home</span>
        </Link>
        <Link href="/browse?category=tvshow" className={`${styles.bottomNavLink} ${(pathname === '/browse' && category === 'tvshow') ? styles.bottomNavLinkActive : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="15" x="2" y="7" rx="2" ry="2"/>
            <path d="m17 2-5 5-5-5"/>
          </svg>
          <span>TV Shows</span>
        </Link>
        <Link href="/browse?category=movie" className={`${styles.bottomNavLink} ${(pathname === '/browse' && category === 'movie') ? styles.bottomNavLinkActive : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2"/>
            <path d="M7 3v18"/>
            <path d="M17 3v18"/>
            <path d="M3 9h18"/>
            <path d="M3 15h18"/>
          </svg>
          <span>Movies</span>
        </Link>
        <Link href="/continue" className={`${styles.bottomNavLink} ${pathname === '/continue' ? styles.bottomNavLinkActive : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polygon points="10 8 16 12 10 16 10 8"/>
          </svg>
          <span>Continue</span>
        </Link>
        <Link href="/browse" className={`${styles.bottomNavLink} ${(pathname === '/browse' && !category) ? styles.bottomNavLinkActive : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <span>Search</span>
        </Link>
      </div>
    </nav>
  );
}
