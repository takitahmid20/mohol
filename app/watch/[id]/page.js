import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import VideoPlayer from "../../../components/VideoPlayer";
import ContentRow from "../../../components/ContentRow";
import styles from "./page.module.css";
import Link from "next/link";

const { getContentById, getAllContent } = require('../../../lib/db');

export async function generateMetadata({ params }) {
  const { id } = await params;
  const content = getContentById(id);
  
  if (!content) {
    return {
      title: "Content Not Found - Mohol",
    };
  }

  return {
    title: `${content.title} - Watch on Mohol`,
    description: content.description,
  };
}

export default async function WatchPage({ params }) {
  const { id } = await params;
  const content = await getContentById(id);

  if (!content) {
    return (
      <>
        <Navbar />
        <main className={styles.main}>
          <div className={styles.notFound}>
            <h1>Content not found</h1>
            <p>The video you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Link href="/" className={styles.homeLink}>Back to Home</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Get related content (same category)
  const allCategoryContent = await getAllContent({ category: content.category });
  const relatedContent = allCategoryContent
    .filter(item => item.id !== content.id)
    .slice(0, 10);

  const genres = content.genre ? content.genre.split(',').map(g => g.trim()) : [];

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <VideoPlayer contentId={content.id} youtubeId={content.youtube_id} title={content.title} />
        
        <div className={styles.contentInfo}>
          <h1 className={styles.title}>{content.title}</h1>
          
          <div className={styles.meta}>
            <span className={styles.rating}>{content.rating || 'NR'}</span>
            <span>{content.year}</span>
            <span>{content.duration}</span>
            <span>{content.category}</span>
          </div>

          <div className={styles.genres}>
            {genres.map(genre => (
              <span key={genre} className={styles.genreBadge}>{genre}</span>
            ))}
          </div>

          <p className={styles.description}>{content.description}</p>
        </div>

        {relatedContent.length > 0 && (
          <div className={styles.relatedSection}>
            <ContentRow title="More Like This" items={relatedContent} />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
