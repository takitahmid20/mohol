const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const DB_PATH = path.join(process.cwd(), 'mohol.db');
let sqliteDb;

function getSqliteDb() {
  if (!sqliteDb) {
    sqliteDb = new Database(DB_PATH);
    sqliteDb.pragma('journal_mode = WAL');
    sqliteDb.pragma('foreign_keys = ON');
    initializeSqliteDb(sqliteDb);
  }
  return sqliteDb;
}

function initializeSqliteDb(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      youtube_url TEXT NOT NULL,
      youtube_id TEXT NOT NULL,
      thumbnail_url TEXT DEFAULT '',
      category TEXT DEFAULT 'movie' CHECK(category IN ('movie', 'tvshow', 'original')),
      genre TEXT DEFAULT '',
      year INTEGER DEFAULT 2024,
      rating TEXT DEFAULT 'PG-13',
      duration TEXT DEFAULT '',
      season_info TEXT DEFAULT '',
      is_featured INTEGER DEFAULT 0,
      is_trending INTEGER DEFAULT 0,
      is_top10 INTEGER DEFAULT 0,
      top10_rank INTEGER DEFAULT 0,
      is_continue_watching INTEGER DEFAULT 0,
      watch_progress REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

// Extract YouTube video ID
function extractYoutubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// Supabase configuration detection
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isSupabaseConfigured =
  supabaseUrl &&
  supabaseUrl !== 'your_supabase_url_here' &&
  supabaseKey &&
  supabaseKey !== 'your_supabase_anon_key_here' &&
  supabaseKey !== 'your_supabase_service_role_key_here';

let supabase = null;
if (isSupabaseConfigured) {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  console.warn("⚠️ Supabase credentials not found in .env.local. Falling back to local SQLite database.");
}

// Data Mapping Utilities for backwards-compatibility (SQLite uses 0/1 integers, Supabase uses Booleans)
function mapFromSupabase(item) {
  if (!item) return item;
  return {
    ...item,
    is_featured: item.is_featured ? 1 : 0,
    is_trending: item.is_trending ? 1 : 0,
    is_top10: item.is_top10 ? 1 : 0,
    is_continue_watching: item.is_continue_watching ? 1 : 0,
  };
}

function mapToSupabase(data) {
  if (!data) return data;
  const mapped = { ...data };
  if (data.is_featured !== undefined) {
    mapped.is_featured = !!data.is_featured;
  }
  if (data.is_trending !== undefined) {
    mapped.is_trending = !!data.is_trending;
  }
  if (data.is_top10 !== undefined) {
    mapped.is_top10 = !!data.is_top10;
  }
  if (data.is_continue_watching !== undefined) {
    mapped.is_continue_watching = !!data.is_continue_watching;
  }
  return mapped;
}

/** Get all content with optional filters */
async function getAllContent(filters = {}) {
  if (supabase) {
    let query = supabase.from('content').select('*');
    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }
    if (filters.is_featured !== undefined) {
      query = query.eq('is_featured', !!filters.is_featured);
    }
    if (filters.is_trending !== undefined) {
      query = query.eq('is_trending', !!filters.is_trending);
    }
    if (filters.is_top10 !== undefined) {
      query = query.eq('is_top10', !!filters.is_top10);
    }
    if (filters.is_continue_watching !== undefined) {
      query = query.eq('is_continue_watching', !!filters.is_continue_watching);
    }

    if (filters.is_top10) {
      query = query.order('top10_rank', { ascending: true });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    let query = 'SELECT * FROM content';
    const conditions = [];
    const params = [];

    if (filters.category) {
      conditions.push('category = ?');
      params.push(filters.category);
    }
    if (filters.search) {
      conditions.push('(title LIKE ? OR description LIKE ?)');
      params.push(`%${filters.search}%`);
      params.push(`%${filters.search}%`);
    }
    if (filters.is_featured !== undefined) {
      conditions.push('is_featured = ?');
      params.push(filters.is_featured ? 1 : 0);
    }
    if (filters.is_trending !== undefined) {
      conditions.push('is_trending = ?');
      params.push(filters.is_trending ? 1 : 0);
    }
    if (filters.is_top10 !== undefined) {
      conditions.push('is_top10 = ?');
      params.push(filters.is_top10 ? 1 : 0);
    }
    if (filters.is_continue_watching !== undefined) {
      conditions.push('is_continue_watching = ?');
      params.push(filters.is_continue_watching ? 1 : 0);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    if (filters.is_top10) {
      query += ' ORDER BY top10_rank ASC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
    }

    return db.prepare(query).all(...params);
  }
}

/** Get single content by ID */
async function getContentById(id) {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('id', id).single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return mapFromSupabase(data);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  }
}

/** Get featured content for hero banner */
async function getFeatured() {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('is_featured', true).order('updated_at', { ascending: false }).limit(1).single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return mapFromSupabase(data);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE is_featured = 1 ORDER BY updated_at DESC LIMIT 1').get();
  }
}

