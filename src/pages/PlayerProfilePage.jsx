import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  Star,
  Trophy,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';
import PlayerAvatar from '../components/PlayerAvatar';
import { formatDisplayDate, formatKm } from '../utils/calculations';

export default function PlayerProfilePage() {
  const { id } = useParams();
  const { playerProfiles } = useClub();

  const profile = playerProfiles.find((p) => p.player.id === id);

  if (!profile) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <h2>Player Not Found</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          This player profile may have been removed or the URL is invalid.
        </p>
        <Link to="/players" className="btn btn-primary">
          Back to Squad
        </Link>
      </div>
    );
  }

  const { player, football, running, potwWins, achievements } = profile;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <Link to="/players" className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Back to Players
        </Link>
      </div>

      {/* Player Header Card */}
      <section className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
          <PlayerAvatar player={player} size={96} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 className="display-title" style={{ fontSize: '1.75rem' }}>
                {player.name}
              </h1>
              {player.jerseyNumber && (
                <span className="pill pill-slate">#{player.jerseyNumber}</span>
              )}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500, marginTop: 4 }}>
              {player.position || 'Club Player'}
              {player.nickname ? ` • “${player.nickname}”` : ''}
            </div>
            {player.bio && (
              <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)', maxWidth: 640, fontSize: '0.9rem' }}>
                {player.bio}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Core Statistics Grid */}
      <section className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            FOOTBALL MATCHES
          </div>
          <div className="display-title tabular-nums" style={{ fontSize: '1.85rem', marginTop: 4 }}>
            {football.matchesPlayed}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {football.wins}W • {football.losses}L • {football.draws}D
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            WIN / LOSS RATE
          </div>
          <div className="display-title tabular-nums" style={{ fontSize: '1.85rem', color: 'var(--emerald)', marginTop: 4 }}>
            {football.winPercentage}%
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--rose)' }}>
            Loss rate: {football.lossPercentage}%
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            TOTAL GOALS
          </div>
          <div className="display-title tabular-nums" style={{ fontSize: '1.85rem', color: 'var(--amber)', marginTop: 4 }}>
            {football.goals}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {football.hatTricks} hat-trick{football.hatTricks === 1 ? '' : 's'}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            TOTAL RUNNING KM
          </div>
          <div className="display-title tabular-nums" style={{ fontSize: '1.85rem', color: 'var(--sky)', marginTop: 4 }}>
            {formatKm(running.totalKm)} KM
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {running.runsCount} runs • Rank #{running.rank}
          </div>
        </div>
      </section>

      {/* Achievements & Awards */}
      <section className="card" style={{ marginBottom: 24 }}>
        <div className="section-heading">
          <h2>
            <Award size={17} color="#b45309" /> Achievements & Awards
          </h2>
        </div>

        {achievements.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {achievements.map((a) => (
              <span
                key={a.id}
                className={`pill pill-${
                  a.tone === 'gold' || a.tone === 'amber'
                    ? 'amber'
                    : a.tone === 'rose'
                      ? 'rose'
                      : a.tone === 'sky'
                        ? 'sky'
                        : 'emerald'
                }`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <Star size={13} />
                {a.title}
              </span>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No milestone badges unlocked yet.
          </p>
        )}

        {potwWins.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
              PLAYER OF THE WEEK CITATIONS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {potwWins.map((w) => (
                <div key={w.id} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{w.weekLabel}:</strong> {w.reason}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Match & Running History */}
      <section className="grid-2">
        <div className="card">
          <div className="section-heading">
            <h2>
              <Trophy size={16} color="#b45309" /> Football Match Log
            </h2>
          </div>

          {football.history.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No football appearances recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {football.history.map((m) => (
                <div
                  key={m.matchId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {m.teamName} vs {m.opponentName}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatDisplayDate(m.date)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {m.goals > 0 && <span className="pill pill-amber">{m.goals}G</span>}
                    <span
                      className={`pill ${
                        m.result === 'W' ? 'pill-emerald' : m.result === 'L' ? 'pill-rose' : 'pill-slate'
                      }`}
                    >
                      {m.result} ({m.score})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-heading">
            <h2>
              <Activity size={16} color="#0369a1" /> Running Log
            </h2>
          </div>

          {running.history.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No running sessions recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {running.history.map((r) => (
                <div
                  key={r.activityId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatDisplayDate(r.date)}
                    </div>
                  </div>
                  <span className="pill pill-sky tabular-nums">{formatKm(r.km)} KM</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
