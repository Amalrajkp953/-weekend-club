import React from 'react';
import { X } from 'lucide-react';
import { getOptimizedImageUrl } from '../services/imageUpload';
import { formatDisplayDate } from '../utils/calculations';

export default function LightboxModal({ photo, onClose }) {
  if (!photo) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {photo.caption || 'Weekend Club Photo'}
            </div>
            {photo.date && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {formatDisplayDate(photo.date)}
                {photo.category ? ` • ${photo.category}` : ''}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close photo preview"
          >
            <X size={16} />
          </button>
        </div>
        <div style={{ background: '#f8fafc', display: 'grid', placeItems: 'center', padding: 12 }}>
          <img
            src={getOptimizedImageUrl(photo.url, 1400)}
            alt={photo.caption || 'Weekend Club'}
            style={{ maxHeight: '76vh', width: '100%', objectFit: 'contain', borderRadius: 8 }}
          />
        </div>
      </div>
    </div>
  );
}