/** Get featured content for hero slider */
async function getFeaturedItems(limit = 8) {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('is_featured', true).order('updated_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE is_featured = 1 ORDER BY updated_at DESC LIMIT ?').all(limit);
  }
}

/** Get trending content */
async function getTrending(limit = 10) {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('is_trending', true).order('created_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE is_trending = 1 ORDER BY created_at DESC LIMIT ?').all(limit);
  }
}

/** Get originals */
async function getOriginals(limit = 5) {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('category', 'original').order('created_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE category = ? ORDER BY created_at DESC LIMIT ?').all('original', limit);
  }
}

/** Get continue watching */
async function getContinueWatching(limit = 6) {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('is_continue_watching', true).order('updated_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE is_continue_watching = 1 ORDER BY updated_at DESC LIMIT ?').all(limit);
  }
}

/** Get Top 10 */
async function getTop10() {
  if (supabase) {
    const { data, error } = await supabase.from('content').select('*').eq('is_top10', true).order('top10_rank', { ascending: true }).limit(10);
    if (error) throw error;
    return (data || []).map(mapFromSupabase);
  } else {
    const db = getSqliteDb();
    return db.prepare('SELECT * FROM content WHERE is_top10 = 1 ORDER BY top10_rank ASC LIMIT 10').all();
  }
}

/** Add new content */
async function addContent(data) {
  const youtubeId = extractYoutubeId(data.youtube_url);
  if (!youtubeId) {
    throw new Error('Invalid YouTube URL');
  }

  if (supabase) {
    const insertData = mapToSupabase({
      title: data.title,
      description: data.description || '',
      youtube_url: data.youtube_url,
      youtube_id: youtubeId,
      thumbnail_url: data.thumbnail_url || '',
      category: data.category || 'movie',
      genre: data.genre || '',
      year: data.year || 2024,
      rating: data.rating || 'PG-13',
      duration: data.duration || '',
      season_info: data.season_info || '',
      is_featured: data.is_featured || false,
      is_trending: data.is_trending || false,
      is_top10: data.is_top10 || false,
      top10_rank: data.top10_rank || 0,
      is_continue_watching: data.is_continue_watching || false,
      watch_progress: data.watch_progress || 0
    });

    const { data: inserted, error } = await supabase.from('content').insert([insertData]).select('id').single();
    if (error) throw error;
    return { id: inserted.id, youtube_id: youtubeId };
  } else {
    const db = getSqliteDb();
    const stmt = db.prepare(`
      INSERT INTO content (title, description, youtube_url, youtube_id, thumbnail_url, category, genre, year, rating, duration, season_info, is_featured, is_trending, is_top10, top10_rank, is_continue_watching, watch_progress)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.title,
      data.description || '',
      data.youtube_url,
      youtubeId,
      data.thumbnail_url || '',
      data.category || 'movie',
      data.genre || '',
      data.year || 2024,
      data.rating || 'PG-13',
      data.duration || '',
      data.season_info || '',
      data.is_featured ? 1 : 0,
      data.is_trending ? 1 : 0,
      data.is_top10 ? 1 : 0,
      data.top10_rank || 0,
      data.is_continue_watching ? 1 : 0,
      data.watch_progress || 0
    );

    return { id: result.lastInsertRowid, youtube_id: youtubeId };
  }
}

/** Update content */
async function updateContent(id, data) {
  if (supabase) {
    const existing = await getContentById(id);
    if (!existing) throw new Error('Content not found');

    let youtubeId = existing.youtube_id;
    if (data.youtube_url && data.youtube_url !== existing.youtube_url) {
      youtubeId = extractYoutubeId(data.youtube_url);
      if (!youtubeId) throw new Error('Invalid YouTube URL');
    }

    const rawUpdateData = {
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      youtube_url: data.youtube_url ?? existing.youtube_url,
      youtube_id: youtubeId,
      thumbnail_url: data.thumbnail_url ?? existing.thumbnail_url,
      category: data.category ?? existing.category,
      genre: data.genre ?? existing.genre,
      year: data.year ?? existing.year,
      rating: data.rating ?? existing.rating,
      duration: data.duration ?? existing.duration,
      season_info: data.season_info ?? existing.season_info,
      is_featured: data.is_featured !== undefined ? data.is_featured : existing.is_featured,
      is_trending: data.is_trending !== undefined ? data.is_trending : existing.is_trending,
      is_top10: data.is_top10 !== undefined ? data.is_top10 : existing.is_top10,
      top10_rank: data.top10_rank ?? existing.top10_rank,
      is_continue_watching: data.is_continue_watching !== undefined ? data.is_continue_watching : existing.is_continue_watching,
      watch_progress: data.watch_progress ?? existing.watch_progress,
      updated_at: new Date().toISOString()
    };

    const updateData = mapToSupabase(rawUpdateData);

    const { error } = await supabase.from('content').update(updateData).eq('id', id);
    if (error) throw error;
    return await getContentById(id);
  } else {
    const db = getSqliteDb();
    const existing = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
    if (!existing) throw new Error('Content not found');

    let youtubeId = existing.youtube_id;
    if (data.youtube_url && data.youtube_url !== existing.youtube_url) {
      youtubeId = extractYoutubeId(data.youtube_url);
      if (!youtubeId) throw new Error('Invalid YouTube URL');
    }

    const stmt = db.prepare(`
      UPDATE content SET
        title = ?, description = ?, youtube_url = ?, youtube_id = ?, thumbnail_url = ?,
        category = ?, genre = ?, year = ?, rating = ?, duration = ?, season_info = ?,
        is_featured = ?, is_trending = ?, is_top10 = ?, top10_rank = ?,
        is_continue_watching = ?, watch_progress = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      data.title ?? existing.title,
      data.description ?? existing.description,
      data.youtube_url ?? existing.youtube_url,
      youtubeId,
      data.thumbnail_url ?? existing.thumbnail_url,
      data.category ?? existing.category,
      data.genre ?? existing.genre,
      data.year ?? existing.year,
      data.rating ?? existing.rating,
      data.duration ?? existing.duration,
      data.season_info ?? existing.season_info,
      data.is_featured !== undefined ? (data.is_featured ? 1 : 0) : existing.is_featured,
      data.is_trending !== undefined ? (data.is_trending ? 1 : 0) : existing.is_trending,
      data.is_top10 !== undefined ? (data.is_top10 ? 1 : 0) : existing.is_top10,
      data.top10_rank ?? existing.top10_rank,
      data.is_continue_watching !== undefined ? (data.is_continue_watching ? 1 : 0) : existing.is_continue_watching,
      data.watch_progress ?? existing.watch_progress,
      id
    );

    return db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  }
}

