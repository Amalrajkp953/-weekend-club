import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar';
import { formatDisplayDate } from '../utils/calculations';
import { getOptimizedImageUrl } from '../services/imageUpload';

export default function MatchScorecard({
  match,
  playersById,
  badgeText = null,
  onPhotoClick = null,
  compact = false,
}) {
  if (!match) return null;

  const teamA = (match.teamAPlayers || []).map((id) => playersById[id]).filter(Boolean);
  const teamB = (match.teamBPlayers || []).map((id) => playersById[id]).filter(Boolean);
  const goalsMap = match.goals || {};
  const scoreA = Number(match.teamAScore) || 0;
  const scoreB = Number(match.teamBScore) || 0;

  const renderTeamRoster = (roster, sideLabel) => (
    <div>
      <div
        style={{
          fontSize: '0.74rem',
          fontWeight: 600,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          marginBottom: 8,
        }}
      >
        {sideLabel} ({roster.length})
      </div>
      <div className="player-chip-list">
        {roster.map((player) => {
          const g = Number(goalsMap[player.id]) || 0;
          return (
            <Link key={player.id} to={`/players/${player.id}`} className="player-chip">
              <PlayerAvatar player={player} size={22} circle />
              <span>{player.name.split(' ')[0]}</span>
              {g > 0 && (
                <span className="pill pill-emerald" style={{ padding: '1px 6px', fontSize: '0.7rem' }}>
                  {g}G
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            color: 'var(--text-secondary)',
            fontSize: '0.84rem',
          }}
        >
          <Calendar size={14} />
          <span>{formatDisplayDate(match.date)}</span>
        </div>
        {badgeText && <span className="pill pill-slate">{badgeText}</span>}
      </div>

      <div className="scorecard-teams">
        <div>
          <div
            className="scorecard-team-name"
            style={{ color: scoreA > scoreB ? 'var(--emerald)' : 'var(--text-primary)' }}
          >
            {match.teamAName || 'Team A'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {scoreA > scoreB ? 'Winner' : scoreA < scoreB ? 'Defeated' : 'Draw'}
          </div>
        </div>

        <div className="scorecard-score tabular-nums">
          {scoreA} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>–</span> {scoreB}
        </div>

        <div style={{ textAlign: 'right' }}>
          <div
            className="scorecard-team-name"
            style={{ color: scoreB > scoreA ? 'var(--emerald)' : 'var(--text-primary)' }}
          >
            {match.teamBName || 'Team B'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {scoreB > scoreA ? 'Winner' : scoreB < scoreA ? 'Defeated' : 'Draw'}
          </div>
        </div>
      </div>

      {match.description && (
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          {match.description}
        </p>
      )}

      {!compact && (
        <div className="grid-2" style={{ gap: 14 }}>
          {renderTeamRoster(teamA, match.teamAName || 'Team A')}
          {renderTeamRoster(teamB, match.teamBName || 'Team B')}
        </div>
      )}

      {Array.isArray(match.photos) && match.photos.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: 10,
          }}
        >
          {match.photos.map((photo, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onPhotoClick?.({ ...photo, date: match.date, category: 'football' })}
              style={{
                padding: 0,
                border: '1px solid var(--border)',
                borderRadius: 10,
                overflow: 'hidden',
                cursor: 'pointer',
                background: 'var(--bg-subtle)',
              }}
            >
              <img
                src={getOptimizedImageUrl(photo.url, 600)}
                alt={photo.caption || 'Match photo'}
                style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }}
              />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
