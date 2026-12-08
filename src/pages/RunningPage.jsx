import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Calendar, Camera, Flame, Medal } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import PlayerAvatar from '../components/PlayerAvatar';
import LightboxModal from '../components/LightboxModal';
import { formatDisplayDate, formatKm, getWeekLabel } from '../utils/calculations';
import { getOptimizedImageUrl } from '../services/imageUpload';

export default function RunningPage() {
  const {
    players,
    gallery,
    runningStats,
    selectedRunWeek,
    setSelectedRunWeek,
  } = useClub();

  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.id, p])),
    [players]
  );

  const {
    leaderboard,
    champion,
    availableWeeks,
    activeWeekKey,
    activeWeekLabel,
    activeWeekSummary,
    weeklySummaries,
    clubTotalKm,
    sortedActivities,
  } = runningStats;

  const runningPhotos = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const item of gallery) {
      if (item.category === 'running' && item.url && !seen.has(item.url)) {
        seen.add(item.url);
        list.push(item);
      }
    }
    for (const act of sortedActivities) {
      for (const [idx, p] of (act.photos || []).entries()) {
        if (p?.url && !seen.has(p.url)) {
          seen.add(p.url);
          list.push({
            id: `run_photo_${act.id}_${idx}`,
            url: p.url,
            caption: p.caption || act.title,
            date: act.date,
            category: 'running',
          });
        }
      }
    }
    return list;
  }, [gallery, sortedActivities]);

  const maxWeeklyClubKm = Math.max(1, ...weeklySummaries.map((w) => w.totalKm));
  const maxPlayerKm = Math.max(1, ...leaderboard.map((l) => l.totalKm));

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-sky">
            <Activity size={13} /> Running
          </span>
          <h1 style={{ marginTop: 8 }}>Weekend Running Club</h1>
          <p className="page-subtitle">
            Weekly running updates, individual mileage, Running Champion, and shared morning run photos.
          </p>
        </div>

        <div className="form-field" style={{ minWidth: 250 }}>
          <label className="form-label" htmlFor="run-week-filter">
            Weekly Distance Filter
          </label>
          <select
            id="run-week-filter"
            className="select"
            value={selectedRunWeek || activeWeekKey}
            onChange={(e) => setSelectedRunWeek(e.target.value)}
          >
            {availableWeeks.length === 0 ? (
              <option value={activeWeekKey}>{activeWeekLabel}</option>
            ) : (
              availableWeeks.map((wk) => (
                <option key={wk} value={wk}>
                  {getWeekLabel(wk)}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Top Row: Running Champion + Weekly Running Distance Summary */}
      <section className="grid-2" style={{ marginBottom: 28 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div className="section-heading" style={{ marginBottom: 0 }}>
            <h2>
              <Flame size={18} color="#059669" /> Running Champion
            </h2>
            <span className="pill pill-emerald">Highest Total KM</span>
          </div>

          {champion ? (
            <Link
              to={`/players/${champion.player.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <PlayerAvatar player={champion.player} size={72} />
                <div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{champion.player.name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                    {champion.runsCount} runs • Best: {formatKm(champion.bestRunKm)} KM
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 2 }}>
                    This week: {formatKm(champion.weeklyKm)} KM
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div className="display-title tabular-nums" style={{ fontSize: '2rem', color: 'var(--emerald)' }}>
                  {formatKm(champion.totalKm)} KM
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  TOTAL DISTANCE
                </div>
              </div>
            </Link>
          ) : (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No running records yet.</p>
          )}
        </div>

        <div className="card">
          <div className="section-heading" style={{ marginBottom: 12 }}>
            <h2>Weekly Running Updates</h2>
            <span className="pill pill-slate">{formatKm(clubTotalKm)} KM Club Total</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              marginBottom: 14,
              fontSize: '0.86rem',
            }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>{activeWeekSummary.label}</span>
            <strong className="tabular-nums">
              {formatKm(activeWeekSummary.totalKm)} KM ({activeWeekSummary.sessions} session{activeWeekSummary.sessions === 1 ? '' : 's'})
            </strong>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {weeklySummaries.slice(0, 4).map((w) => (
              <div key={w.weekKey}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{w.label}</span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {formatKm(w.totalKm)} KM
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.round((w.totalKm / maxWeeklyClubKm) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Running Leaderboard */}
      <section className="card" style={{ marginBottom: 32 }}>
        <div className="section-heading">
          <h2>
            <Medal size={18} color="#0369a1" /> Running Leaderboard
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Weekly column: {activeWeekLabel}
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Runner</th>
                <th>Runs</th>
                <th>Weekly KM</th>
                <th>Total KM</th>
                <th style={{ minWidth: 140 }}>Progress</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row) => (
                <tr key={row.player.id}>
                  <td>
                    <span className={`rank-badge ${row.rank <= 3 ? `rank-${row.rank}` : ''}`}>
                      {row.rank}
                    </span>
                  </td>
                  <td>
                    <Link
                      to={`/players/${row.player.id}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <PlayerAvatar player={row.player} size={36} circle />
                      <div>
                        <div style={{ fontWeight: 600 }}>{row.player.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {row.player.nickname || row.player.position}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="tabular-nums">{row.runsCount}</td>
                  <td className="tabular-nums" style={{ color: 'var(--sky)', fontWeight: 600 }}>
                    {formatKm(row.weeklyKm)} KM
                  </td>
                  <td className="tabular-nums" style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                    {formatKm(row.totalKm)} KM
                  </td>
                  <td>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${row.totalKm > 0 ? Math.max(6, Math.round((row.totalKm / maxPlayerKm) * 100)) : 0}%`,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Running Activity History */}
      <section style={{ marginBottom: 32 }}>
        <div className="section-heading">
          <h2>
            <Calendar size={18} /> Running Activity History
          </h2>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            {sortedActivities.length} sessions
          </span>
        </div>

        <div className="grid-2">
          {sortedActivities.map((activity) => {
            const entries = [...(activity.entries || [])].sort(
              (a, b) => Number(b.km) - Number(a.km)
            );
            const sessionTotal = entries.reduce((sum, e) => sum + (Number(e.km) || 0), 0);

            return (
              <article
                key={activity.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {formatDisplayDate(activity.date)}
                  </span>
                  <span className="pill pill-sky tabular-nums">
                    {formatKm(sessionTotal)} KM Total
                  </span>
                </div>

                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 600 }}>
                    {activity.title}
                  </h3>
                  {activity.notes && (
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                      {activity.notes}
                    </p>
                  )}
                </div>

                <div className="player-chip-list">
                  {entries.map((entry) => {
                    const player = playersById[entry.playerId];
                    if (!player) return null;
                    return (
                      <Link
                        key={entry.playerId}
                        to={`/players/${player.id}`}
                        className="player-chip"
                      >
                        <PlayerAvatar player={player} size={20} circle />
                        <span>{player.name.split(' ')[0]}</span>
                        <strong className="tabular-nums" style={{ color: 'var(--emerald)' }}>
                          {formatKm(entry.km)} km
                        </strong>
                      </Link>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Running Photo Gallery */}
      <section>
        <div className="section-heading">
          <h2>
            <Camera size={18} /> Running Photo Gallery
          </h2>
          <Link to="/gallery" className="btn btn-secondary btn-sm">
            Full Gallery
          </Link>
        </div>

        <div className="photo-grid">
          <div
            className="photo-card"
            onClick={() =>
              setLightboxPhoto({
                url: '/images/running-hero.jpg',
                caption: 'Weekend Club morning run',
                category: 'running',
              })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) =>
              e.key === 'Enter' &&
              setLightboxPhoto({
                url: '/images/running-hero.jpg',
                caption: 'Weekend Club morning run',
                category: 'running',
              })
            }
          >
            <img
              src="/images/running-hero.jpg"
              alt="Weekend Club morning run"
              style={{ objectPosition: 'center center' }}
            />
            <div className="photo-card-body">
              <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>Weekend Club morning run</div>
            </div>
          </div>

          {runningPhotos.map((photo) => (
            <div
              key={photo.id}
              className="photo-card"
              onClick={() => setLightboxPhoto(photo)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setLightboxPhoto(photo)}
            >
              <img
                src={getOptimizedImageUrl(photo.url, 600)}
                alt={photo.caption || 'Running memory'}
                loading="lazy"
              />
              <div className="photo-card-body">
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 3 }}>
                  {formatDisplayDate(photo.date)}
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                  {photo.caption || 'Morning run'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <LightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </div>
  );
}
