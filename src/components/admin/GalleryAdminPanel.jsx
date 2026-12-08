import React, { useState } from 'react';
import { Camera, Plus, Trash2 } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import PhotoUploader from '../PhotoUploader';
import { formatDisplayDate } from '../../utils/calculations';
import { getOptimizedImageUrl } from '../../services/imageUpload';

export default function GalleryAdminPanel({ onStatus }) {
  const { gallery, actions } = useClub();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('football');
  const [caption, setCaption] = useState('');
  const [isHighlight, setIsHighlight] = useState(true);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [saving, setSaving] = useState(false);

  async function handlePublish(e) {
    e.preventDefault();
    if (pendingPhotos.length === 0) {
      onStatus('Please upload or add at least one photo first.', true);
      return;
    }

    setSaving(true);
    try {
      for (const p of pendingPhotos) {
        await actions.addGalleryPhoto({
          url: p.url,
          caption: caption.trim() || p.caption || 'Weekend Club Moment',
          category,
          date,
          isHighlight,
        });
      }
      setPendingPhotos([]);
      setCaption('');
      onStatus(`Published ${pendingPhotos.length} photo(s) to Gallery!`);
    } catch (err) {
      onStatus(err.message || 'Failed to publish photos.', true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(photo) {
    if (!window.confirm('Delete this photo from the Gallery?')) return;
    try {
      await actions.deleteGalleryPhoto(photo.id);
      onStatus('Photo deleted from Gallery.');
    } catch (err) {
      onStatus(err.message || 'Failed to delete photo.', true);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <form className="card form-grid" onSubmit={handlePublish}>
        <div className="section-heading" style={{ marginBottom: 4 }}>
          <h2>
            <Camera size={20} color="#38bdf8" /> Upload Weekly Photos & Highlights
          </h2>
        </div>

        <div className="grid-3">
          <div className="form-field">
            <label className="form-label">Photo Date</label>
            <input
              type="date"
              className="input"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Category</label>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="football">Football</option>
              <option value="running">Running</option>
            </select>
          </div>
          <div className="form-field" style={{ justifyContent: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 0' }}>
              <input
                type="checkbox"
                checked={isHighlight}
                onChange={(e) => setIsHighlight(e.target.checked)}
              />
              <span style={{ fontWeight: 600 }}>Feature in Weekly Highlights</span>
            </label>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Caption</label>
          <input
            type="text"
            className="input"
            placeholder="Describe this weekend moment..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <PhotoUploader
          label="Select Photos"
          folder={`weekend-club/gallery/${category}`}
          photos={pendingPhotos}
          onChange={setPendingPhotos}
        />

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} />
            <span>{saving ? 'Publishing...' : 'Publish to Gallery'}</span>
          </button>
        </div>
      </form>

      <div className="card">
        <div className="section-heading">
          <h2>Uploaded Gallery Photos ({gallery.length})</h2>
        </div>
        <div className="photo-grid">
          {gallery.map((photo) => (
            <div key={photo.id} className="photo-card" style={{ cursor: 'default' }}>
              <img
                src={getOptimizedImageUrl(photo.url, 500)}
                alt={photo.caption}
              />
              <div className="photo-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span className={`pill ${photo.category === 'running' ? 'pill-sky' : 'pill-emerald'}`}>
                    {photo.category}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {formatDisplayDate(photo.date)}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', marginBottom: 10 }}>{photo.caption}</div>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(photo)}
                  style={{ width: '100%' }}
                >
                  <Trash2 size={14} /> Delete Photo
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

