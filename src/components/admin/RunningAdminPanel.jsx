import React, { useState } from 'react';
import { Activity, Edit3, Plus, Trash2 } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import PhotoUploader from '../PhotoUploader';
import PlayerAvatar from '../PlayerAvatar';
import { formatDisplayDate, formatKm } from '../../utils/calculations';

const EMPTY_RUN = {
  date: new Date().toISOString().slice(0, 10),
  title: 'Weekend Morning Run',
  notes: '',
  distances: {},
  photos: [],
};

export default function RunningAdminPanel({ onStatus }) {
  const { players, runningActivities, actions } = useClub();
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_RUN);
  const [saving, setSaving] = useState(false);

  function toggleRunner(playerId) {
    setForm((prev) => {
      const next = { ...prev.distances };
      if (playerId in next) {
        delete next[playerId];
      } else {
        next[playerId] = '5.0';
      }
      return { ...prev, distances: next };
    });
  }

  function setRunnerKm(playerId, val) {
    setForm((prev) => ({
      ...prev,
      distances: {
        ...prev.distances,
        [playerId]: val,
      },
    }));
  }

  function startEdit(activity) {
    const distMap = {};
    for (const e of activity.entries || []) {
      distMap[e.playerId] = String(e.km);
    }
    setEditingId(activity.id);
    setForm({
      date: activity.date || new Date().toISOString().slice(0, 10),
      title: activity.title || '',
      notes: activity.notes || '',
      distances: distMap,
      photos: [...(activity.photos || [])],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...EMPTY_RUN,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  async function handleSaveRun(e) {
    e.preventDefault();
    const entries = Object.entries(form.distances)
      .map(([playerId, km]) => ({
        playerId,
        km: Math.round((Number(km) || 0) * 100) / 100,
      }))
      .filter((entry) => entry.km > 0);

    if (entries.length === 0) {
      onStatus('Select at least one participant with distance > 0 KM.', true);
      return;
    }

    const payload = {
      date: form.date,
      title: form.title.trim() || 'Weekend Run',
      notes: form.notes.trim(),
      entries,
      photos: form.photos,
    };

    setSaving(true);
    try {
      if (editingId) {
        await actions.updateRun(editingId, payload);
        onStatus('Running activity updated! Running Leaderboard & Champion recalculated.');
      } else {
        await actions.addRun(payload);
        onStatus('Running activity saved! Total KM and Running Champion updated.');
      }
      resetForm();
    } catch (err) {
      onStatus(err.message || 'Failed to save running activity.', true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRun(act) {
    if (!window.confirm(`Delete running activity "${act.title}" (${act.date})?`)) return;
    try {
      await actions.deleteRun(act.id);
      if (editingId === act.id) resetForm();
      onStatus('Running activity deleted and KM totals recalculated.');
    } catch (err) {
      onStatus(err.message || 'Failed to delete running activity.', true);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <form className="card form-grid" onSubmit={handleSaveRun}>
        <div className="section-heading" style={{ marginBottom: 4 }}>
          <h2>
            <Activity size={20} color="#38bdf8" /> {editingId ? 'Edit Running Activity' : 'Log Weekly Running Activity'}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label">Run Date</label>
            <input
              type="date"
              className="input"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Activity Title / Route</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g. Saturday Lake Loop 10K"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Participants & Individual Distances (KM)</label>
          <div className="grid-2" style={{ gap: 10 }}>
            {players.map((p) => {
              const active = p.id in form.distances;
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 12,
                    background: active ? 'var(--sky-bg)' : 'var(--bg-subtle)',
                    border: `1px solid ${active ? 'var(--sky-border)' : 'var(--border)'}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleRunner(p.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      textAlign: 'left',
                      flex: 1,
                    }}
                  >
                    <input type="checkbox" checked={active} readOnly />
                    <PlayerAvatar player={p} size={30} circle />
                    <span style={{ fontWeight: 600 }}>{p.name}</span>
                  </button>

                  {active && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        className="input"
                        style={{ width: 84, padding: '6px 8px', textAlign: 'right' }}
                        value={form.distances[p.id]}
                        onChange={(e) => setRunnerKm(p.id, e.target.value)}
                      />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>KM</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Run Notes</label>
          <textarea
            className="textarea"
            placeholder="Weather, pace highlights, coffee stop..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <PhotoUploader
          label="Running Photos"
          folder="weekend-club/running"
          photos={form.photos}
          onChange={(photos) => setForm({ ...form, photos })}
        />

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} />
            <span>{saving ? 'Saving...' : editingId ? 'Update Running Activity' : 'Save Running Activity'}</span>
          </button>
        </div>
      </form>

      <div className="card">
        <div className="section-heading">
          <h2>Saved Running Activities ({runningActivities.length})</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {runningActivities.map((act) => {
            const totalKm = (act.entries || []).reduce((s, e) => s + (Number(e.km) || 0), 0);
            return (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{act.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {formatDisplayDate(act.date)} • {(act.entries || []).length} runners • {formatKm(totalKm)} KM total
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(act)}>
                    <Edit3 size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteRun(act)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

