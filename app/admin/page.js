'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './admin.module.css';

export default function AdminDashboard() {
  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('admin_token');
  });
  const [password, setPassword] = useState('');
  const [stats, setStats] = useState(null);
  const [content, setContent] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleLogout = useCallback(() => {
    localStorage.removeItem('admin_token');
    setToken(null);
  }, []);

  const fetchData = useCallback(async (authToken) => {
    try {
      const statsRes = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      } else if (statsRes.status === 401) {
        handleLogout();
        return;
      }

      const contentRes = await fetch('/api/content');
      if (contentRes.ok) {
        const contentData = await contentRes.json();
        setContent(contentData);
      }
    } catch (err) {
      console.error(err);
    }
  }, [handleLogout]);

  useEffect(() => {
    if (token) {
      void Promise.resolve().then(() => fetchData(token));
    }
  }, [token, fetchData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin_token', data.token);
        setToken(data.token);
      } else {
        alert('Invalid password');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeed = async () => {
    if (!confirm('This will add demo data to your database. Proceed?')) return;
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Database seeded successfully!');
        fetchData(token);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/content/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData(token);
      } else {
        alert('Failed to delete item');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredContent = content.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!token) {
    return (
      <div className={styles.loginGate}>
        <div className={styles.loginCard}>
          <h1>Mohol Admin</h1>
          <form onSubmit={handleLogin}>
            <input 
              type="password" 
              className={styles.input}
              placeholder="Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className={styles.button}>Login</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Admin Dashboard</h1>
        <div>
          <button onClick={handleLogout} className={styles.button} style={{ background: 'transparent', border: '1px solid #333', marginRight: '1rem' }}>Logout</button>
          <Link href="/">
             <button className={styles.button} style={{ background: '#333' }}>Back to Site</button>
          </Link>
        </div>
      </div>

      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Content</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.movies}</div>
            <div className={styles.statLabel}>Movies</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.tvshows}</div>
            <div className={styles.statLabel}>TV Shows</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.originals}</div>
            <div className={styles.statLabel}>Originals</div>
          </div>
        </div>
      )}

      <div className={styles.controls}>
        <input 
          type="text" 
          placeholder="Search content..." 
          className={styles.input} 
          style={{ width: '300px', marginBottom: 0 }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div>
          <button onClick={handleSeed} className={styles.button} style={{ background: '#333', marginRight: '1rem' }}>Seed Demo Data</button>
          <Link href="/admin/add">
            <button className={styles.button}>+ Add New Content</button>
          </Link>
        </div>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Thumbnail</th>
            <th>Title</th>
            <th>Category</th>
            <th>Badges</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredContent.map(item => (
            <tr key={item.id}>
              <td>
                {item.thumbnail_url ? (
                  <img src={item.thumbnail_url} alt={item.title} className={styles.thumbnail} />
                ) : (
                  <div className={styles.thumbnail} style={{ background: '#333' }}></div>
                )}
              </td>
              <td>{item.title}</td>
              <td style={{ textTransform: 'capitalize' }}>{item.category}</td>
              <td>
                <div className={styles.badges}>
                  {item.is_featured === 1 && <span className={`${styles.badge} ${styles.badgeFeatured}`}>Featured</span>}
                  {item.is_trending === 1 && <span className={`${styles.badge} ${styles.badgeTrending}`}>Trending</span>}
                  {item.is_top10 === 1 && <span className={`${styles.badge} ${styles.badgeTop10}`}>Top 10 (#{item.top10_rank})</span>}
                </div>
              </td>
              <td>
                <div className={styles.actions}>
                  <button onClick={() => router.push(`/admin/add?id=${item.id}`)} className={styles.editBtn}>Edit</button>
                  <button onClick={() => handleDelete(item.id)} className={styles.deleteBtn}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
          {filteredContent.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No content found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
