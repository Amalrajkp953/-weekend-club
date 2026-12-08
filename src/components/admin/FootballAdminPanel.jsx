import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Sparkles, Star, Trash2, Trophy } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import PhotoUploader from '../PhotoUploader';
import PlayerAvatar from '../PlayerAvatar';
import { formatDisplayDate, getWeekKey, getWeekLabel } from '../../utils/calculations';

const EMPTY_MATCH = {
  date: new Date().toISOString().slice(0, 10),
  teamAName: 'Team A',
  teamBName: 'Team B',
  teamAPlayers: [],
  teamBPlayers: [],
  teamAScore: 0,
  teamBScore: 0,
  goals: {},
  description: '',
  photos: [],
};

export default function FootballAdminPanel({ onStatus }) {
  const {
    players,
    matches,
    playerOfTheWeek,
    matchOfTheWeek,
    actions,
  } = useClub();

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_MATCH);
  const [saving, setSaving] = useState(false);

  // Player of the Week form state
  const [potwForm, setPotwForm] = useState({
    weekDate: new Date().toISOString().slice(0, 10),
    playerId: players[0]?.id || '',
    reason: '',
  });

  // Match of the Week form state
  const [motwForm, setMotwForm] = useState({
    weekDate: new Date().toISOString().slice(0, 10),
    matchId: matches[0]?.id || '',
    spotlightNote: '',
  });

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.id, p])),
    [players]
  );

  function togglePlayerTeam(playerId, targetTeam) {
    setForm((prev) => {
      const inA = prev.teamAPlayers.includes(playerId);
      const inB = prev.teamBPlayers.includes(playerId);
      let nextA = [...prev.teamAPlayers];
      let nextB = [...prev.teamBPlayers];
      const nextGoals = { ...prev.goals };

      if (targetTeam === 'A') {
        if (inA) {
          nextA = nextA.filter((id) => id !== playerId);
          delete nextGoals[playerId];
        } else {
          nextA.push(playerId);
          nextB = nextB.filter((id) => id !== playerId);
        }
      } else {
        if (inB) {
          nextB = nextB.filter((id) => id !== playerId);
          delete nextGoals[playerId];
        } else {
          nextB.push(playerId);
          nextA = nextA.filter((id) => id !== playerId);
        }
      }

      return {
        ...prev,
        teamAPlayers: nextA,
        teamBPlayers: nextB,
        goals: nextGoals,
      };
    });
  }

  function updatePlayerGoal(playerId, count) {
    const val = Math.max(0, Math.floor(Number(count) || 0));
    setForm((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [playerId]: val,
      },
    }));
  }

  function syncScoresFromGoals() {
    const sumA = form.teamAPlayers.reduce((s, id) => s + (Number(form.goals[id]) || 0), 0);
    const sumB = form.teamBPlayers.reduce((s, id) => s + (Number(form.goals[id]) || 0), 0);
    setForm((prev) => ({ ...prev, teamAScore: sumA, teamBScore: sumB }));
  }

  function startEdit(match) {
    setEditingId(match.id);
    setForm({
      date: match.date || new Date().toISOString().slice(0, 10),
      teamAName: match.teamAName || 'Team A',
      teamBName: match.teamBName || 'Team B',
      teamAPlayers: [...(match.teamAPlayers || [])],
      teamBPlayers: [...(match.teamBPlayers || [])],
      teamAScore: Number(match.teamAScore) || 0,
      teamBScore: Number(match.teamBScore) || 0,
      goals: { ...(match.goals || {}) },
      description: match.description || '',
      photos: [...(match.photos || [])],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...EMPTY_MATCH,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  async function handleSaveMatch(e) {
    e.preventDefault();
    if (form.teamAPlayers.length === 0 || form.teamBPlayers.length === 0) {
      onStatus('Please select at least 1 player for both Team A and Team B.', true);
      return;
    }

    // Only retain goals for actual participating players
    const participating = new Set([...form.teamAPlayers, ...form.teamBPlayers]);
    const cleanGoals = {};
    for (const [pid, count] of Object.entries(form.goals || {})) {
      if (participating.has(pid) && Number(count) > 0) {
        cleanGoals[pid] = Math.floor(Number(count));
      }
    }

    const payload = {
      date: form.date,
      teamAName: form.teamAName.trim() || 'Team A',
      teamBName: form.teamBName.trim() || 'Team B',
      teamAPlayers: form.teamAPlayers,
      teamBPlayers: form.teamBPlayers,
      teamAScore: Math.max(0, Math.floor(Number(form.teamAScore) || 0)),
      teamBScore: Math.max(0, Math.floor(Number(form.teamBScore) || 0)),
      goals: cleanGoals,
      description: form.description.trim(),
      photos: form.photos,
    };

    setSaving(true);
    try {
      if (editingId) {
        await actions.updateMatch(editingId, payload);
        onStatus('Match updated! All football leaderboards recalculated.');
      } else {
        await actions.addMatch(payload);
        onStatus('Match saved! Golden Boot, Most Loser, and player stats updated.');
      }
      resetForm();
    } catch (err) {
      onStatus(err.message || 'Failed to save match.', true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMatch(match) {
    if (!window.confirm(`Delete match "${match.teamAName} vs ${match.teamBName}" (${match.date})?`)) {
      return;
    }
    try {
      await actions.deleteMatch(match.id);
      if (editingId === match.id) resetForm();
      onStatus('Match deleted and statistics recalculated.');
    } catch (err) {
      onStatus(err.message || 'Failed to delete match.', true);
    }
  }

  async function handleSavePotw(e) {
    e.preventDefault();
    if (!potwForm.playerId) return;
    const wk = getWeekKey(potwForm.weekDate);
    try {
      await actions.addPotw({
        weekDate: potwForm.weekDate,
        weekLabel: getWeekLabel(wk),
        playerId: potwForm.playerId,
        reason: potwForm.reason.trim() || 'Standout weekend performance.',
      });
      setPotwForm((prev) => ({ ...prev, reason: '' }));
      onStatus('Player of the Week saved!');
    } catch (err) {
      onStatus(err.message || 'Failed to save Player of the Week.', true);
    }
  }

  async function handleSaveMotw(e) {
    e.preventDefault();
    if (!motwForm.matchId) return;
    const wk = getWeekKey(motwForm.weekDate);
    try {
      await actions.addMotw({
        weekDate: motwForm.weekDate,
        weekLabel: getWeekLabel(wk),
        matchId: motwForm.matchId,
        spotlightNote: motwForm.spotlightNote.trim(),
      });
      setMotwForm((prev) => ({ ...prev, spotlightNote: '' }));
      onStatus('Match of the Week updated!');
    } catch (err) {
      onStatus(err.message || 'Failed to save Match of the Week.', true);
    }
  }

  const participants = [...form.teamAPlayers, ...form.teamBPlayers];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Add / Edit Match Form */}
      <form className="card form-grid" onSubmit={handleSaveMatch}>
        <div className="section-heading" style={{ marginBottom: 4 }}>
          <h2>
            <Trophy size={20} color="#f59e0b" /> {editingId ? 'Edit Football Match' : 'Record New Weekly Match'}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid-3">
          <div className="form-field">
            <label className="form-label">Match Date</label>
            <input
              type="date"
              className="input"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Team A Name</label>
            <input
              type="text"
              className="input"
              required
              value={form.teamAName}
              onChange={(e) => setForm({ ...form, teamAName: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Team B Name</label>
            <input
              type="text"
              className="input"
              required
              value={form.teamBName}
              onChange={(e) => setForm({ ...form, teamBName: e.target.value })}
            />
          </div>
        </div>

        {/* Team Picker */}
        <div className="grid-2">
          <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--emerald)' }}>
              Select {form.teamAName || 'Team A'} Players ({form.teamAPlayers.length})
            </div>
            <div className="player-chip-list">
              {players.map((p) => {
                const selected = form.teamAPlayers.includes(p.id);
                const onOtherTeam = form.teamBPlayers.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlayerTeam(p.id, 'A')}
                    className="player-chip"
                    style={{
                      cursor: 'pointer',
                      borderColor: selected ? 'var(--emerald)' : 'var(--border)',
                      background: selected ? 'var(--emerald-bg)' : 'var(--bg-card)',
                      opacity: onOtherTeam ? 0.45 : 1,
                    }}
                  >
                    <PlayerAvatar player={p} size={22} circle />
                    <span>{p.name.split(' ')[0]}</span>
                    {selected && <Check size={13} color="#059669" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--sky)' }}>
              Select {form.teamBName || 'Team B'} Players ({form.teamBPlayers.length})
            </div>
            <div className="player-chip-list">
              {players.map((p) => {
                const selected = form.teamBPlayers.includes(p.id);
                const onOtherTeam = form.teamAPlayers.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlayerTeam(p.id, 'B')}
                    className="player-chip"
                    style={{
                      cursor: 'pointer',
                      borderColor: selected ? 'var(--sky)' : 'var(--border)',
                      background: selected ? 'var(--sky-bg)' : 'var(--bg-card)',
                      opacity: onOtherTeam ? 0.45 : 1,
                    }}
                  >
                    <PlayerAvatar player={p} size={22} circle />
                    <span>{p.name.split(' ')[0]}</span>
                    {selected && <Check size={13} color="#0369a1" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Individual Goals */}
        {participants.length > 0 && (
          <div className="form-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span className="form-label">Individual Player Goals (Participants Only)</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={syncScoresFromGoals}>
                Sync Team Scores from Player Goals
              </button>
            </div>
            <div className="grid-4" style={{ gap: 10 }}>
              {participants.map((pid) => {
                const p = playersById[pid];
                if (!p) return null;
                const isTeamA = form.teamAPlayers.includes(pid);
                return (
                  <div
                    key={pid}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--bg-subtle)',
                      border: `1px solid ${isTeamA ? 'var(--emerald-border)' : 'var(--sky-border)'}`,
                    }}
                  >
                    <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      {p.name.split(' ')[0]}
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      className="input"
                      style={{ width: 64, padding: '5px 8px', textAlign: 'center' }}
                      value={form.goals[pid] ?? 0}
                      onChange={(e) => updatePlayerGoal(pid, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label">{form.teamAName || 'Team A'} Final Score</label>
            <input
              type="number"
              min="0"
              className="input"
              required
              value={form.teamAScore}
              onChange={(e) => setForm({ ...form, teamAScore: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">{form.teamBName || 'Team B'} Final Score</label>
            <input
              type="number"
              min="0"
              className="input"
              required
              value={form.teamBScore}
              onChange={(e) => setForm({ ...form, teamBScore: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Match Description / Summary</label>
          <textarea
            className="textarea"
            placeholder="Key moments, late winners, memorable saves..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <PhotoUploader
          label="Match Photos"
          folder="weekend-club/matches"
          photos={form.photos}
          onChange={(photos) => setForm({ ...form, photos })}
        />

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} />
            <span>{saving ? 'Saving...' : editingId ? 'Update Match Result' : 'Save Match Result'}</span>
          </button>
        </div>
      </form>

      {/* Player of the Week + Match of the Week selectors */}
      <div className="grid-2">
        <form className="card form-grid" onSubmit={handleSavePotw}>
          <div className="section-heading" style={{ marginBottom: 4 }}>
            <h2 style={{ fontSize: '1.25rem' }}>
              <Star size={18} color="#f59e0b" /> Select Player of the Week
            </h2>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Week Date</label>
              <input
                type="date"
                className="input"
                required
                value={potwForm.weekDate}
                onChange={(e) => setPotwForm({ ...potwForm, weekDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Winner</label>
              <select
                className="select"
                value={potwForm.playerId}
                onChange={(e) => setPotwForm({ ...potwForm, playerId: e.target.value })}
              >
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Reason for Selection</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g. Hat-trick and relentless pressing"
              value={potwForm.reason}
              onChange={(e) => setPotwForm({ ...potwForm, reason: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
            Save Player of the Week
          </button>

          {playerOfTheWeek.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              {playerOfTheWeek.map((w) => (
                <div
                  key={w.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    fontSize: '0.82rem',
                  }}
                >
                  <span>
                    <strong>{w.weekLabel}:</strong> {playersById[w.playerId]?.name || 'Player'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => actions.deletePotw(w.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>

        <form className="card form-grid" onSubmit={handleSaveMotw}>
          <div className="section-heading" style={{ marginBottom: 4 }}>
            <h2 style={{ fontSize: '1.25rem' }}>
              <Sparkles size={18} color="#f59e0b" /> Select Match of the Week
            </h2>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Week Date</label>
              <input
                type="date"
                className="input"
                required
                value={motwForm.weekDate}
                onChange={(e) => setMotwForm({ ...motwForm, weekDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Featured Match</label>
              <select
                className="select"
                value={motwForm.matchId}
                onChange={(e) => setMotwForm({ ...motwForm, matchId: e.target.value })}
              >
                {matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.date}: {m.teamAName} {m.teamAScore}-{m.teamBScore} {m.teamBName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Spotlight Note</label>
            <input
              type="text"
              className="input"
              placeholder="Why was this the match of the week?"
              value={motwForm.spotlightNote}
              onChange={(e) => setMotwForm({ ...motwForm, spotlightNote: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
            Feature Match of the Week
          </button>

          {matchOfTheWeek.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              {matchOfTheWeek.map((rec) => {
                const m = matches.find((x) => x.id === rec.matchId);
                return (
                  <div
                    key={rec.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <span>
                      <strong>{rec.weekLabel}:</strong>{' '}
                      {m ? `${m.teamAName} vs ${m.teamBName}` : rec.matchId}
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => actions.deleteMotw(rec.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </form>
      </div>

      {/* Existing Matches List */}
      <div className="card">
        <div className="section-heading">
          <h2>Manage Saved Matches ({matches.length})</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {matches.map((m) => (
            <div
              key={m.id}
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
                <div style={{ fontWeight: 700 }}>
                  {m.teamAName} {m.teamAScore} – {m.teamBScore} {m.teamBName}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {formatDisplayDate(m.date)} • {(m.teamAPlayers?.length || 0) + (m.teamBPlayers?.length || 0)} players
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(m)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteMatch(m)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

