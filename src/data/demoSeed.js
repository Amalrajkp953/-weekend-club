/**
 * Demo seed data for Weekend Club (10 friends, weekly matches, running sessions,
 * Player of the Week, Match of the Week, and Weekly Highlights).
 * Rankings and statistics are NEVER stored here — they are computed dynamically
 * from these raw records by src/utils/calculations.js.
 */

function makeAvatarSvg(initials, bg1, bg2, number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" rx="32" fill="url(#g)"/>
    <circle cx="195" cy="45" r="55" fill="rgba(255,255,255,0.08)"/>
    <circle cx="45" cy="205" r="70" fill="rgba(0,0,0,0.18)"/>
    <text x="200" y="54" text-anchor="end" font-family="Arial,sans-serif" font-weight="800" font-size="28" fill="rgba(255,255,255,0.35)">#${number}</text>
    <text x="120" y="138" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="78" letter-spacing="-2" fill="#ffffff">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeSceneSvg(title, subtitle, accent, bg1, bg2, type = 'football') {
  const icon =
    type === 'running'
      ? `<path d="M90 190 L145 125 L190 155 L250 90 L310 140" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
         <circle cx="250" cy="90" r="10" fill="#ffffff"/>`
      : `<circle cx="200" cy="135" r="52" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4"/>
         <line x1="200" y1="40" x2="200" y2="230" stroke="rgba(255,255,255,0.18)" stroke-width="3"/>
         <circle cx="200" cy="135" r="16" fill="${accent}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="480" fill="url(#bg)"/>
    <rect x="28" y="28" width="744" height="424" rx="22" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
    <g transform="translate(200, 45)">${icon}</g>
    <rect x="48" y="328" width="128" height="28" rx="14" fill="${accent}"/>
    <text x="112" y="347" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="13" fill="#090d16">${type.toUpperCase()}</text>
    <text x="48" y="395" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="#ffffff">${title}</text>
    <text x="48" y="428" font-family="Arial,sans-serif" font-weight="500" font-size="18" fill="rgba(255,255,255,0.72)">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_SEED = {
  players: [
    {
      id: 'p1',
      name: 'Arjun Menon',
      nickname: 'The Engine',
      position: 'Midfielder / 10K Runner',
      jerseyNumber: 8,
      photoUrl: makeAvatarSvg('AM', '#059669', '#064e3b', 8),
      bio: 'Never misses a Sunday morning turf session or Saturday 5K tempo run.',
    },
    {
      id: 'p2',
      name: 'Rohan Nair',
      nickname: 'Fox in the Box',
      position: 'Striker',
      jerseyNumber: 9,
      photoUrl: makeAvatarSvg('RN', '#d97706', '#78350f', 9),
      bio: 'Clinical inside the box and always first to celebrate.',
    },
    {
      id: 'p3',
      name: 'Karthik Rao',
      nickname: 'Wall',
      position: 'Defender',
      jerseyNumber: 4,
      photoUrl: makeAvatarSvg('KR', '#2563eb', '#1e3a8a', 4),
      bio: 'Slide tackles on artificial turf without hesitation.',
    },
    {
      id: 'p4',
      name: 'Siddharth Verma',
      nickname: 'Sid',
      position: 'Winger / Marathoner',
      jerseyNumber: 7,
      photoUrl: makeAvatarSvg('SV', '#7c3aed', '#4c1d95', 7),
      bio: 'Paces the Saturday morning running crew and hugs the touchline.',
    },
    {
      id: 'p5',
      name: 'Vikram Joshi',
      nickname: 'Vicky',
      position: 'Goalkeeper / Half-Miler',
      jerseyNumber: 1,
      photoUrl: makeAvatarSvg('VJ', '#dc2626', '#7f1d1d', 1),
      bio: 'Shot-stopper by Sunday, steady mileage builder all week.',
    },
    {
      id: 'p6',
      name: 'Devansh Kulkarni',
      nickname: 'Dev',
      position: 'Playmaker',
      jerseyNumber: 10,
      photoUrl: makeAvatarSvg('DK', '#0891b2', '#164e63', 10),
      bio: 'Through-ball specialist who loves early morning espresso runs.',
    },
    {
      id: 'p7',
      name: 'Nikhil Thomas',
      nickname: 'Nik',
      position: 'Box-to-Box',
      jerseyNumber: 6,
      photoUrl: makeAvatarSvg('NT', '#ea580c', '#7c2d12', 6),
      bio: 'Covers every blade of turf and pushes the pace on hill repeats.',
    },
    {
      id: 'p8',
      name: 'Pranav Shetty',
      nickname: 'Pran',
      position: 'Fullback',
      jerseyNumber: 2,
      photoUrl: makeAvatarSvg('PS', '#0d9488', '#134e4a', 2),
      bio: 'Overlapping runs down the right flank all 60 minutes.',
    },
    {
      id: 'p9',
      name: 'Aditya Kapur',
      nickname: 'Adi',
      position: 'Forward',
      jerseyNumber: 11,
      photoUrl: makeAvatarSvg('AK', '#db2777', '#831843', 11),
      bio: 'Left-footed curlers and recovery jogs around the lake.',
    },
    {
      id: 'p10',
      name: 'Rahul Pillai',
      nickname: 'RP',
      position: 'Center Back',
      jerseyNumber: 5,
      photoUrl: makeAvatarSvg('RP', '#4f46e5', '#312e81', 5),
      bio: 'Organizes the backline and keeps post-match coffee traditions alive.',
    },
  ],

  matches: [
    {
      id: 'm4',
      date: '2026-11-29',
      teamAName: 'Brew XI',
      teamBName: 'Turf Kings',
      teamAPlayers: ['p1', 'p2', 'p3', 'p6', 'p8'],
      teamBPlayers: ['p4', 'p5', 'p7', 'p9', 'p10'],
      teamAScore: 5,
      teamBScore: 4,
      goals: { p2: 3, p1: 1, p6: 1, p9: 2, p4: 1, p7: 1 },
      description:
        'A 9-goal Sunday thriller! Rohan completed a hat-trick with a 58th-minute winner after Turf Kings rallied from 4-2 down.',
      photos: [
        {
          url: makeSceneSvg('Brew XI 5 - 4 Turf Kings', 'Nov 29, 2026 • Floodlit Sunday Classic', '#10b981', '#0f172a', '#064e3b', 'football'),
          caption: 'Post-match huddle after the 5-4 thriller',
        },
      ],
      createdAt: 1795900000000,
    },
    {
      id: 'm3',
      date: '2026-11-22',
      teamAName: 'Morning Rockets',
      teamBName: 'Espresso United',
      teamAPlayers: ['p1', 'p4', 'p5', 'p7', 'p10'],
      teamBPlayers: ['p2', 'p3', 'p6', 'p8', 'p9'],
      teamAScore: 2,
      teamBScore: 4,
      goals: { p1: 1, p4: 1, p2: 2, p6: 1, p9: 1 },
      description:
        'Espresso United controlled midfield with Devansh pulling the strings and Rohan bagging a brace.',
      photos: [
        {
          url: makeSceneSvg('Espresso United 4 - 2 Rockets', 'Nov 22, 2026 • 7:00 AM Kickoff', '#f59e0b', '#111827', '#451a03', 'football'),
          caption: 'Sharp counter-attacking display under crisp morning skies',
        },
      ],
      createdAt: 1795300000000,
    },
    {
      id: 'm2',
      date: '2026-11-15',
      teamAName: 'Red Bibs',
      teamBName: 'Neon Squad',
      teamAPlayers: ['p2', 'p4', 'p6', 'p7', 'p8'],
      teamBPlayers: ['p1', 'p3', 'p5', 'p9', 'p10'],
      teamAScore: 3,
      teamBScore: 3,
      goals: { p2: 2, p7: 1, p1: 1, p9: 2 },
      description:
        'End-to-end 3-3 draw decided by Vikram’s last-second fingertip save off Pranav’s volley.',
      photos: [],
      createdAt: 1794700000000,
    },
    {
      id: 'm1',
      date: '2026-11-08',
      teamAName: 'Sunday Strikers',
      teamBName: 'Lakeview FC',
      teamAPlayers: ['p1', 'p2', 'p5', 'p8', 'p9'],
      teamBPlayers: ['p3', 'p4', 'p6', 'p7', 'p10'],
      teamAScore: 4,
      teamBScore: 1,
      goals: { p2: 2, p9: 1, p1: 1, p4: 1 },
      description:
        'Season opener on the new turf! Clinical finishing from Sunday Strikers in the opening half.',
      photos: [],
      createdAt: 1794100000000,
    },
  ],

  runningActivities: [
    {
      id: 'r4',
      date: '2026-11-28',
      title: 'Saturday Lake Loop + Cold Brew',
      notes: 'Crisp 6:00 AM pace group around the outer park loop.',
      entries: [
        { playerId: 'p4', km: 12.5 },
        { playerId: 'p1', km: 10.2 },
        { playerId: 'p7', km: 8.4 },
        { playerId: 'p6', km: 6.5 },
        { playerId: 'p8', km: 5.8 },
        { playerId: 'p3', km: 5.0 },
      ],
      photos: [
        {
          url: makeSceneSvg('Saturday Lake Loop 12.5K', 'Nov 28, 2026 • 6 Runners on Deck', '#38bdf8', '#0f172a', '#0c4a6e', 'running'),
          caption: 'Sunrise stretches before the Saturday Lake Loop',
        },
      ],
      createdAt: 1795820000000,
    },
    {
      id: 'r3',
      date: '2026-11-21',
      title: 'Cubbon Trail Tempo Run',
      notes: 'Progressive negative splits on the shaded loop.',
      entries: [
        { playerId: 'p4', km: 14.0 },
        { playerId: 'p1', km: 11.0 },
        { playerId: 'p7', km: 9.5 },
        { playerId: 'p2', km: 5.2 },
        { playerId: 'p9', km: 6.0 },
        { playerId: 'p10', km: 4.5 },
      ],
      photos: [],
      createdAt: 1795220000000,
    },
    {
      id: 'r2',
      date: '2026-11-14',
      title: 'Weekend 10K Prep',
      notes: 'Steady aerobic pace with water stop at KM 5.',
      entries: [
        { playerId: 'p4', km: 10.5 },
        { playerId: 'p1', km: 10.0 },
        { playerId: 'p5', km: 5.5 },
        { playerId: 'p6', km: 7.2 },
        { playerId: 'p3', km: 6.0 },
      ],
      photos: [],
      createdAt: 1794620000000,
    },
    {
      id: 'r1',
      date: '2026-11-07',
      title: 'Season Opener 5K Shakeout',
      notes: 'All crew warmup run before Sunday football.',
      entries: [
        { playerId: 'p1', km: 6.5 },
        { playerId: 'p4', km: 8.0 },
        { playerId: 'p2', km: 4.5 },
        { playerId: 'p7', km: 6.0 },
        { playerId: 'p8', km: 5.0 },
        { playerId: 'p5', km: 4.0 },
        { playerId: 'p9', km: 5.2 },
        { playerId: 'p10', km: 4.2 },
      ],
      photos: [],
      createdAt: 1794020000000,
    },
  ],

  playerOfTheWeek: [
    {
      id: 'potw3',
      weekDate: '2026-11-29',
      weekLabel: 'Week 48 • Nov 29',
      playerId: 'p2',
      reason: 'Scored a clutch hat-trick including the 58th-minute winner in Brew XI’s 5-4 comeback.',
      createdAt: 1795905000000,
    },
    {
      id: 'potw2',
      weekDate: '2026-11-22',
      weekLabel: 'Week 47 • Nov 22',
      playerId: 'p6',
      reason: 'Controlled the midfield tempo, 1 goal and 3 assists for Espresso United.',
      createdAt: 1795305000000,
    },
    {
      id: 'potw1',
      weekDate: '2026-11-08',
      weekLabel: 'Week 45 • Nov 08',
      playerId: 'p1',
      reason: 'Box-to-box masterclass on opening weekend plus 6.5 KM shakeout run.',
      createdAt: 1794105000000,
    },
  ],

  matchOfTheWeek: [
    {
      id: 'motw2',
      weekDate: '2026-11-29',
      weekLabel: 'Week 48 • Nov 29',
      matchId: 'm4',
      spotlightNote: '9 goals, nonstop momentum swings, and a dramatic late winner.',
      createdAt: 1795906000000,
    },
    {
      id: 'motw1',
      weekDate: '2026-11-22',
      weekLabel: 'Week 47 • Nov 22',
      matchId: 'm3',
      spotlightNote: 'Tactical battle won by Espresso United’s crisp passing triangles.',
      createdAt: 1795306000000,
    },
  ],

  gallery: [
    {
      id: 'g1',
      url: makeSceneSvg('Brew XI Victory Squad', 'Week 48 • Sunday Turf Session', '#10b981', '#09191f', '#064e3b', 'football'),
      caption: 'Brew XI celebrating the 5-4 comeback win under the floodlights.',
      category: 'football',
      date: '2026-11-29',
      isHighlight: true,
      createdAt: 1795908000000,
    },
    {
      id: 'g2',
      url: makeSceneSvg('Dawn 12.5K Pace Crew', 'Week 48 • Saturday Morning Run', '#38bdf8', '#0f172a', '#1e3a8a', 'running'),
      caption: 'Siddharth & Arjun leading the Saturday Lake Loop pace train.',
      category: 'running',
      date: '2026-11-28',
      isHighlight: true,
      createdAt: 1795825000000,
    },
    {
      id: 'g3',
      url: makeSceneSvg('Espresso United Clean Sheet Half', 'Week 47 • Sunday Turf', '#f59e0b', '#18181b', '#451a03', 'football'),
      caption: 'Pre-kickoff tactical board before the 4-2 victory.',
      category: 'football',
      date: '2026-11-22',
      isHighlight: true,
      createdAt: 1795308000000,
    },
    {
      id: 'g4',
      url: makeSceneSvg('Cubbon Shaded Trail 14K', 'Week 47 • Weekend Mileage', '#22c55e', '#052e16', '#0f172a', 'running'),
      caption: 'Post-run iced brew & split breakdown after 14 KM.',
      category: 'running',
      date: '2026-11-21',
      isHighlight: false,
      createdAt: 1795225000000,
    },
  ],
};

