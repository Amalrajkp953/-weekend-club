import { describe, expect, it } from 'vitest';
import {
  computeFootballStats,
  computePlayerProfiles,
  computeRunningStats,
  groupGalleryByWeek,
} from './calculations';

const PLAYERS = [
  { id: 'p1', name: 'Arjun' },
  { id: 'p2', name: 'Rohan' },
  { id: 'p3', name: 'Karthik' },
  { id: 'p4', name: 'Sid' },
];

describe('Weekend Club calculation engine', () => {
  it('handles rotating teams, ignores non-participants, and computes wins/losses/goals accurately', () => {
    const matches = [
      {
        id: 'm1',
        date: '2026-11-22',
        teamAName: 'Brew XI',
        teamBName: 'Kings',
        teamAPlayers: ['p1', 'p2'],
        teamBPlayers: ['p3'], // p4 did NOT play this match
        teamAScore: 3,
        teamBScore: 1,
        goals: { p1: 1, p2: 2, p3: 1, p4: 5 }, // p4's goal must be ignored because p4 didn't participate
      },
      {
        id: 'm2',
        date: '2026-11-29',
        teamAName: 'Red',
        teamBName: 'Blue',
        teamAPlayers: ['p2', 'p3'], // p2 and p3 switched teams to play together!
        teamBPlayers: ['p1', 'p4'],
        teamAScore: 4,
        teamBScore: 2,
        goals: { p2: 3, p3: 1, p1: 2 },
      },
    ];

    const stats = computeFootballStats(PLAYERS, matches);

    // p2 won both matches on different teams, scored 2 + 3 = 5 goals
    expect(stats.statsByPlayerId.p2.matchesPlayed).toBe(2);
    expect(stats.statsByPlayerId.p2.wins).toBe(2);
    expect(stats.statsByPlayerId.p2.losses).toBe(0);
    expect(stats.statsByPlayerId.p2.goals).toBe(5);
    expect(stats.statsByPlayerId.p2.winPercentage).toBe(100);

    // p1 won m1, lost m2 -> 1W 1L, 50% win, 50% loss, 3 goals
    expect(stats.statsByPlayerId.p1.matchesPlayed).toBe(2);
    expect(stats.statsByPlayerId.p1.wins).toBe(1);
    expect(stats.statsByPlayerId.p1.losses).toBe(1);
    expect(stats.statsByPlayerId.p1.goals).toBe(3);
    expect(stats.statsByPlayerId.p1.winPercentage).toBe(50);

    // p4 only played m2 (lost) and non-participant goals in m1 were ignored
    expect(stats.statsByPlayerId.p4.matchesPlayed).toBe(1);
    expect(stats.statsByPlayerId.p4.losses).toBe(1);
    expect(stats.statsByPlayerId.p4.goals).toBe(0);
    expect(stats.statsByPlayerId.p4.lossPercentage).toBe(100);

    // Golden Boot leader is p2
    expect(stats.goldenBootLeader.player.id).toBe('p2');
    // Wooden Spoon goes to p4 (1 loss, 100% loss rate beats 50% loss rate)
    expect(stats.woodenSpoon.player.id).toBe('p4');
  });

  it('prevents duplicate counting when a match is edited and recalculated', () => {
    const originalMatch = {
      id: 'm1',
      date: '2026-11-29',
      teamAName: 'A',
      teamBName: 'B',
      teamAPlayers: ['p1'],
      teamBPlayers: ['p2'],
      teamAScore: 2,
      teamBScore: 1,
      goals: { p1: 2, p2: 1 },
    };

    const editedMatch = {
      ...originalMatch,
      teamAScore: 1,
      teamBScore: 3,
      goals: { p1: 1, p2: 3 },
    };

    const afterEdit = computeFootballStats(PLAYERS, [editedMatch]);
    expect(afterEdit.statsByPlayerId.p1.wins).toBe(0);
    expect(afterEdit.statsByPlayerId.p1.losses).toBe(1);
    expect(afterEdit.statsByPlayerId.p1.goals).toBe(1);
    expect(afterEdit.statsByPlayerId.p2.wins).toBe(1);
    expect(afterEdit.statsByPlayerId.p2.goals).toBe(3);
  });

  it('computes cumulative KM, weekly KM, and Running Champion accurately', () => {
    const runs = [
      {
        id: 'r1',
        date: '2026-11-21', // Week 47
        title: 'Run 1',
        entries: [
          { playerId: 'p1', km: 10 },
          { playerId: 'p4', km: 12.5 },
        ],
      },
      {
        id: 'r2',
        date: '2026-11-28', // Week 48
        title: 'Run 2',
        entries: [
          { playerId: 'p1', km: 8.2 },
          { playerId: 'p4', km: 7.5 },
        ],
      },
    ];

    const res = computeRunningStats(PLAYERS, runs);
    expect(res.champion.player.id).toBe('p4');
    expect(res.champion.totalKm).toBe(20);
    expect(res.champion.weeklyKm).toBe(7.5);
    expect(res.clubTotalKm).toBe(38.2);
    expect(res.leaderboard[1].player.id).toBe('p1');
    expect(res.leaderboard[1].totalKm).toBe(18.2);
  });

  it('builds player profiles with dynamic achievements and groups gallery by week', () => {
    const profiles = computePlayerProfiles({
      players: PLAYERS,
      matches: [
        {
          id: 'm1',
          date: '2026-11-29',
          teamAName: 'A',
          teamBName: 'B',
          teamAPlayers: ['p2'],
          teamBPlayers: ['p3'],
          teamAScore: 3,
          teamBScore: 0,
          goals: { p2: 3 },
        },
      ],
      runningActivities: [
        {
          id: 'r1',
          date: '2026-11-28',
          title: 'Morning Run',
          entries: [{ playerId: 'p4', km: 55 }],
        },
      ],
      playerOfTheWeek: [{ id: 'potw1', weekDate: '2026-11-29', weekLabel: 'W48', playerId: 'p2', reason: 'Hat-trick' }],
      matchOfTheWeek: [{ id: 'motw1', weekDate: '2026-11-29', weekLabel: 'W48', matchId: 'm1' }],
    });

    const p2 = profiles.find((p) => p.player.id === 'p2');
    const p4 = profiles.find((p) => p.player.id === 'p4');
    expect(p2.achievements.map((a) => a.id)).toContain('golden-boot');
    expect(p2.achievements.map((a) => a.id)).toContain('hat-trick');
    expect(p2.achievements.map((a) => a.id)).toContain('potw');
    expect(p4.achievements.map((a) => a.id)).toContain('running-champ');
    expect(p4.achievements.map((a) => a.id)).toContain('distance-50');

    const grouped = groupGalleryByWeek([
      { id: 'g1', date: '2026-11-29', category: 'football', isHighlight: true },
      { id: 'g2', date: '2026-11-21', category: 'running', isHighlight: false },
    ], 'highlights');
    expect(grouped).toHaveLength(1);
    expect(grouped[0].items[0].id).toBe('g1');
  });
});

