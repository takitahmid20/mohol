import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ContentCard from "../../components/ContentCard";
import ContentModal from "../../components/ContentModal";
import styles from "./page.module.css";

const { getContinueWatching, getContentById } = require('../../lib/db');

export const metadata = {
  title: "Continue Watching - Mohol",
  description: "Pick up right where you left off.",
};

export default async function ContinueWatchingPage({ searchParams }) {
  const { show } = await searchParams;
  
  // Fetch content concurrently
  const [content, modalContent] = await Promise.all([
    getContinueWatching(100),
    show ? getContentById(show) : Promise.resolve(null)
  ]);

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>Continue Watching</h1>
          </div>

          {content.length > 0 ? (
            <div className={styles.grid}>
              {content.map(item => (
                <ContentCard key={item.id} content={item} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>You don't have any videos in progress.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      {modalContent && <ContentModal content={modalContent} />}
    </>
  );
}
