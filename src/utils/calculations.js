/**
 * Pure statistical & grouping calculations for Weekend Club.
 * Every ranking, total, percentage, and award is derived solely from saved raw records
 * to guarantee zero duplicate counting when editing or deleting matches/runs.
 */

export function roundKm(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

export function formatKm(value) {
  const num = roundKm(value);
  return Number.isInteger(num) ? `${num}` : num.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Returns ISO week key "YYYY-Www" for a YYYY-MM-DD date string.
 */
export function getWeekKey(dateStr) {
  if (!dateStr) return 'Unknown';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 'Unknown';
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const dayNum = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
  return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Formats an ISO week key "2026-W48" into a readable label with date span.
 */
export function getWeekLabel(weekKey) {
  if (!weekKey || !weekKey.includes('-W')) return weekKey || 'Unscheduled';
  const [yearStr, weekPart] = weekKey.split('-W');
  const year = Number(yearStr);
  const week = Number(weekPart);
  if (!year || !week) return weekKey;

  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - jan4Day + 1 + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  const fmt = (dt) =>
    dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

  return `Week ${week} (${fmt(monday)} – ${fmt(sunday)}, ${year})`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function sortByDateDesc(items = []) {
  return [...items].sort((a, b) => {
    const da = a.date || '';
    const db = b.date || '';
    if (da !== db) return db.localeCompare(da);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

/**
 * Computes running statistics, weekly KM breakdowns, Running Leaderboard, and Running Champion.
 */
export function computeRunningStats(players = [], runningActivities = [], selectedWeekKey = null) {
  const sortedActivities = sortByDateDesc(runningActivities);
  const availableWeeks = Array.from(
    new Set(sortedActivities.map((act) => getWeekKey(act.date)).filter((w) => w !== 'Unknown'))
  ).sort((a, b) => b.localeCompare(a));

  const activeWeekKey =
    selectedWeekKey && availableWeeks.includes(selectedWeekKey)
      ? selectedWeekKey
      : availableWeeks[0] || getWeekKey(new Date().toISOString().slice(0, 10));

  const playerTotals = new Map();
  const weeklyTotalsByWeek = new Map();

  for (const player of players) {
    playerTotals.set(player.id, {
      player,
      totalKm: 0,
      weeklyKm: 0,
      runsCount: 0,
      bestRunKm: 0,
      history: [],
    });
  }

  for (const activity of sortedActivities) {
    const weekKey = getWeekKey(activity.date);
    const entries = Array.isArray(activity.entries) ? activity.entries : [];
    const seenInRun = new Set();
    let activityTotalKm = 0;

    for (const entry of entries) {
      if (!entry?.playerId || seenInRun.has(entry.playerId)) continue;
      seenInRun.add(entry.playerId);

      const km = roundKm(entry.km);
      if (km <= 0) continue;
      activityTotalKm = roundKm(activityTotalKm + km);

      const bucket = playerTotals.get(entry.playerId);
      if (bucket) {
        bucket.totalKm = roundKm(bucket.totalKm + km);
        if (weekKey === activeWeekKey) {
          bucket.weeklyKm = roundKm(bucket.weeklyKm + km);
        }
        bucket.runsCount += 1;
        if (km > bucket.bestRunKm) bucket.bestRunKm = km;
        bucket.history.push({
          activityId: activity.id,
          title: activity.title,
          date: activity.date,
          weekKey,
          km,
        });
      }
    }

    if (weekKey !== 'Unknown') {
      const prev = weeklyTotalsByWeek.get(weekKey) || {
        weekKey,
        label: getWeekLabel(weekKey),
        totalKm: 0,
        sessions: 0,
        participantsCount: 0,
      };
      prev.totalKm = roundKm(prev.totalKm + activityTotalKm);
      prev.sessions += 1;
      prev.participantsCount += seenInRun.size;
      weeklyTotalsByWeek.set(weekKey, prev);
    }
  }

  const leaderboard = Array.from(playerTotals.values())
    .sort((a, b) => {
      if (b.totalKm !== a.totalKm) return b.totalKm - a.totalKm;
      if (b.weeklyKm !== a.weeklyKm) return b.weeklyKm - a.weeklyKm;
      return (a.player.name || '').localeCompare(b.player.name || '');
    })
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));

  const champion = leaderboard.find((entry) => entry.totalKm > 0) || leaderboard[0] || null;
  const weeklySummaries = Array.from(weeklyTotalsByWeek.values()).sort((a, b) =>
    b.weekKey.localeCompare(a.weekKey)
  );
  const clubTotalKm = roundKm(leaderboard.reduce((sum, p) => sum + p.totalKm, 0));
  const activeWeekSummary =
    weeklyTotalsByWeek.get(activeWeekKey) || {
      weekKey: activeWeekKey,
      label: getWeekLabel(activeWeekKey),
      totalKm: 0,
      sessions: 0,
      participantsCount: 0,
    };

  return {
    leaderboard,
    champion,
    availableWeeks,
    activeWeekKey,
    activeWeekLabel: getWeekLabel(activeWeekKey),
    activeWeekSummary,
    weeklySummaries,
    clubTotalKm,
    latestActivity: sortedActivities[0] || null,
    sortedActivities,
  };
}

/**
 * Computes individual football stats and leaderboards from actual match records.
 * Handles dynamic teams every week and ignores non-participating players.
 */
export function computeFootballStats(players = [], matches = []) {
  const sortedMatches = sortByDateDesc(matches);
  const statsMap = new Map();

  for (const player of players) {
    statsMap.set(player.id, {
      player,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      goals: 0,
      hatTricks: 0,
      winPercentage: 0,
      lossPercentage: 0,
      history: [],
    });
  }

  for (const match of sortedMatches) {
    const teamA = Array.from(new Set(match.teamAPlayers || []));
    const teamBSet = new Set(match.teamBPlayers || []);
    // Prevent accidental dual-team membership in the same match
    const teamB = Array.from(teamBSet).filter((id) => !teamA.includes(id));

    const scoreA = Number(match.teamAScore) || 0;
    const scoreB = Number(match.teamBScore) || 0;
    const goalsMap = match.goals && typeof match.goals === 'object' ? match.goals : {};

    const aWon = scoreA > scoreB;
    const bWon = scoreB > scoreA;
    const isDraw = scoreA === scoreB;

    const recordParticipant = (playerId, teamSide, teamName, opponentName, teamScore, oppScore, won, lost) => {
      const entry = statsMap.get(playerId);
      if (!entry) return;
      const playerGoals = Math.max(0, Math.floor(Number(goalsMap[playerId]) || 0));

      entry.matchesPlayed += 1;
      if (won) entry.wins += 1;
      else if (lost) entry.losses += 1;
      else if (isDraw) entry.draws += 1;

      entry.goals += playerGoals;
      if (playerGoals >= 3) entry.hatTricks += 1;

      entry.history.push({
        matchId: match.id,
        date: match.date,
        teamSide,
        teamName,
        opponentName,
        score: `${teamScore} - ${oppScore}`,
        result: won ? 'W' : lost ? 'L' : 'D',
        goals: playerGoals,
      });
    };

    for (const pid of teamA) {
      recordParticipant(
        pid,
        'A',
        match.teamAName || 'Team A',
        match.teamBName || 'Team B',
        scoreA,
        scoreB,
        aWon,
        bWon
      );
    }

    for (const pid of teamB) {
      recordParticipant(
        pid,
        'B',
        match.teamBName || 'Team B',
        match.teamAName || 'Team A',
        scoreB,
        scoreA,
        bWon,
        aWon
      );
    }
  }

  const playerStats = Array.from(statsMap.values()).map((item) => ({
    ...item,
    winPercentage:
      item.matchesPlayed > 0 ? Math.round((item.wins / item.matchesPlayed) * 1000) / 10 : 0,
    lossPercentage:
      item.matchesPlayed > 0 ? Math.round((item.losses / item.matchesPlayed) * 1000) / 10 : 0,
  }));

  const goldenBoot = [...playerStats]
    .sort((a, b) => {
      if (b.goals !== a.goals) return b.goals - a.goals;
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (a.matchesPlayed !== b.matchesPlayed) return a.matchesPlayed - b.matchesPlayed;
      return (a.player.name || '').localeCompare(b.player.name || '');
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const mostLoser = [...playerStats]
    .sort((a, b) => {
      if (b.losses !== a.losses) return b.losses - a.losses;
      if (b.lossPercentage !== a.lossPercentage) return b.lossPercentage - a.lossPercentage;
      if (a.wins !== b.wins) return a.wins - b.wins;
      return (a.player.name || '').localeCompare(b.player.name || '');
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const winsRanking = [...playerStats]
    .sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.winPercentage !== a.winPercentage) return b.winPercentage - a.winPercentage;
      if (b.goals !== a.goals) return b.goals - a.goals;
      return (a.player.name || '').localeCompare(b.player.name || '');
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const goldenBootLeader = goldenBoot.find((p) => p.goals > 0) || goldenBoot[0] || null;
  const woodenSpoon = mostLoser.find((p) => p.losses > 0) || mostLoser[0] || null;

  return {
    playerStats,
    statsByPlayerId: Object.fromEntries(playerStats.map((s) => [s.player.id, s])),
    goldenBoot,
    goldenBootLeader,
    mostLoser,
    woodenSpoon,
    winsRanking,
    latestMatch: sortedMatches[0] || null,
    sortedMatches,
    totalMatches: sortedMatches.length,
    totalGoals: playerStats.reduce((sum, s) => sum + s.goals, 0),
  };
}

/**
 * Combines football, running, and weekly awards into rich profiles for every player.
 */
export function computePlayerProfiles({
  players = [],
  matches = [],
  runningActivities = [],
  playerOfTheWeek = [],
  matchOfTheWeek = [],
}) {
  const football = computeFootballStats(players, matches);
  const running = computeRunningStats(players, runningActivities);

  const runningById = Object.fromEntries(running.leaderboard.map((r) => [r.player.id, r]));
  const potwByPlayer = new Map();
  for (const award of playerOfTheWeek) {
    if (!award?.playerId) continue;
    const list = potwByPlayer.get(award.playerId) || [];
    list.push(award);
    potwByPlayer.set(award.playerId, list);
  }

  const motwMatchIds = new Set(matchOfTheWeek.map((m) => m.matchId).filter(Boolean));
  const matchById = Object.fromEntries(matches.map((m) => [m.id, m]));

  return players.map((player) => {
    const fb = football.statsByPlayerId[player.id] || {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      goals: 0,
      hatTricks: 0,
      winPercentage: 0,
      lossPercentage: 0,
      history: [],
    };
    const rn = runningById[player.id] || {
      totalKm: 0,
      weeklyKm: 0,
      runsCount: 0,
      bestRunKm: 0,
      rank: players.length,
      history: [],
    };
    const potwWins = (potwByPlayer.get(player.id) || []).sort((a, b) =>
      (b.weekDate || '').localeCompare(a.weekDate || '')
    );

    let motwAppearances = 0;
    for (const mid of motwMatchIds) {
      const m = matchById[mid];
      if (!m) continue;
      if ((m.teamAPlayers || []).includes(player.id) || (m.teamBPlayers || []).includes(player.id)) {
        motwAppearances += 1;
      }
    }

    const achievements = [];
    if (running.champion?.player.id === player.id && rn.totalKm > 0) {
      achievements.push({ id: 'running-champ', title: 'Running Champion', tone: 'emerald', icon: 'flame' });
    }
    if (football.goldenBootLeader?.player.id === player.id && fb.goals > 0) {
      achievements.push({ id: 'golden-boot', title: 'Golden Boot Leader', tone: 'gold', icon: 'trophy' });
    }
    if (football.woodenSpoon?.player.id === player.id && fb.losses > 0) {
      achievements.push({ id: 'wooden-spoon', title: 'Wooden Spoon Holder', tone: 'rose', icon: 'award' });
    }
    if (potwWins.length > 0) {
      achievements.push({
        id: 'potw',
        title: `Player of the Week ×${potwWins.length}`,
        tone: 'amber',
        icon: 'star',
      });
    }
    if (fb.hatTricks > 0) {
      achievements.push({ id: 'hat-trick', title: 'Hat-Trick Hero', tone: 'violet', icon: 'zap' });
    }
    if (rn.totalKm >= 50) {
      achievements.push({
        id: 'distance-50',
        title: rn.totalKm >= 100 ? '100+ KM Club' : '50+ KM Runner',
        tone: 'sky',
        icon: 'footprints',
      });
    }
    if (fb.matchesPlayed >= 3 && fb.winPercentage >= 60) {
      achievements.push({ id: 'winner', title: 'Match Winner (60%+)', tone: 'emerald', icon: 'shield' });
    }
    if (motwAppearances > 0) {
      achievements.push({
        id: 'motw',
        title: `Match of the Week ×${motwAppearances}`,
        tone: 'slate',
        icon: 'sparkles',
      });
    }

    return {
      player,
      football: fb,
      running: rn,
      potwWins,
      motwAppearances,
      achievements,
    };
  });
}

/**
 * Organizes gallery items by week and category.
 */
export function groupGalleryByWeek(galleryItems = [], category = 'all') {
  const filtered = sortByDateDesc(galleryItems).filter((item) => {
    if (category === 'all') return true;
    if (category === 'highlights') return Boolean(item.isHighlight);
    return item.category === category;
  });

  const groupsMap = new Map();
  for (const item of filtered) {
    const weekKey = getWeekKey(item.date);
    if (!groupsMap.has(weekKey)) {
      groupsMap.set(weekKey, {
        weekKey,
        label: getWeekLabel(weekKey),
        items: [],
      });
    }
    groupsMap.get(weekKey).items.push(item);
  }

  return Array.from(groupsMap.values()).sort((a, b) => b.weekKey.localeCompare(a.weekKey));
}