/** Delete content */
async function deleteContent(id) {
  const existing = await getContentById(id);
  if (!existing) throw new Error('Content not found');

  // Delete thumbnail file if it exists
  if (existing.thumbnail_url && existing.thumbnail_url.startsWith('/uploads/')) {
    const filePath = path.join(process.cwd(), 'public', existing.thumbnail_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  if (supabase) {
    const { error } = await supabase.from('content').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true };
  } else {
    const db = getSqliteDb();
    db.prepare('DELETE FROM content WHERE id = ?').run(id);
    return { deleted: true };
  }
}

/** Get content stats */
async function getContentStats() {
  if (supabase) {
    const total = await supabase.from('content').select('id', { count: 'exact', head: true });
    const movies = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('category', 'movie');
    const tvshows = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('category', 'tvshow');
    const originals = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('category', 'original');
    const featured = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('is_featured', true);
    const trending = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('is_trending', true);
    const top10 = await supabase.from('content').select('id', { count: 'exact', head: true }).eq('is_top10', true);

    return {
      total: total.count || 0,
      movies: movies.count || 0,
      tvshows: tvshows.count || 0,
      originals: originals.count || 0,
      featured: featured.count || 0,
      trending: trending.count || 0,
      top10: top10.count || 0
    };
  } else {
    const db = getSqliteDb();
    const total = db.prepare('SELECT COUNT(*) as count FROM content').get();
    const movies = db.prepare('SELECT COUNT(*) as count FROM content WHERE category = ?').get('movie');
    const tvshows = db.prepare('SELECT COUNT(*) as count FROM content WHERE category = ?').get('tvshow');
    const originals = db.prepare('SELECT COUNT(*) as count FROM content WHERE category = ?').get('original');
    const featured = db.prepare('SELECT COUNT(*) as count FROM content WHERE is_featured = 1').get();
    const trending = db.prepare('SELECT COUNT(*) as count FROM content WHERE is_trending = 1').get();
    const top10 = db.prepare('SELECT COUNT(*) as count FROM content WHERE is_top10 = 1').get();

    return {
      total: total.count,
      movies: movies.count,
      tvshows: tvshows.count,
      originals: originals.count,
      featured: featured.count,
      trending: trending.count,
      top10: top10.count
    };
  }
}

module.exports = {
  getDb: getSqliteDb,
  extractYoutubeId,
  getAllContent,
  getContentById,
  getFeatured,
  getFeaturedItems,
  getTrending,
  getOriginals,
  getContinueWatching,
  getTop10,
  addContent,
  updateContent,
  deleteContent,
  getContentStats
};
