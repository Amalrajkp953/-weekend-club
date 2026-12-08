import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  Camera,
  Sparkles,
  Star,
  ThumbsDown,
  Trophy,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';
import PlayerAvatar from '../components/PlayerAvatar';
import MatchScorecard from '../components/MatchScorecard';
import LightboxModal from '../components/LightboxModal';
import { formatDisplayDate } from '../utils/calculations';
import { getOptimizedImageUrl } from '../services/imageUpload';

export default function FootballPage() {
  const {
    players,
    gallery,
    footballStats,
    playerOfTheWeek,
    matchOfTheWeek,
  } = useClub();

  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [selectedPotwId, setSelectedPotwId] = useState('');

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.id, p])),
    [players]
  );

  const activePotw =
    playerOfTheWeek.find((p) => p.id === selectedPotwId) || playerOfTheWeek[0] || null;
  const activePotwPlayer = activePotw ? playersById[activePotw.playerId] : null;

  const latestMotw = matchOfTheWeek[0] || null;
  const motwMatch = latestMotw
    ? footballStats.sortedMatches.find((m) => m.id === latestMotw.matchId)
    : null;

  const {
    latestMatch,
    sortedMatches,
    goldenBoot,
    goldenBootLeader,
    mostLoser,
    woodenSpoon,
    winsRanking,
  } = footballStats;

  const footballPhotos = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const item of gallery) {
      if (item.category === 'football' && item.url && !seen.has(item.url)) {
        seen.add(item.url);
        list.push(item);
      }
    }
    for (const m of sortedMatches) {
      for (const [idx, p] of (m.photos || []).entries()) {
        if (p?.url && !seen.has(p.url)) {
          seen.add(p.url);
          list.push({
            id: `fb_photo_${m.id}_${idx}`,
            url: p.url,
            caption: p.caption || `${m.teamAName} vs ${m.teamBName}`,
            date: m.date,
            category: 'football',
          });
        }
      }
    }
    return list;
  }, [gallery, sortedMatches]);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-emerald">
            <Trophy size={13} /> Football
          </span>
          <h1 style={{ marginTop: 8 }}>Weekend Football</h1>
          <p className="page-subtitle">
            Weekly match results, rotating team lineups, Golden Boot, Wooden Spoon, and Player of the Week.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/players" className="btn btn-secondary btn-sm">
            Player Profiles
          </Link>
          <Link to="/leaderboard" className="btn btn-secondary btn-sm">
            All Leaderboards
          </Link>
        </div>
      </div>

      {/* Highlights: Golden Boot, Wooden Spoon, Player of the Week */}
      <section className="grid-3" style={{ marginBottom: 28 }}>
        <div className="card">
          <div className="section-heading" style={{ marginBottom: 12 }}>
            <h2>
              <Trophy size={17} color="#b45309" /> Golden Boot
            </h2>
            <span className="pill pill-amber">Top Scorer</span>
          </div>
          {goldenBootLeader ? (
            <Link
              to={`/players/${goldenBootLeader.player.id}`}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <PlayerAvatar player={goldenBootLeader.player} size={52} />
                <div>
                  <div style={{ fontWeight: 700 }}>{goldenBootLeader.player.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {goldenBootLeader.matchesPlayed} matches
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="display-title tabular-nums" style={{ fontSize: '1.75rem', color: 'var(--amber)' }}>
                  {goldenBootLeader.goals}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>GOALS</div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No goals recorded yet.</div>
          )}
        </div>

        <div className="card">
          <div className="section-heading" style={{ marginBottom: 12 }}>
            <h2>
              <ThumbsDown size={17} color="#be123c" /> Wooden Spoon
            </h2>
            <span className="pill pill-rose">Most Losses</span>
          </div>
          {woodenSpoon ? (
            <Link
              to={`/players/${woodenSpoon.player.id}`}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <PlayerAvatar player={woodenSpoon.player} size={52} />
                <div>
                  <div style={{ fontWeight: 700 }}>{woodenSpoon.player.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {woodenSpoon.lossPercentage}% loss rate
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="display-title tabular-nums" style={{ fontSize: '1.75rem', color: 'var(--rose)' }}>
                  {woodenSpoon.losses}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>LOSSES</div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No losses yet.</div>
          )}
        </div>

        <div className="card">
          <div className="section-heading" style={{ marginBottom: 10 }}>
            <h2>
              <Star size={17} color="#059669" /> Player of the Week
            </h2>
            {playerOfTheWeek.length > 1 && (
              <select
                className="select"
                aria-label="Select week for Player of the Week"
                value={activePotw?.id || ''}
                onChange={(e) => setSelectedPotwId(e.target.value)}
                style={{ width: 'auto', padding: '4px 8px', fontSize: '0.76rem' }}
              >
                {playerOfTheWeek.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.weekLabel || w.weekDate}
                  </option>
                ))}
              </select>
            )}
          </div>
          {activePotwPlayer ? (
            <Link
              to={`/players/${activePotwPlayer.id}`}
              style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <PlayerAvatar player={activePotwPlayer} size={52} />
              <div>
                <div style={{ fontWeight: 700 }}>{activePotwPlayer.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--emerald)', fontWeight: 600 }}>
                  {activePotw.weekLabel || formatDisplayDate(activePotw.weekDate)}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {activePotw.reason}
                </div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No weekly winner selected yet.</div>
          )}
        </div>
      </section>

      {/* Latest Match Result + Match of the Week */}
      <section className="grid-2" style={{ marginBottom: 32, alignItems: 'start' }}>
        <div>
          <div className="section-heading">
            <h2>Latest Match Result</h2>
          </div>
          {latestMatch ? (
            <MatchScorecard
              match={latestMatch}
              playersById={playersById}
              badgeText="Latest Match"
              onPhotoClick={setLightboxPhoto}
            />
          ) : (
            <div className="card">No matches played yet.</div>
          )}
        </div>

        <div>
          <div className="section-heading">
            <h2>
              <Sparkles size={17} color="#b45309" /> Match of the Week
            </h2>
          </div>
          {motwMatch ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <MatchScorecard
                match={motwMatch}
                playersById={playersById}
                badgeText={latestMotw?.weekLabel || 'Featured'}
                onPhotoClick={setLightboxPhoto}
              />
              {matchOfTheWeek.length > 1 && (
                <div className="card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                    Previous Match of the Week
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {matchOfTheWeek.slice(1).map((rec) => {
                      const m = sortedMatches.find((x) => x.id === rec.matchId);
                      if (!m) return null;
                      return (
                        <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>
                            <strong>{rec.weekLabel}:</strong> {m.teamAName} vs {m.teamBName}
                          </span>
                          <span className="tabular-nums" style={{ fontWeight: 700 }}>
                            {m.teamAScore} – {m.teamBScore}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="card">No Match of the Week selected yet.</div>
          )}
        </div>
      </section>

      {/* Golden Boot + Most Loser Rankings */}
      <section className="grid-2" style={{ marginBottom: 32 }}>
        <div className="card">
          <div className="section-heading">
            <h2>
              <Trophy size={17} color="#b45309" /> Golden Boot Ranking
            </h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Played</th>
                  <th>Goals</th>
                </tr>
              </thead>
              <tbody>
                {goldenBoot.map((row) => (
                  <tr key={row.player.id}>
                    <td>
                      <span className={`rank-badge ${row.rank <= 3 ? `rank-${row.rank}` : ''}`}>
                        {row.rank}
                      </span>
                    </td>
                    <td>
                      <Link to={`/players/${row.player.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <PlayerAvatar player={row.player} size={32} circle />
                        <span style={{ fontWeight: 600 }}>{row.player.name}</span>
                      </Link>
                    </td>
                    <td className="tabular-nums">{row.matchesPlayed}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--amber)' }}>
                      {row.goals}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="section-heading">
            <h2>
              <ThumbsDown size={17} color="#be123c" /> Most Loser Ranking
            </h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Played</th>
                  <th>Losses</th>
                  <th>Loss %</th>
                </tr>
              </thead>
              <tbody>
                {mostLoser.map((row) => (
                  <tr key={row.player.id}>
                    <td>
                      <span className={`rank-badge ${row.rank === 1 ? 'rank-1' : ''}`}>
                        {row.rank}
                      </span>
                    </td>
                    <td>
                      <Link to={`/players/${row.player.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <PlayerAvatar player={row.player} size={32} circle />
                        <span style={{ fontWeight: 600 }}>{row.player.name}</span>
                      </Link>
                    </td>
                    <td className="tabular-nums">{row.matchesPlayed}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--rose)' }}>
                      {row.losses}
                    </td>
                    <td className="tabular-nums">{row.lossPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Individual Player Statistics */}
      <section className="card" style={{ marginBottom: 32 }}>
        <div className="section-heading">
          <h2>
            <Award size={17} color="#059669" /> Player Statistics
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Click any player to view their profile
          </span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Played</th>
                <th>Won</th>
                <th>Lost</th>
                <th>Draws</th>
                <th>Goals</th>
                <th>Win %</th>
                <th>Loss %</th>
              </tr>
            </thead>
            <tbody>
              {winsRanking.map((row) => (
                <tr key={row.player.id}>
                  <td>
                    <Link to={`/players/${row.player.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <PlayerAvatar player={row.player} size={34} circle />
                      <span style={{ fontWeight: 600 }}>{row.player.name}</span>
                    </Link>
                  </td>
                  <td className="tabular-nums">{row.matchesPlayed}</td>
                  <td className="tabular-nums" style={{ color: 'var(--emerald)', fontWeight: 600 }}>
                    {row.wins}
                  </td>
                  <td className="tabular-nums" style={{ color: 'var(--rose)', fontWeight: 600 }}>
                    {row.losses}
                  </td>
                  <td className="tabular-nums">{row.draws}</td>
                  <td className="tabular-nums" style={{ color: 'var(--amber)', fontWeight: 600 }}>
                    {row.goals}
                  </td>
                  <td className="tabular-nums">{row.winPercentage}%</td>
                  <td className="tabular-nums">{row.lossPercentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Match History */}
      <section style={{ marginBottom: 32 }}>
        <div className="section-heading">
          <h2>
            <Calendar size={17} /> Match History
          </h2>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            {sortedMatches.length} matches
          </span>
        </div>
        <div className="grid-2">
          {sortedMatches.map((match) => (
            <MatchScorecard
              key={match.id}
              match={match}
              playersById={playersById}
              onPhotoClick={setLightboxPhoto}
            />
          ))}
        </div>
      </section>

      {/* Weekly Football Photo Gallery */}
      <section>
        <div className="section-heading">
          <h2>
            <Camera size={17} /> Football Photo Gallery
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
                url: '/images/football-hero.jpg',
                caption: 'Weekend Club Sunday turf session',
                category: 'football',
              })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) =>
              e.key === 'Enter' &&
              setLightboxPhoto({
                url: '/images/football-hero.jpg',
                caption: 'Weekend Club Sunday turf session',
                category: 'football',
              })
            }
          >
            <img
              src="/images/football-hero.jpg"
              alt="Weekend Club football match"
              style={{ objectPosition: 'center 22%' }}
            />
            <div className="photo-card-body">
              <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>Sunday turf football session</div>
            </div>
          </div>

          {footballPhotos.map((photo) => (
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
                alt={photo.caption || 'Football highlight'}
                loading="lazy"
              />
              <div className="photo-card-body">
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 3 }}>
                  {formatDisplayDate(photo.date)}
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                  {photo.caption || 'Match moment'}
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
