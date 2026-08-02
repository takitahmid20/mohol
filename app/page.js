import styles from "./page.module.css";
import Navbar from "../components/Navbar";
import HeroBanner from "../components/HeroBanner";
import ContentRow from "../components/ContentRow";
import OriginalsGrid from "../components/OriginalsGrid";
import ContinueWatching from "../components/ContinueWatching";
import Top10Row from "../components/Top10Row";
import Footer from "../components/Footer";
import ContentModal from "../components/ContentModal";
import Link from "next/link";

const { getFeaturedItems, getTrending, getOriginals, getContinueWatching, getTop10, getContentById } = require('../lib/db');

export default async function Home({ searchParams }) {
  const { show } = await searchParams;

  // Await database queries concurrently for network speed
  const [featured, trending, originals, continueWatching, top10, modalContent] = await Promise.all([
    getFeaturedItems(12),
    getTrending(10),
    getOriginals(5),
    getContinueWatching(6),
    getTop10(),
    show ? getContentById(show) : Promise.resolve(null)
  ]);

  const hasContent = featured.length > 0 || trending.length > 0 || originals.length > 0 || continueWatching.length > 0 || top10.length > 0;

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        {hasContent ? (
          <>
            <HeroBanner content={featured} />
            {trending.length > 0 && <ContentRow title="Trending Now" items={trending} />}
            {originals.length > 0 && <OriginalsGrid items={originals} />}
            {continueWatching.length > 0 && <ContinueWatching items={continueWatching} />}
            {top10.length > 0 && <Top10Row items={top10} />}
          </>
        ) : (
          <div className={styles.emptyState}>
            <p>No content yet. Visit <Link href="/admin">/admin</Link> to add your first video!</p>
          </div>
        )}
      </main>
      <Footer />
      {modalContent && <ContentModal content={modalContent} />}
    </>
  );
}
