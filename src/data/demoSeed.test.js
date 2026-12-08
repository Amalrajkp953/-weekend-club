import { describe, expect, it } from 'vitest';
import { DEMO_SEED } from './demoSeed';
import {
  computeFootballStats,
  computePlayerProfiles,
  computeRunningStats,
  groupGalleryByWeek,
} from '../utils/calculations';

describe('DEMO_SEED end-to-end verification', () => {
  it('contains 10 friends and computes all rankings and profiles cleanly', () => {
    expect(DEMO_SEED.players).toHaveLength(10);

    const fb = computeFootballStats(DEMO_SEED.players, DEMO_SEED.matches);
    expect(fb.totalMatches).toBe(4);
    expect(fb.goldenBoot).toHaveLength(10);
    expect(fb.mostLoser).toHaveLength(10);
    expect(fb.winsRanking).toHaveLength(10);
    expect(fb.goldenBootLeader.goals).toBeGreaterThan(0);
    expect(fb.woodenSpoon.losses).toBeGreaterThan(0);

    // Ensure no match puts the same player on both Team A and Team B
    for (const match of DEMO_SEED.matches) {
      const overlap = match.teamAPlayers.filter((id) => match.teamBPlayers.includes(id));
      expect(overlap).toHaveLength(0);
    }

    const rn = computeRunningStats(DEMO_SEED.players, DEMO_SEED.runningActivities);
    expect(rn.leaderboard).toHaveLength(10);
    expect(rn.champion.totalKm).toBeGreaterThan(0);
    expect(rn.weeklySummaries.length).toBeGreaterThan(0);

    const profiles = computePlayerProfiles(DEMO_SEED);
    expect(profiles).toHaveLength(10);
    profiles.forEach((profile) => {
      expect(profile.football.winPercentage + profile.football.lossPercentage).toBeLessThanOrEqual(100.1);
    });

    const galleryWeeks = groupGalleryByWeek(DEMO_SEED.gallery, 'all');
    expect(galleryWeeks.length).toBeGreaterThan(0);
  });
});

