import React, { useState } from 'react';
import { Edit3, Plus, Trash2, Users } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import PhotoUploader from '../PhotoUploader';
import PlayerAvatar from '../PlayerAvatar';

const EMPTY_PLAYER = {
  name: '',
  nickname: '',
  position: 'All-Rounder',
  jerseyNumber: '',
  photoUrl: '',
  bio: '',
};

export default function PlayersAdminPanel({ onStatus }) {
  const { players, actions } = useClub();
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PLAYER);
  const [saving, setSaving] = useState(false);

  function startEdit(player) {
    setEditingId(player.id);
    setForm({
      name: player.name || '',
      nickname: player.nickname || '',
      position: player.position || '',
      jerseyNumber: player.jerseyNumber ? String(player.jerseyNumber) : '',
      photoUrl: player.photoUrl || '',
      bio: player.bio || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_PLAYER);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name.trim(),
      nickname: form.nickname.trim(),
      position: form.position.trim() || 'All-Rounder',
      jerseyNumber: form.jerseyNumber ? Number(form.jerseyNumber) : null,
      photoUrl: form.photoUrl.trim(),
      bio: form.bio.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await actions.updatePlayer(editingId, payload);
        onStatus(`Updated profile for ${payload.name}.`);
      } else {
        await actions.addPlayer(payload);
        onStatus(`Added ${payload.name} to Weekend Club!`);
      }
      resetForm();
    } catch (err) {
      onStatus(err.message || 'Failed to save player.', true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(player) {
    if (!window.confirm(`Remove "${player.name}" from the squad?`)) return;
    try {
      await actions.deletePlayer(player.id);
      if (editingId === player.id) resetForm();
      onStatus(`Removed ${player.name}.`);
    } catch (err) {
      onStatus(err.message || 'Failed to remove player.', true);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <form className="card form-grid" onSubmit={handleSave}>
        <div className="section-heading" style={{ marginBottom: 4 }}>
          <h2>
            <Users size={20} color="#34d399" /> {editingId ? 'Edit Player Profile' : 'Add Friend / Player'}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g. Arjun Menon"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Nickname</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. The Engine"
              value={form.nickname}
              onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label">Position / Specialty</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Midfielder / 10K Runner"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Jersey Number</label>
            <input
              type="number"
              min="1"
              max="99"
              className="input"
              placeholder="e.g. 10"
              value={form.jerseyNumber}
              onChange={(e) => setForm({ ...form, jerseyNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Short Bio</label>
          <textarea
            className="textarea"
            placeholder="Playing style, running habits..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>

        <PhotoUploader
          single
          label="Player Profile Photo"
          folder="weekend-club/players"
          photos={form.photoUrl}
          onChange={(url) => setForm({ ...form, photoUrl: url })}
        />

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} />
            <span>{saving ? 'Saving...' : editingId ? 'Update Player' : 'Add Player'}</span>
          </button>
        </div>
      </form>

      <div className="card">
        <div className="section-heading">
          <h2>Club Squad ({players.length} Friends)</h2>
        </div>

        <div className="grid-2" style={{ gap: 12 }}>
          {players.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: 12,
                borderRadius: 12,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <PlayerAvatar player={p} size={46} />
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {p.name} {p.jerseyNumber ? `#${p.jerseyNumber}` : ''}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {p.position}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(p)}>
                  <Edit3 size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

