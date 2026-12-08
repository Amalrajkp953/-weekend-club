import React, { useState } from 'react';
import { ImagePlus, Link as LinkIcon, Loader2, Trash2 } from 'lucide-react';
import { isCloudinaryConfigured, uploadImage } from '../services/imageUpload';

export default function PhotoUploader({
  photos = [],
  onChange,
  single = false,
  folder = 'weekend-club',
  label = 'Upload Photos',
}) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState('');

  async function handleFileSelect(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const uploaded = [];
      for (const file of files) {
        const result = await uploadImage(file, folder);
        uploaded.push({
          url: result.url,
          caption: file.name.replace(/\.[^.]+$/, ''),
        });
      }
      if (single) {
        onChange(uploaded[0]?.url || '');
      } else {
        onChange([...photos, ...uploaded]);
      }
    } catch (err) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function handleAddUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (single) {
      onChange(trimmed);
    } else {
      onChange([...photos, { url: trimmed, caption: '' }]);
    }
    setUrlInput('');
  }

  function handleRemove(idx) {
    if (single) {
      onChange('');
      return;
    }
    onChange(photos.filter((_, i) => i !== idx));
  }

  return (
    <div className="form-field">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span className="form-label">{label}</span>
        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          {isCloudinaryConfigured ? 'Cloudinary CDN' : 'Local Preview Compression'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
          {uploading ? <Loader2 size={15} className="spin" /> : <ImagePlus size={15} />}
          <span>{uploading ? 'Uploading...' : single ? 'Choose Photo' : 'Add Photos'}</span>
          <input
            type="file"
            accept="image/*"
            multiple={!single}
            onChange={handleFileSelect}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </label>

        <div style={{ display: 'flex', flex: 1, minWidth: 200, gap: 6 }}>
          <input
            type="url"
            className="input"
            placeholder="Or paste image URL..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '0.84rem' }}
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddUrl}>
            <LinkIcon size={14} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {error && <div style={{ color: 'var(--rose)', fontSize: '0.82rem' }}>{error}</div>}

      {single && typeof photos === 'string' && photos && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
          <img
            src={photos}
            alt="Preview"
            style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border-strong)' }}
          />
          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemove(0)}>
            <Trash2 size={14} />
            <span>Remove</span>
          </button>
        </div>
      )}

      {!single && Array.isArray(photos) && photos.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8, marginTop: 6 }}>
          {photos.map((p, idx) => (
            <div
              key={idx}
              style={{
                position: 'relative',
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <img
                src={p.url}
                alt={p.caption || 'Upload'}
                style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleRemove(idx)}
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  padding: '4px 6px',
                }}
                aria-label="Remove photo"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

