'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from './add.module.css';

function AddContentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    youtube_url: '',
    thumbnail_url: '',
    category: 'movie',
    genre: '',
    year: new Date().getFullYear(),
    rating: 'PG-13',
    duration: '',
    season_info: '',
    is_featured: false,
    is_trending: false,
    is_top10: false,
    top10_rank: '',
    is_continue_watching: false,
    watch_progress: 0
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin');
      return;
    }

    if (editId) {
      fetch(`/api/content/${editId}`)
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setFormData({
              ...data,
              is_featured: !!data.is_featured,
              is_trending: !!data.is_trending,
              is_top10: !!data.is_top10,
              is_continue_watching: !!data.is_continue_watching
            });
          }
        });
    }
  }, [editId, router]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem('admin_token');
    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData
      });
      const data = await res.json();
      if (data.url) {
        setFormData(prev => ({ ...prev, thumbnail_url: data.url }));
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    }
  };

  const extractYoutubeId = (url) => {
    const match = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
    return match ? match[1] : null;
  };

  const generateYtThumbnail = () => {
    if (!formData.youtube_url) return;
    const id = extractYoutubeId(formData.youtube_url);
    if (id) {
      setFormData(prev => ({
        ...prev,
        thumbnail_url: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`
      }));
    } else {
      alert('Invalid YouTube URL');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('admin_token');
    
    // Prepare data for API (convert bools to 1/0, ints where needed)
    const payload = {
      ...formData,
      is_featured: formData.is_featured ? 1 : 0,
      is_trending: formData.is_trending ? 1 : 0,
      is_top10: formData.is_top10 ? 1 : 0,
      top10_rank: formData.is_top10 ? parseInt(formData.top10_rank || 0, 10) : null,
      is_continue_watching: formData.is_continue_watching ? 1 : 0,
      watch_progress: formData.is_continue_watching ? parseInt(formData.watch_progress || 0, 10) : null,
      year: parseInt(formData.year || 0, 10)
    };

    const url = editId ? `/api/content/${editId}` : '/api/content';
    const method = editId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        router.push('/admin');
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>{editId ? 'Edit Content' : 'Add New Content'}</h1>
        <Link href="/admin">
          <button className={styles.backBtn}>Back to Dashboard</button>
        </Link>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Title *</label>
            <input name="title" className={styles.input} required value={formData.title} onChange={handleChange} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Category *</label>
            <select name="category" className={styles.select} value={formData.category} onChange={handleChange}>
              <option value="movie">Movie</option>
              <option value="tvshow">TV Show</option>
              <option value="original">Original</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Description *</label>
          <textarea name="description" className={styles.textarea} required value={formData.description} onChange={handleChange} />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>YouTube URL *</label>
            <input name="youtube_url" className={styles.input} required placeholder="https://youtube.com/watch?v=..." value={formData.youtube_url} onChange={handleChange} />
            <button type="button" onClick={generateYtThumbnail} className={styles.ytPreviewBtn}>
              Extract Thumbnail from URL
            </button>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Thumbnail</label>
            <input type="file" accept="image/*" onChange={handleFileUpload} className={styles.input} style={{ padding: '0.5rem' }} />
            <div className={styles.thumbnailPreview}>
              {formData.thumbnail_url ? (
                <img src={formData.thumbnail_url} alt="Preview" className={styles.thumbnailImage} />
              ) : (
                <span style={{ color: '#555' }}>No Image</span>
              )}
            </div>
            <input type="hidden" name="thumbnail_url" value={formData.thumbnail_url} />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Genre</label>
            <input name="genre" className={styles.input} value={formData.genre} onChange={handleChange} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Year</label>
            <input name="year" type="number" className={styles.input} value={formData.year} onChange={handleChange} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Rating</label>
            <select name="rating" className={styles.select} value={formData.rating} onChange={handleChange}>
              <option value="G">G</option>
              <option value="PG">PG</option>
              <option value="PG-13">PG-13</option>
              <option value="R">R</option>
              <option value="TV-14">TV-14</option>
              <option value="TV-MA">TV-MA</option>
            </select>
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Duration (e.g., &quot;2h 15m&quot;)</label>
            <input name="duration" className={styles.input} value={formData.duration} onChange={handleChange} disabled={formData.category !== 'movie'} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Season Info (e.g., &quot;3 Seasons&quot;)</label>
            <input name="season_info" className={styles.input} value={formData.season_info} onChange={handleChange} disabled={formData.category === 'movie'} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: '#222', padding: '1rem', borderRadius: '4px' }}>
          <div className={styles.checkboxGroup}>
            <input type="checkbox" name="is_featured" id="is_featured" className={styles.checkbox} checked={formData.is_featured} onChange={handleChange} />
            <label htmlFor="is_featured">Featured Hero Slider</label>
          </div>
          
          <div className={styles.checkboxGroup}>
            <input type="checkbox" name="is_trending" id="is_trending" className={styles.checkbox} checked={formData.is_trending} onChange={handleChange} />
            <label htmlFor="is_trending">Trending Now</label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className={styles.checkboxGroup}>
              <input type="checkbox" name="is_top10" id="is_top10" className={styles.checkbox} checked={formData.is_top10} onChange={handleChange} />
              <label htmlFor="is_top10">Top 10 in Bangladesh</label>
            </div>
            {formData.is_top10 && (
              <input type="number" name="top10_rank" placeholder="Rank (1-10)" min="1" max="10" className={styles.input} style={{ padding: '0.5rem', width: '120px' }} value={formData.top10_rank} onChange={handleChange} required />
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className={styles.checkboxGroup}>
              <input type="checkbox" name="is_continue_watching" id="is_continue_watching" className={styles.checkbox} checked={formData.is_continue_watching} onChange={handleChange} />
              <label htmlFor="is_continue_watching">Continue Watching</label>
            </div>
            {formData.is_continue_watching && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="range" name="watch_progress" min="1" max="100" style={{ accentColor: '#D81F26', width: '120px' }} value={formData.watch_progress} onChange={handleChange} />
                <span style={{ fontSize: '0.875rem' }}>{formData.watch_progress}%</span>
              </div>
            )}
          </div>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Saving...' : (editId ? 'Update Content' : 'Add Content')}
        </button>
      </form>
    </div>
  );
}

export default function AddContentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AddContentForm />
    </Suspense>
  );
}
