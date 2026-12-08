import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  Flame,
  Shield,
  ThumbsDown,
  Trophy,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';
import PlayerAvatar from '../components/PlayerAvatar';
import { formatKm } from '../utils/calculations';

function RankingListCard({ title, icon, pillText, pillClass, rows, metricRender, subRender }) {
  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="section-heading" style={{ marginBottom: 2 }}>
        <h2>
          {icon} {title}
        </h2>
        <span className={`pill ${pillClass}`}>{pillText}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rows.map((row) => (
          <Link
            key={row.player.id}
            to={`/players/${row.player.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '9px 12px',
              borderRadius: 10,
              background: row.rank === 1 ? 'var(--bg-subtle)' : 'var(--bg-card)',
              border: '1px solid var(--border)',
              transition: 'border-color 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span className={`rank-badge ${row.rank <= 3 ? `rank-${row.rank}` : ''}`}>
                {row.rank}
              </span>
              <PlayerAvatar player={row.player} size={36} circle />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {row.player.name}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {subRender(row)}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>{metricRender(row)}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function LeaderboardPage() {
  const { footballStats, runningStats } = useClub();

  const { goldenBoot, mostLoser, winsRanking, woodenSpoon, goldenBootLeader } = footballStats;
  const { leaderboard: runningLeaderboard, champion: runningChampion } = runningStats;

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-slate">
            <Award size={13} /> Rankings
          </span>
          <h1 style={{ marginTop: 8 }}>Club Leaderboards</h1>
          <p className="page-subtitle">
            All rankings update automatically from saved matches and running logs.
          </p>
        </div>
      </div>

      {/* Top Champions Strip */}
      <section className="grid-3" style={{ marginBottom: 28 }}>
        <div className="card">
          <span className="pill pill-emerald" style={{ marginBottom: 10 }}>
            <Flame size={12} /> Running Champion
          </span>
          {runningChampion ? (
            <Link
              to={`/players/${runningChampion.player.id}`}
              style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <PlayerAvatar player={runningChampion.player} size={56} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {runningChampion.player.name}
                </div>
                <div className="display-title tabular-nums" style={{ fontSize: '1.5rem', color: 'var(--emerald)' }}>
                  {formatKm(runningChampion.totalKm)} KM
                </div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No data yet</div>
          )}
        </div>

        <div className="card">
          <span className="pill pill-amber" style={{ marginBottom: 10 }}>
            <Trophy size={12} /> Golden Boot Leader
          </span>
          {goldenBootLeader ? (
            <Link
              to={`/players/${goldenBootLeader.player.id}`}
              style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <PlayerAvatar player={goldenBootLeader.player} size={56} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {goldenBootLeader.player.name}
                </div>
                <div className="display-title tabular-nums" style={{ fontSize: '1.5rem', color: 'var(--amber)' }}>
                  {goldenBootLeader.goals} Goals
                </div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No data yet</div>
          )}
        </div>

        <div className="card">
          <span className="pill pill-rose" style={{ marginBottom: 10 }}>
            <ThumbsDown size={12} /> Wooden Spoon
          </span>
          {woodenSpoon ? (
            <Link
              to={`/players/${woodenSpoon.player.id}`}
              style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <PlayerAvatar player={woodenSpoon.player} size={56} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {woodenSpoon.player.name}
                </div>
                <div className="display-title tabular-nums" style={{ fontSize: '1.5rem', color: 'var(--rose)' }}>
                  {woodenSpoon.losses} Losses
                </div>
              </div>
            </Link>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No data yet</div>
          )}
        </div>
      </section>

      {/* Four Core Rankings */}
      <section className="grid-2">
        <RankingListCard
          title="Football Golden Boot"
          icon={<Trophy size={17} color="#b45309" />}
          pillText="Goals"
          pillClass="pill-amber"
          rows={goldenBoot}
          subRender={(r) => `${r.matchesPlayed} matches • ${r.wins} wins`}
          metricRender={(r) => (
            <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--amber)' }}>
              {r.goals} G
            </span>
          )}
        />

        <RankingListCard
          title="Football Wins Ranking"
          icon={<Shield size={17} color="#059669" />}
          pillText="Wins"
          pillClass="pill-emerald"
          rows={winsRanking}
          subRender={(r) => `${r.matchesPlayed} played • ${r.winPercentage}% win rate`}
          metricRender={(r) => (
            <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--emerald)' }}>
              {r.wins} W
            </span>
          )}
        />

        <RankingListCard
          title="Football Most Loser Ranking"
          icon={<ThumbsDown size={17} color="#be123c" />}
          pillText="Losses"
          pillClass="pill-rose"
          rows={mostLoser}
          subRender={(r) => `${r.matchesPlayed} played • ${r.lossPercentage}% loss rate`}
          metricRender={(r) => (
            <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--rose)' }}>
              {r.losses} L
            </span>
          )}
        />

        <RankingListCard
          title="Running KM Ranking"
          icon={<Activity size={17} color="#0369a1" />}
          pillText="Total KM"
          pillClass="pill-sky"
          rows={runningLeaderboard}
          subRender={(r) => `${r.runsCount} runs • Week: ${formatKm(r.weeklyKm)} KM`}
          metricRender={(r) => (
            <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--sky)' }}>
              {formatKm(r.totalKm)} KM
            </span>
          )}
        />
      </section>
    </div>
  );
}
