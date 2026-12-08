import React from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import PlayerAvatar from '../components/PlayerAvatar';
import { formatKm } from '../utils/calculations';

export default function PlayersPage() {
  const { playerProfiles } = useClub();

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-slate">
            <Users size={13} /> Squad
          </span>
          <h1 style={{ marginTop: 8 }}>Weekend Club Players</h1>
          <p className="page-subtitle">
            Click any player to open their individual statistics, achievements, and match history.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {playerProfiles.map(({ player, football, running, achievements }) => (
          <Link
            key={player.id}
            to={`/players/${player.id}`}
            className="card card-interactive"
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <PlayerAvatar player={player} size={58} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700 }}>{player.name}</span>
                  {player.jerseyNumber && (
                    <span className="pill pill-slate">#{player.jerseyNumber}</span>
                  )}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {player.position || 'Club Member'}
                </div>
                {player.nickname && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    “{player.nickname}”
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 8,
                padding: 10,
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                textAlign: 'center',
              }}
            >
              <div>
                <div className="tabular-nums" style={{ fontWeight: 700 }}>
                  {football.matchesPlayed}
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)' }}>MATCHES</div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontWeight: 700, color: 'var(--emerald)' }}>
                  {football.wins}
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)' }}>WINS</div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontWeight: 700, color: 'var(--amber)' }}>
                  {football.goals}
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)' }}>GOALS</div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontWeight: 700, color: 'var(--sky)' }}>
                  {formatKm(running.totalKm)}
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)' }}>KM</div>
              </div>
            </div>

            {achievements.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {achievements.slice(0, 3).map((a) => (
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
                  >
                    {a.title}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
