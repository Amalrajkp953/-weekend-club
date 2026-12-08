import React, { useMemo, useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import LightboxModal from '../components/LightboxModal';
import { formatDisplayDate, groupGalleryByWeek } from '../utils/calculations';
import { getOptimizedImageUrl } from '../services/imageUpload';

const FILTERS = [
  { key: 'all', label: 'All Photos' },
  { key: 'highlights', label: 'Weekly Highlights' },
  { key: 'football', label: 'Football' },
  { key: 'running', label: 'Running' },
];

export default function GalleryPage() {
  const { gallery, matches, runningActivities } = useClub();
  const [category, setCategory] = useState('all');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const combinedPhotos = useMemo(() => {
    const seenUrls = new Set(gallery.map((g) => g.url));
    const extras = [];

    for (const m of matches) {
      for (const [idx, p] of (m.photos || []).entries()) {
        if (!p?.url || seenUrls.has(p.url)) continue;
        seenUrls.add(p.url);
        extras.push({
          id: `match_${m.id}_${idx}`,
          url: p.url,
          caption: p.caption || `${m.teamAName} vs ${m.teamBName} (${m.teamAScore}-${m.teamBScore})`,
          category: 'football',
          date: m.date,
          isHighlight: false,
          createdAt: m.createdAt || 0,
        });
      }
    }

    for (const r of runningActivities) {
      for (const [idx, p] of (r.photos || []).entries()) {
        if (!p?.url || seenUrls.has(p.url)) continue;
        seenUrls.add(p.url);
        extras.push({
          id: `run_${r.id}_${idx}`,
          url: p.url,
          caption: p.caption || r.title,
          category: 'running',
          date: r.date,
          isHighlight: false,
          createdAt: r.createdAt || 0,
        });
      }
    }

    return [...gallery, ...extras];
  }, [gallery, matches, runningActivities]);

  const weeklyGroups = useMemo(
    () => groupGalleryByWeek(combinedPhotos, category),
    [combinedPhotos, category]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-slate">
            <Camera size={13} /> Photo Memories
          </span>
          <h1 style={{ marginTop: 8 }}>Gallery & Weekly Highlights</h1>
          <p className="page-subtitle">
            Weekend football matches, sunrise runs, and best club moments organized by week.
          </p>
        </div>
      </div>

      <div className="tabs">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`tab-btn ${category === f.key ? 'active' : ''}`}
            onClick={() => setCategory(f.key)}
          >
            {f.key === 'highlights' && <Sparkles size={13} />}
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      {weeklyGroups.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
          No photos match this filter yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {weeklyGroups.map((group) => (
            <section key={group.weekKey}>
              <div className="section-heading">
                <h2>{group.label}</h2>
                <span className="pill pill-slate">
                  {group.items.length} photo{group.items.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="photo-grid">
                {group.items.map((photo) => (
                  <div
                    key={photo.id}
                    className="photo-card"
                    onClick={() => setLightboxPhoto(photo)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setLightboxPhoto(photo)}
                  >
                    <img
                      src={getOptimizedImageUrl(photo.url, 640)}
                      alt={photo.caption || 'Weekend Club photo'}
                      loading="lazy"
                    />
                    <div className="photo-card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span className={`pill ${photo.category === 'running' ? 'pill-sky' : 'pill-emerald'}`}>
                            {photo.category || 'club'}
                          </span>
                          {photo.isHighlight && <span className="pill pill-amber">Highlight</span>}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDisplayDate(photo.date)}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                        {photo.caption || 'Weekend Club moment'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <LightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </div>
  );
}
