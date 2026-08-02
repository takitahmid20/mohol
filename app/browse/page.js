import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ContentCard from "../../components/ContentCard";
import ContentModal from "../../components/ContentModal";
import styles from "./page.module.css";
import Link from "next/link";

const { getAllContent, getContentById } = require('../../lib/db');

function getCategoryInfo(rawCategory) {
  if (!rawCategory) return { category: null, label: "All Content" };
  const norm = rawCategory.toLowerCase().trim();
  if (norm === 'movie' || norm === 'movies') {
    return { category: 'movie', label: 'Movies' };
  }
  if (norm === 'tvshow' || norm === 'tv show' || norm === 'tvshows' || norm === 'tv shows') {
    return { category: 'tvshow', label: 'TV Shows' };
  }
  if (norm === 'original' || norm === 'originals') {
    return { category: 'original', label: 'Originals' };
  }
  return { category: null, label: "All Content" };
}

export async function generateMetadata({ searchParams }) {
  const { category: rawCategory } = await searchParams;
  const { label } = getCategoryInfo(rawCategory);
  
  return {
    title: `${label} - Mohol`,
    description: "Browse our extensive library of movies and TV shows.",
  };
}

export default async function BrowsePage({ searchParams }) {
  const { category: rawCategory, q, show } = await searchParams;
  const { category, label } = getCategoryInfo(rawCategory);
  
  // Fetch content based on category filter & search query
  const filters = {};
  if (category) filters.category = category;
  if (q) filters.search = q;
  
  const [content, modalContent] = await Promise.all([
    getAllContent(filters),
    show ? getContentById(show) : Promise.resolve(null)
  ]);
  
  let pageTitle = label;
  if (q) {
    pageTitle = `Search Results for "${q}"`;
  }

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>{pageTitle}</h1>
            
            <div className={styles.tabs}>
              <Link 
                href="/browse" 
                className={`${styles.tab} ${(!category) ? styles.activeTab : ""}`}
              >
                All
              </Link>
              <Link 
                href="/browse?category=movie" 
                className={`${styles.tab} ${category === "movie" ? styles.activeTab : ""}`}
              >
                Movies
              </Link>
              <Link 
                href="/browse?category=tvshow" 
                className={`${styles.tab} ${category === "tvshow" ? styles.activeTab : ""}`}
              >
                TV Shows
              </Link>
              <Link 
                href="/browse?category=original" 
                className={`${styles.tab} ${category === "original" ? styles.activeTab : ""}`}
              >
                Originals
              </Link>
            </div>
          </div>

          {content.length > 0 ? (
            <div className={styles.grid}>
              {content.map(item => (
                <ContentCard key={item.id} content={item} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>No content found.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      {modalContent && <ContentModal content={modalContent} />}
    </>
  );
}
