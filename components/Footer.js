import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  const links = [
    'Audio Description', 'Help Center', 'Gift Cards', 'Media Center',
    'Investor Relations', 'Jobs', 'Terms of Use', 'Privacy',
    'Legal Notices', 'Cookie Preferences', 'Corporate Information', 'Contact Us'
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div className={styles.brand}>Mohol</div>
          <div className={styles.socials}>
            <div className={styles.socialIcon}></div>
            <div className={styles.socialIcon}></div>
            <div className={styles.socialIcon}></div>
          </div>
        </div>
        
        <div className={styles.linksGrid}>
          {links.map((link, idx) => (
            <Link href="#" key={idx} className={styles.link}>{link}</Link>
          ))}
        </div>
        
        <div className={styles.bottomSection}>
          <button className={styles.serviceCodeBtn}>Service Code</button>
          <p className={styles.copyright}>© {new Date().getFullYear()} Mohol Streaming Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
